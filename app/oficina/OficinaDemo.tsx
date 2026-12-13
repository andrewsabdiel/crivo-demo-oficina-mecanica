"use client";

import { Archivo } from "next/font/google";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  aprovar,
  desfazerAviso,
  estadoInicial,
  lembretesAtuais,
  lembretesPendentesHoje,
  listaItens,
  marcarAvisado,
  nomesItens,
  type EstadoDemo,
  type MidiaGol,
  type Tela,
} from "./model.ts";
import {
  OficinaContexto,
  useCelular,
  type Aviso,
  type Dialogo,
  type Oficina,
} from "./contexto";
import { Som, SONS_ATIVOS } from "./som";
import { Abertura, Apresentacao, Desligamento, VideoAbertura, semMovimento, type Fase } from "./entrada/Entrada";
import Cena, { TetoCena } from "./componentes/Cena";
import { revelarAoAparecer } from "./componentes/revelar";
import Topo, { FaixaCrivo, FimMesa } from "./componentes/Topo";
import Avisos from "./componentes/Avisos";
import ConfirmarEnvio from "./dialogos/ConfirmarEnvio";
import Reiniciar from "./dialogos/Reiniciar";
import NovaEntrada from "./dialogos/NovaEntrada";
import Patio from "./telas/Patio";
import OrdemServico from "./telas/OrdemServico";
import OrcamentoEnviado from "./telas/OrcamentoEnviado";
import Agenda from "./telas/Agenda";
import Veiculos from "./telas/Veiculos";
import Historico from "./telas/Historico";
import Lembretes from "./telas/Lembretes";
import CelPatio from "./celular/CelPatio";
import CelOS from "./celular/CelOS";
import CelEnviado from "./celular/CelEnviado";
import MolduraCelular from "./celular/MolduraCelular";
import s from "./oficina.module.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

const telasMesa: Record<Tela, () => React.JSX.Element> = {
  patio: Patio,
  os: OrdemServico,
  enviado: OrcamentoEnviado,
  agenda: Agenda,
  veiculos: Veiculos,
  historico: Historico,
  lembretes: Lembretes,
};

/** Telas com versão própria de celular. As outras usam a do computador em uma coluna. */
const telasCelular: Partial<Record<Tela, () => React.JSX.Element>> = {
  patio: CelPatio,
  os: CelOS,
  enviado: CelEnviado,
};

// Preferência de som, lembrada no aparelho. Começa ligada.
const CHAVE_SOM = "oficina-som";
const ouvintesSom = new Set<() => void>();
function assinarSom(aviso: () => void) {
  ouvintesSom.add(aviso);
  return () => {
    ouvintesSom.delete(aviso);
  };
}
function lerSom(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_SOM) !== "0";
  } catch {
    return true;
  }
}
function gravarSom(ligado: boolean) {
  try {
    window.localStorage.setItem(CHAVE_SOM, ligado ? "1" : "0");
  } catch {
    // sem armazenamento: vale só nesta visita
  }
  ouvintesSom.forEach((f) => f());
}

const HORA_ENVIO = "09:41";
const HORA_PRONTO = "15:40";
const DURACAO_AVISO = 6000;

/**
 * Lugar de cada tela na navbar. As telas de dentro (OS e orçamento enviado no Pátio, histórico em
 * Veículos) ficam logo depois da sua aba: abrir uma delas desliza para a direita, voltar desliza
 * para a esquerda.
 */
const POSICAO: Record<Tela, number> = { patio: 0, os: 0.1, enviado: 0.2, agenda: 1, veiculos: 2, historico: 2.1, lembretes: 3 };
/** Duração do deslize entre telas, a mesma das animações .tela[data-entra] e [data-saindo]. */
const DESLIZE = 600;

/** Troca de tela no computador: de onde vem a nova (`vem`) e a rolagem no momento do clique. */
type Troca = { de: Tela; vem: "direita" | "esquerda"; y: number; ativa: boolean };

/** "Foto adicionada", "Vídeo adicionado" ou "2 fotos e 1 vídeo adicionados". */
function tituloMidias(lista: MidiaGol[]): string {
  const fotos = lista.filter((m) => m.tipo === "foto").length;
  const videos = lista.length - fotos;
  if (lista.length === 1) return fotos ? "Foto adicionada" : "Vídeo adicionado";
  const partes = [
    fotos ? `${fotos} ${fotos === 1 ? "foto" : "fotos"}` : "",
    videos ? `${videos} ${videos === 1 ? "vídeo" : "vídeos"}` : "",
  ].filter(Boolean);
  return `${partes.join(" e ")} adicionados`;
}

/** Solta os arquivos da memória do navegador depois que saem da tela. */
function liberarMidias(lista: MidiaGol[]) {
  window.setTimeout(() => lista.forEach((m) => URL.revokeObjectURL(m.url)), 1000);
}

export default function OficinaDemo() {
  const [estado, setEstado] = useState<EstadoDemo>(estadoInicial);
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const proximoAviso = useRef(1);
  const proximaMidia = useRef(1);
  const celular = useCelular();

  // Abertura: entrada → login → carregando → abertura (vídeo) → sistema; e o desligamento.
  const [fase, setFase] = useState<Fase>("entrada");
  const naAbertura = fase === "entrada" || fase === "login" || fase === "carregando" || fase === "abertura";
  const [veioDoVideo, setVeioDoVideo] = useState(false);
  const [paraCrivo, setParaCrivo] = useState(false);
  // A navbar do computador só aparece quando a pessoa rola (rolagens feitas pelo código não contam).
  const [navVisivel, setNavVisivel] = useState(false);

  // Troca de tela pelo computador (pedido de 12/12): a atual desliza para um lado e a próxima entra
  // pelo outro, conforme a posição das duas na navbar. A rolagem é lida aqui, antes de a tela mudar,
  // para a que sai continuar onde estava enquanto desliza. No celular, e com movimento reduzido,
  // a troca segue sem deslize.
  const [telaVista, setTelaVista] = useState(estado.tela);
  const [troca, setTroca] = useState<Troca | null>(null);
  if (estado.tela !== telaVista) {
    setTelaVista(estado.tela);
    const desliza = !naAbertura && !celular && !semMovimento();
    setTroca(
      desliza
        ? { de: telaVista, vem: POSICAO[estado.tela] > POSICAO[telaVista] ? "direita" : "esquerda", y: window.scrollY, ativa: true }
        : null,
    );
  } else if (troca && (naAbertura || celular)) {
    setTroca(null);
  }
  useEffect(() => {
    if (!troca?.ativa) return;
    const fim = window.setTimeout(() => setTroca((t) => (t ? { ...t, ativa: false } : t)), DESLIZE + 80);
    return () => window.clearTimeout(fim);
  }, [troca]);
  const ignorarRolagemAte = useRef(0);
  const rolarPeloCodigo = useCallback((top: number) => {
    ignorarRolagemAte.current = performance.now() + 300;
    window.scrollTo({ top, behavior: "instant" });
  }, []);
  const raizRef = useRef<HTMLDivElement>(null);
  const inicioSistema = useRef<HTMLDivElement>(null);
  const irAoSistema = useRef(false);
  const temporizador = useRef(0);
  const somLigado = useSyncExternalStore(assinarSom, lerSom, () => true);
  const somRef = useRef<Som | null>(null);
  const somAgora = useCallback(() => {
    const x = (somRef.current ??= new Som());
    x.ligado = SONS_ATIVOS && somLigado;
    return x;
  }, [somLigado]);

  useEffect(
    () => () => {
      window.clearTimeout(temporizador.current);
      somRef.current?.fechar();
    },
    [],
  );

  const irPara = useCallback(
    (f: Fase) => {
      if (f === "sistema") {
        setVeioDoVideo(true);
        somAgora().sumir(3.5);
      }
      setFase(f);
    },
    [somAgora],
  );

  const pular = useCallback(() => {
    somAgora().sumir(0.4);
    irAoSistema.current = true;
    setVeioDoVideo(false);
    setFase("sistema");
  }, [somAgora]);

  const religar = useCallback(() => {
    window.clearTimeout(temporizador.current);
    somAgora().clique();
    setVeioDoVideo(false);
    setFase("entrada");
    setNavVisivel(false);
    raizRef.current?.style.setProperty("--p", "0");
    rolarPeloCodigo(0);
  }, [somAgora, rolarPeloCodigo]);

  const sair = useCallback(
    (link?: HTMLAnchorElement) => {
      const som = somAgora();
      som.clique();
      som.desligar();
      setParaCrivo(Boolean(link));
      setDialogo(null);
      setFase("desligando");
      window.clearTimeout(temporizador.current);
      if (link) {
        temporizador.current = window.setTimeout(() => {
          link.dataset.desligado = "1";
          link.click();
        }, semMovimento() ? 300 : 2600);
      } else {
        temporizador.current = window.setTimeout(religar, 5200);
      }
    },
    [somAgora, religar],
  );

  // No sistema, o quanto a pessoa rolou a apresentação vira --p (0 a 1) na raiz.
  useEffect(() => {
    if (fase !== "sistema") return;
    const raiz = raizRef.current;
    const inicio = inicioSistema.current;
    if (!raiz || !inicio) return;
    if (irAoSistema.current) {
      irAoSistema.current = false;
      rolarPeloCodigo(inicio.offsetTop);
    }
    let raf = 0;
    const medir = () => {
      raf = 0;
      const p = Math.max(0, Math.min(1, window.scrollY / Math.max(1, inicio.offsetTop * 0.75)));
      raiz.style.setProperty("--p", p.toFixed(3));
      if (performance.now() > ignorarRolagemAte.current) setNavVisivel(p > 0.04);
      if (p > 0.05) somRef.current?.sumir(0.8);
    };
    const aoRolar = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    raf = requestAnimationFrame(medir);
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
    };
  }, [fase, rolarPeloCodigo]);

  const fecharAviso = useCallback((id: number) => setAvisos((lista) => lista.filter((a) => a.id !== id)), []);

  const avisar = useCallback(
    (aviso: Omit<Aviso, "id">) => {
      const id = proximoAviso.current++;
      setAvisos((lista) => [...lista.slice(-2), { ...aviso, id }]);
      window.setTimeout(() => fecharAviso(id), DURACAO_AVISO);
    },
    [fecharAviso],
  );

  // Cada troca de tela começa do topo e leva o foco ao título, para quem navega por teclado. No
  // deslize, a tela que sai é deslocada pelo tanto que a página rolou, para não pular de lugar.
  const primeiraTela = useRef(true);
  useLayoutEffect(() => {
    if (primeiraTela.current) {
      primeiraTela.current = false;
      return;
    }
    rolarPeloCodigo(inicioSistema.current?.offsetTop ?? 0);
    const raiz = raizRef.current;
    const nova = raiz?.querySelector<HTMLElement>(`.${s.tela}:not([data-saindo])`);
    const velha = raiz?.querySelector<HTMLElement>(`.${s.tela}[data-saindo]`);
    if (nova && velha && troca) velha.style.top = `${nova.offsetTop + window.scrollY - troca.y}px`;
    nova?.querySelector<HTMLElement>("[data-oficina-titulo]")?.focus({ preventScroll: true });
    // Só a troca de tela interessa; `troca` já vem da mesma renderização.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado.tela, rolarPeloCodigo]);

  // Cartões e blocos de cada tela surgem como os da apresentação, na hora em que aparecem. No
  // deslize, o que já está na tela chega junto com ela, e só o que vem abaixo surge ao rolar.
  useLayoutEffect(() => {
    if (naAbertura) return;
    const raiz = raizRef.current;
    const tela = raiz?.querySelector<HTMLElement>(`.${s.tela}:not([data-saindo])`);
    return tela ? revelarAoAparecer(tela, { pularVisiveis: Boolean(raiz?.querySelector("[data-saindo]")) }) : undefined;
  }, [estado.tela, naAbertura, celular]);

  const lembretes = useMemo(() => lembretesAtuais(estado.aprovacao, estado.lembrarAdiados), [estado.aprovacao, estado.lembrarAdiados]);
  const pendentesHoje = lembretesPendentesHoje(lembretes, estado.avisados);

  const valor = useMemo<Oficina>(() => {
    const mudar = (f: (e: EstadoDemo) => EstadoDemo) => setEstado(f);
    return {
      estado,
      celular,
      lembretes,
      pendentesHoje,

      ir: (tela) => {
        somAgora().clique();
        mudar((e) => ({ ...e, tela }));
      },
      escolher: (item, quando) => mudar((e) => ({ ...e, escolhas: { ...e.escolhas, [item]: quando } })),
      pedirEnvio: () => setDialogo({ tipo: "confirmar-envio" }),
      enviar: (lembrarAdiados) => {
        setDialogo(null);
        somAgora().tocar("bipe");
        mudar((e) => ({ ...e, enviadoEm: HORA_ENVIO, lembrarAdiados, aprovacao: null, prontoEm: null, tela: "enviado" }));
        avisar({ titulo: "Orçamento enviado ao Paulo", texto: "O WhatsApp abriria com a mensagem pronta.", pessoa: "paulo" });
      },
      aprovarCliente: (marcados) => {
        const r = aprovar(marcados);
        if (r.ok) {
          somAgora().tocar("sucesso");
          mudar((e) => ({ ...e, enviadoEm: e.enviadoEm ?? HORA_ENVIO, aprovacao: r.valor, prontoEm: null }));
          const adiados = r.valor.adiados.length;
          avisar({
            titulo: `Paulo aprovou R$ ${r.valor.total.toLocaleString("pt-BR")}`,
            texto: adiados && estado.lembrarAdiados
              ? `O Gol foi para Em serviço. ${listaItens(nomesItens(r.valor.adiados)).replace(/^./, (c) => c.toUpperCase())} ${adiados === 1 ? "virou lembrete" : "viraram lembrete"}.`
              : "O Gol foi para Em serviço.",
            pessoa: "paulo",
          });
        }
        return r;
      },
      reverAprovacao: () => mudar((e) => ({ ...e, aprovacao: null, prontoEm: null })),
      marcarPronto: () => {
        somAgora().tocar("pronto");
        mudar((e) => (e.aprovacao ? { ...e, prontoEm: HORA_PRONTO } : e));
        avisar({
          titulo: "Gol pronto",
          texto: "O Paulo vê no celular que pode buscar.",
          pessoa: "rafael",
          desfazer: () => mudar((e) => ({ ...e, prontoEm: null })),
        });
      },
      abrirLembrete: (id) => mudar((e) => ({ ...e, lembreteAberto: id, tela: "lembretes" })),
      avisarLembrete: (id) => {
        somAgora().tocar("bipe");
        mudar((e) => ({ ...e, avisados: marcarAvisado(e.avisados, id) }));
      },
      desfazerLembrete: (id) => mudar((e) => ({ ...e, avisados: desfazerAviso(e.avisados, id) })),
      confirmarPatricia: () => {
        somAgora().tocar("bipe");
        mudar((e) => ({ ...e, patriciaConfirmada: true }));
      },
      desfazerPatricia: () => mudar((e) => ({ ...e, patriciaConfirmada: false })),
      adicionarMidias: (arquivos) => {
        const novas: MidiaGol[] = arquivos
          .filter((a) => a.type.startsWith("image/") || a.type.startsWith("video/"))
          .map((a) => ({
            id: `m${proximaMidia.current++}`,
            tipo: a.type.startsWith("video/") ? "video" : "foto",
            url: URL.createObjectURL(a),
            nome: a.name,
          }));
        if (!novas.length) {
          avisar({ titulo: "Arquivo não aceito", texto: "Escolha uma foto ou um vídeo.", icone: "alerta", cor: "var(--acc)" });
          return;
        }
        const ids = novas.map((m) => m.id);
        mudar((e) => ({ ...e, midiasGol: [...e.midiasGol, ...novas] }));
        avisar({
          titulo: tituloMidias(novas),
          texto: "Ficou no diagnóstico do Gol.",
          icone: "foto",
          cor: "var(--st-pronto)",
          desfazer: () => {
            mudar((e) => ({ ...e, midiasGol: e.midiasGol.filter((m) => !ids.includes(m.id)) }));
            liberarMidias(novas);
          },
        });
      },
      removerMidia: (id) => {
        const m = estado.midiasGol.find((x) => x.id === id);
        mudar((e) => ({ ...e, midiasGol: e.midiasGol.filter((x) => x.id !== id) }));
        if (m) liberarMidias([m]);
      },

      som: SONS_ATIVOS && somLigado,
      alternarSom: () => {
        const novo = !somLigado;
        if (!novo) somRef.current?.sumir(0.3);
        gravarSom(novo);
        if (novo) {
          const x = (somRef.current ??= new Som());
          x.ligado = SONS_ATIVOS;
          x.clique();
        }
      },
      tocar: (nome) => somAgora().tocar(nome),
      motor: (acao) => {
        const x = somAgora();
        if (acao === "partida") x.motor(true);
        else if (acao === "acelerar") x.acelerar();
        else if (acao === "sumir") x.sumir(1.2);
        else x.desligar();
      },
      sair,

      dialogo,
      abrirDialogo: setDialogo,
      fecharDialogo: () => setDialogo(null),
      avisar,
      reiniciar: () => {
        setDialogo(null);
        setAvisos([]);
        liberarMidias(estado.midiasGol);
        setEstado(estadoInicial());
      },
    };
  }, [estado, celular, lembretes, pendentesHoje, dialogo, avisar, somLigado, somAgora, sair]);

  const TelaCelular = celular ? telasCelular[estado.tela] : undefined;
  const TelaMesa = telasMesa[estado.tela];
  const saindo = troca?.ativa ? troca : null;
  const TelaSaindo = saindo ? telasMesa[saindo.de] : undefined;
  const comVideo = fase === "carregando" || fase === "abertura" || (!naAbertura && veioDoVideo);

  return (
    <OficinaContexto.Provider value={valor}>
      <div
        ref={raizRef}
        className={`${s.raiz} ${s.escuro} ${archivo.variable}`}
        data-modo="escuro"
        data-fase={fase}
      >
        <Cena fase={fase} />
        {comVideo ? <VideoAbertura fase={fase} celular={celular} aoTerminar={() => irPara("sistema")} /> : null}
        {naAbertura ? <Abertura fase={fase} irPara={irPara} pular={pular} /> : null}
        {naAbertura ? null : (
          <div className={fase === "desligando" ? s.desfocado : undefined}>
            <Apresentacao contar={veioDoVideo} />
            <div ref={inicioSistema} />
            {sistemaAtual()}
          </div>
        )}
        {fase === "desligando" ? <Desligamento religar={religar} paraCrivo={paraCrivo} /> : null}
        {dialogo?.tipo === "confirmar-envio" ? <ConfirmarEnvio /> : null}
        {dialogo?.tipo === "reiniciar" ? <Reiniciar /> : null}
        {dialogo?.tipo === "nova-entrada" ? <NovaEntrada mecanico={dialogo.mecanico} horario={dialogo.horario} /> : null}
        <Avisos avisos={avisos} fechar={fecharAviso} />
      </div>
    </OficinaContexto.Provider>
  );

  function sistemaAtual() {
    return TelaCelular ? (
          <main id="conteudo" tabIndex={-1} className={s.palcoTela}>
            <div key={estado.tela} className={s.tela}>
              <TelaCelular />
            </div>
          </main>
        ) : celular ? (
          <MolduraCelular>
            <div key={estado.tela} className={s.tela}>
              <TelaMesa />
            </div>
          </MolduraCelular>
        ) : (
          <div className={s.palcoTela}>
            <TetoCena visivel={navVisivel && fase === "sistema"} />
            <Topo visivel={navVisivel && fase === "sistema"} />
            <main id="conteudo" tabIndex={-1} className={s.mesa} data-deslizando={saindo ? "" : undefined}>
              {saindo && TelaSaindo ? (
                <div key={saindo.de} className={`${s.tela} ${s.sai}`} data-saindo={saindo.vem} aria-hidden="true" inert>
                  <TelaSaindo />
                </div>
              ) : null}
              <div key={estado.tela} className={s.tela} data-entra={troca ? troca.vem : undefined}>
                <TelaMesa />
              </div>
            </main>
            <FimMesa />
            <FaixaCrivo />
          </div>
        );
  }
}
