"use client";

import { useRef, useState, type ChangeEvent, type CSSProperties, type RefObject } from "react";
import { useOficina } from "../contexto";
import { brl, colunasPatio, etapaDoGol, pessoas, type CarroPatio, type ColunaPatio, type EtapaGol } from "../model.ts";
import Icone from "../componentes/Icone";
import { Avatar, Estado, FotoDiag, Placa } from "../componentes/Pecas";
import s from "../oficina.module.css";
import p from "./patio.module.css";

/*
 * Pátio na direção B do Claude Design (aprovada em 12/12): as cinco etapas no alto, que destacam
 * os carros de uma etapa; "Pedem você agora", com o Gol num painel grande e os outros três ao
 * lado; e "No ritmo", a grade com o resto do pátio. Cada carro aparece uma vez só.
 * As peças servem ao computador (Patio.tsx) e ao celular (CelPatio.tsx).
 */

export type IdEtapa = ColunaPatio["id"];
export type CarroNoPatio = CarroPatio & { etapa: IdEtapa; cor: string; etapaNome: string };

const PLACA_GOL = "QHT3B21";
const CURTO: Partial<Record<IdEtapa, string>> = { aguardando: "Aguardando" };

type Pede = {
  placa: string;
  forte: string;
  resto: string;
  /** Lembrete que a ação abre. Sem lembrete, o cartão só informa. */
  lembrete?: "roberto" | "juliana";
  acao?: string;
  nota?: string;
  /** Texto depois que o balcão avisou o cliente. */
  feito?: { forte: string; resto: string; selo: string };
};

const PEDE: Pede[] = [
  {
    placa: "PKM9A33",
    forte: "Sem resposta há 26 h.",
    resto: "O orçamento foi enviado ontem às 07:40.",
    lembrete: "roberto",
    acao: "Cobrar no WhatsApp",
    feito: { forte: "Roberto foi lembrado.", resto: "O orçamento de R$ 1.240 segue esperando a resposta.", selo: "Lembrado" },
  },
  {
    placa: "RHX1G90",
    forte: "Peça atrasada.",
    resto: "O fornecedor confirmou o kit de embreagem para hoje, 14h.",
    nota: "Sem ação até 14h",
  },
  {
    placa: "QJS5C16",
    forte: "Cliente não avisada.",
    resto: "O Kwid está pronto desde 08:55.",
    lembrete: "juliana",
    acao: "Avisar no WhatsApp",
    feito: { forte: "Juliana foi avisada.", resto: "O Kwid está pronto desde 08:55.", selo: "Avisada" },
  },
];

/** Legenda dos carros que andam sozinhos: a abertura em negrito e, se houver, o resto. */
const NOTAS: Record<string, [string, string?]> = {
  RKD4E12: ["Chegou às 08:10.", "Esperando um mecânico."],
  MHQ2C77: ["Chegou às 08:40.", "A revisão começa às 11:00."],
  QIA7F04: ["Em diagnóstico há 40 min."],
  RAB2D58: ["Orçamento enviado há 3 h."],
  OKZ8H21: ["Previsão 11:00."],
};

const EXTENSO = ["nenhum", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"];

export function porExtenso(n: number): string {
  return EXTENSO[n] ?? String(n);
}

/** O que o Pátio mostra, calculado do estado da demo, e a etapa escolhida no alto. */
export function usePatio() {
  const { estado } = useOficina();
  const [foco, setFoco] = useState<IdEtapa | null>(null);
  const colunas = colunasPatio(estado);
  const carros: CarroNoPatio[] = colunas.flatMap((col) =>
    col.carros.map((car) => ({ ...car, etapa: col.id, cor: col.cor, etapaNome: col.nome })),
  );
  const etapaGol = etapaDoGol(estado);
  const gol = carros.find((c) => c.placa === PLACA_GOL) as CarroNoPatio;
  const pedem = PEDE.map((x) => ({
    x,
    car: carros.find((c) => c.placa === x.placa) as CarroNoPatio,
    feito: !!x.lembrete && estado.avisados.includes(x.lembrete),
  }));
  const ritmo = carros.filter((c) => c.placa !== PLACA_GOL && !PEDE.some((x) => x.placa === c.placa));
  const qtdPedem = (etapaGol === "diagnostico" ? 1 : 0) + pedem.filter((x) => !x.feito).length;
  return {
    colunas,
    total: carros.length,
    gol,
    etapaGol,
    pedem,
    ritmo,
    qtdPedem,
    foco,
    escolher: (id: IdEtapa) => setFoco((atual) => (atual === id ? null : id)),
    apagado: (c: CarroNoPatio) => foco !== null && c.etapa !== foco,
  };
}

export type ItemPede = ReturnType<typeof usePatio>["pedem"][number];

export const tituloDoGol: Record<EtapaGol, string> = {
  diagnostico: "Comece pelo Gol.",
  aguardando: "O Gol espera o Paulo.",
  servico: "O Gol está em serviço.",
  pronto: "O Gol está pronto.",
};

export function Seta() {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M0 5h16M12 1l4 4-4 4" />
    </svg>
  );
}

export function Resumo({ total, pedem, className }: { total: number; pedem: number; className?: string }) {
  const quantos = pedem === 0 ? "Nada pede você agora." : `${pedem} ${pedem === 1 ? "pede" : "pedem"} você agora.`;
  return (
    <p className={className ? `${p.resumo} ${className}` : p.resumo}>
      {total} carros na oficina às 09:40. <strong>{quantos}</strong>
    </p>
  );
}

/** As cinco etapas com a contagem. Tocar uma destaca os carros dela; tocar de novo desfaz. */
export function Etapas({
  colunas,
  foco,
  escolher,
  className,
}: {
  colunas: ColunaPatio[];
  foco: IdEtapa | null;
  escolher: (id: IdEtapa) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Etapas do pátio. Escolha uma para destacar os carros dela"
      className={className ? `${p.etapas} ${className}` : p.etapas}
    >
      {colunas.map((col) => {
        const ativo = foco === col.id;
        return (
          <button
            key={col.id}
            type="button"
            data-revela
            aria-pressed={ativo}
            className={ativo ? `${p.etapa} ${p.etapaAtiva}` : p.etapa}
            style={{ "--cor": col.cor } as CSSProperties}
            onClick={() => escolher(col.id)}
          >
            <span className={s.rot}>{col.nome}</span>
            <span className={`${s.num} ${p.etapaQtd}`} aria-hidden="true">
              {String(col.carros.length).padStart(2, "0")}
            </span>
            <span className={s.somenteLeitor}>{col.carros.length === 1 ? "1 carro" : `${col.carros.length} carros`}</span>
          </button>
        );
      })}
    </div>
  );
}

/** O Gol em destaque: é o carro que a demo acompanha do diagnóstico à entrega. */
export function GolDestaque({ gol, etapa, apagado }: { gol: CarroNoPatio; etapa: EtapaGol; apagado: boolean }) {
  const { estado, ir } = useOficina();
  const texto =
    etapa === "diagnostico"
      ? {
          forte: "Diagnóstico pronto.",
          resto: "Pastilhas dianteiras no limite, disco dentro da medida. O orçamento de R$ 404 espera para ir ao Paulo.",
          acao: "Enviar orçamento",
          tela: "os" as const,
        }
      : etapa === "aguardando"
        ? {
            forte: `Orçamento enviado às ${estado.enviadoEm ?? ""}.`,
            resto: "Esperando a resposta do Paulo.",
            acao: "Ver orçamento enviado",
            tela: "enviado" as const,
          }
        : etapa === "servico"
          ? {
              forte: `Paulo aprovou ${brl(estado.aprovacao?.total ?? 0)} às ${estado.aprovacao?.hora ?? ""}.`,
              resto: "O Rafael está na troca das pastilhas.",
              acao: "Acompanhar o serviço",
              tela: "enviado" as const,
            }
          : {
              forte: `Pronto às ${estado.prontoEm ?? ""}.`,
              resto: "O Paulo já sabe que pode buscar.",
              acao: "Acompanhar o serviço",
              tela: "enviado" as const,
            };
  const quando = etapa === "diagnostico" ? "desde 07:52" : gol.tempo;

  return (
    <article
      className={`${s.vidro} ${s.linha} ${p.cartaoB} ${p.gol} ${apagado ? p.apagado : ""}`}
      style={{ "--cor": gol.cor } as CSSProperties}
      aria-label={`Gol 1.0, placa ${gol.placa}, ${pessoas[gol.pessoa].nome}`}
    >
      <div className={p.golTexto}>
        <div className={p.golTopo}>
          {etapa === "diagnostico" ? <span className={p.selo}>Comece por aqui</span> : <Estado cor={gol.cor}>{gol.etapaNome}</Estado>}
          <Placa placa={gol.placa} />
          <span className={p.tempo}>{quando}</span>
        </div>
        <div>
          <h3 className={`${s.disp} ${p.golNome}`}>Gol 1.0</h3>
          <p className={p.golMeta}>2015 · prata · 98.420 km · {gol.servico}</p>
        </div>
        <p className={p.golLegenda}>
          <strong>{texto.forte}</strong> {texto.resto}
        </p>
        <div className={p.golPessoas}>
          <span className={p.pessoa}>
            <Avatar pessoa="paulo" tamanho={36} />
            <span>
              <strong>{pessoas.paulo.nome}</strong>
              <span>Cliente</span>
            </span>
          </span>
          <span className={p.pessoa}>
            <Avatar pessoa="rafael" tamanho={36} />
            <span>
              <strong>{pessoas.rafael.nome}</strong>
              <span>Mecânico</span>
            </span>
          </span>
        </div>
        <div className={p.golAcoes}>
          <button
            type="button"
            className={`${s.btn} ${etapa === "diagnostico" ? s.btnAcc : s.btnLin}`}
            onClick={() => ir(texto.tela)}
          >
            {texto.acao}
          </button>
        </div>
      </div>
      <MidiaDiagnostico />
    </article>
  );
}

/**
 * Foto do diagnóstico, com fotos e vídeos que o balcão juntar (pedido de 12/12). No computador, o
 * botão de câmera abre a escolha de arquivos; no celular, abre uma folha com tirar foto, gravar
 * vídeo ou escolher da galeria. O que entra aparece na hora e fica em miniaturas para alternar.
 */
function MidiaDiagnostico() {
  const { estado, celular, adicionarMidias, removerMidia } = useOficina();
  const midias = estado.midiasGol;
  // null = a mais recente; "diag" = a foto original do diagnóstico.
  const [vista, setVista] = useState<string | null>(null);
  const [opcoesAbertas, setOpcoesAbertas] = useState(false);
  const folha = useRef<HTMLDialogElement>(null);
  const galeria = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const filmadora = useRef<HTMLInputElement>(null);

  const atual = vista === "diag" ? null : (midias.find((m) => m.id === vista) ?? midias.at(-1) ?? null);
  const semMovimento = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const receber = (ev: ChangeEvent<HTMLInputElement>) => {
    const arquivos = Array.from(ev.currentTarget.files ?? []);
    ev.currentTarget.value = "";
    if (!arquivos.length) return;
    setVista(null);
    adicionarMidias(arquivos);
  };

  const abrirOpcoes = () => {
    setOpcoesAbertas(true);
    folha.current?.showModal();
  };
  const fecharOpcoes = () => folha.current?.close();
  const escolher = (entrada: RefObject<HTMLInputElement | null>) => {
    entrada.current?.click();
    fecharOpcoes();
  };

  return (
    <div className={p.golFoto}>
      {!atual ? (
        <FotoDiag qual="pastilha" className={p.golFotoImg} carregar="eager" />
      ) : atual.tipo === "video" ? (
        <video
          key={atual.id}
          className={`${s.fotoDiag} ${p.golFotoImg}`}
          src={atual.url}
          aria-label={`Vídeo adicionado ao diagnóstico do Gol: ${atual.nome}`}
          muted
          loop
          playsInline
          autoPlay={!semMovimento}
          controls={semMovimento}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- arquivo local (blob), fora do otimizador de imagens
        <img
          key={atual.id}
          className={`${s.fotoDiag} ${p.golFotoImg}`}
          src={atual.url}
          alt={`Foto adicionada ao diagnóstico do Gol: ${atual.nome}`}
        />
      )}

      {celular ? (
        <button type="button" className={`${p.midiaAdd} ${p.midiaAddCel}`} aria-haspopup="dialog" aria-expanded={opcoesAbertas} onClick={abrirOpcoes}>
          <Icone nome="fotoMais" tamanho={18} traco={1.8} />
          Adicionar
        </button>
      ) : (
        <button
          type="button"
          className={p.midiaAdd}
          aria-label="Adicionar foto ou vídeo ao diagnóstico"
          title="Adicionar foto ou vídeo"
          onClick={() => galeria.current?.click()}
        >
          <Icone nome="fotoMais" tamanho={20} traco={1.8} />
          <span className={p.midiaAddTexto} aria-hidden="true">
            Adicionar foto ou vídeo
          </span>
        </button>
      )}

      <div className={p.midiaRodape}>
        {midias.length ? (
          <div className={p.miniaturas} role="group" aria-label="Fotos e vídeos do diagnóstico">
            <button
              type="button"
              className={p.miniatura}
              aria-pressed={!atual}
              aria-label="Ver a foto do diagnóstico"
              onClick={() => setVista("diag")}
            >
              <FotoDiag qual="pastilha" className={p.miniaturaImg} />
            </button>
            {midias.map((m, i) => (
              <button
                key={m.id}
                type="button"
                className={p.miniatura}
                aria-pressed={atual?.id === m.id}
                aria-label={`Ver ${m.tipo === "video" ? "o vídeo" : "a foto"} ${i + 1} adicionado: ${m.nome}`}
                onClick={() => setVista(m.id)}
              >
                {m.tipo === "video" ? (
                  <>
                    <video className={p.miniaturaImg} src={m.url} muted playsInline preload="metadata" aria-hidden="true" />
                    <i className={p.miniaturaPlay} aria-hidden="true" />
                  </>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- arquivo local (blob)
                  <img className={p.miniaturaImg} src={m.url} alt="" />
                )}
              </button>
            ))}
          </div>
        ) : null}
        {/* Sem etiqueta sobre a foto (pedido de 12/12); com uma foto ou vídeo adicionado à vista, fica
            só o botão de tirar. */}
        {atual ? (
          <span className={p.midiaLegenda}>
            <button
              type="button"
              className={p.midiaRemover}
              aria-label={`Remover ${atual.tipo === "video" ? "este vídeo" : "esta foto"} do diagnóstico`}
              title="Remover"
              onClick={() => {
                removerMidia(atual.id);
                setVista(null);
              }}
            >
              <Icone nome="fechar" tamanho={14} traco={2} />
            </button>
          </span>
        ) : null}
      </div>

      <input ref={galeria} className={p.midiaEntrada} type="file" accept="image/*,video/*" multiple tabIndex={-1} aria-hidden="true" onChange={receber} />
      <input ref={camera} className={p.midiaEntrada} type="file" accept="image/*" capture="environment" tabIndex={-1} aria-hidden="true" onChange={receber} />
      <input ref={filmadora} className={p.midiaEntrada} type="file" accept="video/*" capture="environment" tabIndex={-1} aria-hidden="true" onChange={receber} />

      {celular ? (
        <dialog
          ref={folha}
          className={p.folha}
          aria-labelledby="folha-midia"
          onClose={() => setOpcoesAbertas(false)}
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) fecharOpcoes();
          }}
        >
          <div className={p.folhaCorpo}>
            <p id="folha-midia" className={p.folhaTitulo}>
              <strong>Diagnóstico do Gol</strong>
              <span>Junte fotos, vídeos ou os dois.</span>
            </p>
            <button type="button" className={p.folhaOpcao} onClick={() => escolher(camera)}>
              <Icone nome="foto" tamanho={20} traco={1.8} />
              Tirar foto
            </button>
            <button type="button" className={p.folhaOpcao} onClick={() => escolher(filmadora)}>
              <Icone nome="video" tamanho={20} traco={1.8} />
              Gravar vídeo
            </button>
            <button type="button" className={p.folhaOpcao} onClick={() => escolher(galeria)}>
              <Icone nome="galeria" tamanho={20} traco={1.8} />
              Escolher da galeria
            </button>
            <button type="button" className={`${s.btn} ${s.btnLin} ${p.folhaCancelar}`} onClick={fecharOpcoes}>
              Cancelar
            </button>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}

/** Corolla, Strada e Kwid: o que espera o balcão, com a ação ali mesmo. */
export function CartaoPede({ item, apagado }: { item: ItemPede; apagado: boolean }) {
  const { abrirLembrete } = useOficina();
  const { x, car, feito } = item;
  const legenda = feito && x.feito ? x.feito : x;
  return (
    <article
      className={`${s.vidro} ${s.linha} ${p.cartaoB} ${p.pede} ${apagado ? p.apagado : ""}`}
      style={{ "--cor": feito ? "var(--st-pronto)" : car.cor } as CSSProperties}
      aria-label={`${car.modelo}, placa ${car.placa}, ${pessoas[car.pessoa].nome}`}
    >
      <div className={p.pedeTopo}>
        <Avatar pessoa={car.pessoa} tamanho={36} />
        <span className={p.pedeNome}>
          <strong className={s.disp}>{car.modelo}</strong>
          <span>
            {pessoas[car.pessoa].nome} · {car.servico}
          </span>
        </span>
        <span className={p.etapaPonto}>
          <i className={car.alerta && !feito ? s.pulso : undefined} style={{ background: car.cor }} />
          {CURTO[car.etapa] ?? car.etapaNome}
        </span>
      </div>
      <p className={p.legenda}>
        <strong>{legenda.forte}</strong> {legenda.resto}
      </p>
      <div className={p.pedeRodape}>
        {feito && x.feito ? (
          <span className={`${s.rot} ${p.feito}`}>
            <Icone nome="check" tamanho={14} /> {x.feito.selo}
          </span>
        ) : x.lembrete && x.acao ? (
          <button type="button" className={s.lnk} onClick={() => abrirLembrete(x.lembrete as string)}>
            {x.acao}
            <Seta />
          </button>
        ) : (
          <span className={`${s.rot} ${p.nota}`}>{x.nota}</span>
        )}
      </div>
    </article>
  );
}

/** Os carros que andam sem pedir nada: cartões do mesmo tamanho. */
export function CartaoRitmo({ car, apagado }: { car: CarroNoPatio; apagado: boolean }) {
  const [forte, resto] = NOTAS[car.placa] ?? [car.tempo];
  return (
    <article
      className={`${s.vidro} ${s.linha} ${p.cartaoB} ${p.ritmo} ${apagado ? p.apagado : ""}`}
      style={{ "--cor": car.cor } as CSSProperties}
      aria-label={`${car.modelo}, placa ${car.placa}, ${pessoas[car.pessoa].nome}`}
    >
      <div className={p.ritmoTopo}>
        <Placa placa={car.placa} />
        <span className={p.etapaPonto}>
          <i style={{ background: car.cor }} />
          {CURTO[car.etapa] ?? car.etapaNome}
        </span>
      </div>
      <strong className={`${s.disp} ${p.ritmoModelo}`}>{car.modelo}</strong>
      <span className={p.ritmoLinha}>
        {pessoas[car.pessoa].nome} · {car.servico}
      </span>
      <span className={p.legendaP}>
        <strong>{forte}</strong>
        {resto ? ` ${resto}` : null}
      </span>
      <span className={p.ritmoMec}>
        {car.mec ? (
          <>
            <Avatar pessoa={car.mec} tamanho={24} />
            {pessoas[car.mec].nome}
          </>
        ) : (
          "Sem mecânico ainda"
        )}
      </span>
    </article>
  );
}
