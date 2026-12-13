"use client";

/* eslint-disable @next/next/no-img-element -- retrato pequeno; next/image não acrescenta nada com images.unoptimized */
import Link from "next/link";
import { linkCrivo } from "../../crivo/site";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useOficina } from "../contexto";
import { retrato } from "../fotos.ts";
import Logo from "../componentes/Logo";
import { revelarLogin } from "../componentes/revelar";
import { SONS_ATIVOS } from "../som";
import s from "../oficina.module.css";
import e from "./entrada.module.css";

/**
 * Abertura cinematográfica da demonstração (prévia v4 aprovada no Claude Design):
 * entrada (a marca, de passagem) → login → carregamento com conta-giros → vídeo do carro surgindo do escuro →
 * apresentação do dia, que ao rolar vira o sistema. No fim, o desligamento.
 */
export type Fase = "entrada" | "login" | "carregando" | "abertura" | "sistema" | "desligando";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const videoAbertura = (largura: 1920 | 1280) => `${BASE}/videos/oficina/abertura-${largura}.mp4`;
const cartazAbertura = `${BASE}/videos/oficina/abertura-cartaz.jpg`;

const DURACAO_CARGA = 2900;
const etapasCarga = ["Ligando o sistema", "Abrindo o pátio", "Carregando 9 carros", "Conferindo os lembretes de hoje", "Tudo pronto"];

export function semMovimento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Seta() {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M0 5h16M12 1l4 4-4 4" />
    </svg>
  );
}

export function IconeSom({ ligado, tamanho = 18 }: { ligado: boolean; tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9z" />
      {ligado ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="m17 9 5 6M22 9l-5 6" />}
    </svg>
  );
}

export function BotaoSom({ className, tamanho }: { className?: string; tamanho?: number }) {
  const { som, alternarSom } = useOficina();
  if (!SONS_ATIVOS) return null;
  const rotulo = som ? "Som ligado: clique para desligar" : "Som desligado: clique para ligar";
  return (
    <button type="button" className={className} aria-pressed={som} aria-label={rotulo} title={rotulo} onClick={alternarSom}>
      <IconeSom ligado={som} tamanho={tamanho} />
    </button>
  );
}

/** Conta-giros: arco de 180° com nove marcas e o ponteiro. `pct` de 0 a 1. */
function ContaGiros({ pct }: { pct: number }) {
  const k = 0.08 + pct * 0.82;
  const marcas = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / 8;
    return { x1: 130 + Math.cos(a) * 118, y1: 130 - Math.sin(a) * 118, x2: 130 + Math.cos(a) * 108, y2: 130 - Math.sin(a) * 108 };
  });
  return (
    <svg width="260" height="150" viewBox="0 0 260 150" fill="none" aria-hidden="true">
      <path d="M0 130 A130 130 0 0 1 260 130" stroke="rgba(255,255,255,.1)" strokeWidth="2" />
      <path d="M0 130 A130 130 0 0 1 260 130" stroke="var(--acc)" strokeWidth="2" strokeDasharray="409" strokeDashoffset={409 - 409 * k} />
      {marcas.map((m, i) => (
        <line key={i} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke="rgba(255,255,255,.4)" strokeWidth="1.4" />
      ))}
      <line x1="130" y1="130" x2="130" y2="22" stroke="#fff" strokeWidth="2" strokeLinecap="round" style={{ transformOrigin: "130px 130px", transform: `rotate(${-90 + 180 * k}deg)` }} />
      <circle cx="130" cy="130" r="5" fill="#fff" />
    </svg>
  );
}

function Carregando({ aoTerminar }: { aoTerminar: () => void }) {
  const [pct, setPct] = useState(0);
  const terminar = useRef(aoTerminar);
  useEffect(() => {
    terminar.current = aoTerminar;
  });
  useEffect(() => {
    let raf = 0;
    let fim = 0;
    const t0 = performance.now();
    const passo = (agora: number) => {
      const x = Math.min(1, (agora - t0) / DURACAO_CARGA);
      setPct(x);
      if (x < 1) raf = requestAnimationFrame(passo);
      else fim = window.setTimeout(() => terminar.current(), 350);
    };
    raf = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fim);
    };
  }, []);
  return (
    <div className={`${e.camada} ${e.carregando}`}>
      <Logo tamanho={96} traco={2.6} desenhar rotulo="Logo da Oficina Serra Alta" className={e.logoClaro} />
      <div className={e.giros}>
        <ContaGiros pct={pct} />
        <span className={`${s.disp} ${e.pct}`}>{Math.round(pct * 100)}%</span>
      </div>
      <span className={s.rot} aria-live="polite">
        {etapasCarga[Math.min(4, Math.floor(pct * 4.999))]}
      </span>
    </div>
  );
}

/** Quanto tempo a marca fica na tela antes de seguir sozinha para o login, e quanto dura a saída. */
const ENTRADA_DURA = 3400;
const ENTRADA_SAIDA = 600;

/**
 * Tela da marca: aparece só de passagem na abertura e segue sozinha para o login, sem botão de
 * entrar, porque o login já pede o "Entrar" (pedido de 12/12). Também sem botão de pular: quem
 * quiser pular aperta a barra de espaço (ver Abertura).
 */
function TelaEntrada({ irPara }: { irPara: (f: Fase) => void }) {
  const { som } = useOficina();
  const [saindo, setSaindo] = useState(false);
  const seguir = useRef(irPara);
  useEffect(() => {
    seguir.current = irPara;
  });
  useEffect(() => {
    const dura = semMovimento() ? 2400 : ENTRADA_DURA;
    const sair = window.setTimeout(() => setSaindo(true), dura);
    const fim = window.setTimeout(() => seguir.current("login"), dura + ENTRADA_SAIDA);
    return () => {
      window.clearTimeout(sair);
      window.clearTimeout(fim);
    };
  }, []);

  return (
    <div className={`${e.camada} ${e.entrada} ${saindo ? e.saindo : ""}`}>
      <div className={e.barra}>
        <Link href={linkCrivo("projetos")} prefetch={false} className={`${s.rot} ${e.voltar}`}>
          ← Voltar para a Crivo
        </Link>
      </div>
      <div className={e.centro}>
        <Logo tamanho={84} traco={3} rotulo="Logo da Oficina Serra Alta" className={`${e.surgir} ${e.brilho} ${e.logoClaro}`} />
        <div className={`${e.surgir} ${e.d1} ${e.marca}`}>
          <h1 className={`${s.disp} ${e.nome}`}>Serra Alta</h1>
          <span className={e.traco} />
          <span className={`${s.rot} ${e.sub}`}>Oficina mecânica · sistema de gestão</span>
        </div>
        {SONS_ATIVOS ? (
          <>
            <div className={`${e.surgir} ${e.d3} ${e.acoes}`}>
              <BotaoSom className={e.icoGrande} />
            </div>
            <span className={`${e.surgir} ${e.d4} ${e.dica}`}>{som ? "Com som: o motor liga quando você entra." : "Som desligado."}</span>
          </>
        ) : null}
      </div>
      <p className={s.somenteLeitor}>Aperte a barra de espaço para pular a abertura.</p>
    </div>
  );
}

/**
 * Telas da abertura que cobrem a página inteira (entrada, login, carregamento e o texto
 * sobre o vídeo). O vídeo fica em <VideoAbertura>, que continua atrás da apresentação.
 */
export function Abertura({
  fase,
  irPara,
  pular,
}: {
  fase: Fase;
  irPara: (f: Fase) => void;
  pular: () => void;
}) {
  const { tocar, motor } = useOficina();
  const tituloLogin = useRef<HTMLHeadingElement>(null);
  const camadaLogin = useRef<HTMLDivElement>(null);
  const cartaoLogin = useRef<HTMLFormElement>(null);
  const perfilLogin = useRef<HTMLDivElement>(null);
  const usuarioLogin = useRef<HTMLInputElement>(null);
  const senhaLogin = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fase === "login") tituloLogin.current?.focus({ preventScroll: true });
  }, [fase]);

  // O cartão do login e os campos carregam como os cartões do sistema: a luz dá a volta na borda
  // e só então o vidro e o conteúdo acendem (revelarLogin). Antes da primeira pintura, para o
  // cartão não piscar aceso.
  useLayoutEffect(() => {
    if (fase !== "login") return;
    const cartao = cartaoLogin.current;
    const camada = camadaLogin.current;
    if (!cartao || !camada) return;
    const campos = [perfilLogin.current, usuarioLogin.current, senhaLogin.current].filter((x): x is HTMLDivElement | HTMLInputElement => Boolean(x));
    return revelarLogin(cartao, campos, camada);
  }, [fase]);

  // Sem botões de pular (pedido de 12/12): a barra de espaço pula a abertura. No vídeo, segue
  // para a apresentação do dia; antes dele, vai direto ao sistema. O login fica de fora, porque
  // ali o espaço aperta o "Entrar".
  useEffect(() => {
    if (fase === "login") return;
    const aoTeclar = (ev: KeyboardEvent) => {
      if (ev.code !== "Space" || ev.repeat || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.target instanceof Element && ev.target.closest("input, textarea, select, button, a, [contenteditable]")) return;
      ev.preventDefault();
      tocar("clique");
      if (fase === "abertura") irPara("sistema");
      else pular();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [fase, irPara, pular, tocar]);

  if (fase === "entrada") return <TelaEntrada irPara={irPara} />;

  if (fase === "login") {
    const entrar = (ev: FormEvent) => {
      ev.preventDefault();
      if (semMovimento()) {
        tocar("clique");
        pular();
        return;
      }
      motor("partida");
      irPara("carregando");
    };
    return (
      <div ref={camadaLogin} className={`${e.camada} ${e.login}`}>
        <form ref={cartaoLogin} className={`${e.vidroEntrada} ${e.cartaoLogin}`} onSubmit={entrar}>
          <div className={e.loginMarca}>
            <Logo tamanho={34} traco={3.4} className={e.logoClaro} />
            <span>
              <strong className={s.disp}>Serra Alta</strong>
              <span className={s.rot}>Oficina mecânica</span>
            </span>
          </div>
          <h1 ref={tituloLogin} tabIndex={-1} className={`${s.disp} ${e.loginTitulo}`}>
            Entrar no sistema
          </h1>
          <div ref={perfilLogin} className={e.perfil}>
            <img src={retrato("marcio")} alt="" width={44} height={44} />
            <span>
              <strong>Márcio Pereira</strong>
              <span>Dono da oficina</span>
            </span>
          </div>
          <label className={e.rotuloCampo}>
            <span className={s.rot}>Usuário</span>
            <input ref={usuarioLogin} className={e.campo} type="text" value="marcio" readOnly autoComplete="off" />
          </label>
          <label className={e.rotuloCampo}>
            <span className={s.rot}>Senha</span>
            <input
              ref={senhaLogin}
              className={`${e.campo} ${e.senha}`}
              type="text"
              value="••••••••••••"
              readOnly
              autoComplete="off"
              aria-label="Senha da demonstração, já preenchida"
            />
          </label>
          <button type="submit" className={`${s.btn} ${s.btnAcc} ${e.entrarLogin}`}>
            Entrar
          </button>
          <span className={e.nota}>Demonstração: o acesso já vem preenchido.</span>
        </form>
      </div>
    );
  }

  if (fase === "carregando") return <Carregando aoTerminar={() => irPara("abertura")} />;

  if (fase === "abertura") {
    return (
      <div className={`${e.camada} ${e.sobreVideo}`}>
        <span className={`${e.faixaCinema} ${e.faixaC}`} />
        <span className={`${e.faixaCinema} ${e.faixaB}`} />
        <div className={e.textoVideo}>
          <span className={`${s.rot} ${e.surgir} ${e.dVideo} ${e.data}`}>
            <span className={e.risco} />
            Segunda-feira, 7 de dezembro
          </span>
          <p className={`${s.disp} ${e.surgir} ${e.dVideo2} ${e.bomDia}`}>Bom dia, Márcio.</p>
        </div>
      </div>
    );
  }

  return null;
}

/** Quanto do vídeo toca sozinho antes de a apresentação do dia surgir por cima (pedido de 08/12). */
const APRESENTACAO_APOS = 1100;

/**
 * Vídeo do carro surgindo do escuro. Na abertura toca sozinho por 1,1 s; aí a apresentação do dia
 * surge por cima e a pessoa já pode rolar, com o vídeo seguindo atrás até o fim. Quando acaba,
 * ele sai devagar e o fundo da apresentação passa a ser o slider de fotos do sistema (pedido de 12/12).
 */
export function VideoAbertura({
  fase,
  celular,
  aoTerminar,
}: {
  fase: Fase;
  celular: boolean;
  aoTerminar: () => void;
}) {
  const { motor } = useOficina();
  const acelerou = useRef(false);
  const ref = useRef<HTMLVideoElement>(null);
  const [acabou, setAcabou] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (fase === "carregando") return; // só carrega, escondido, enquanto o conta-giros sobe
    let espera = 0;
    let vale = true; // a fase pode mudar antes de o vídeo começar a tocar
    if (fase === "abertura") {
      acelerou.current = false;
      v.currentTime = 0;
      void v
        .play()
        .then(() => {
          if (vale) espera = window.setTimeout(aoTerminar, APRESENTACAO_APOS);
        })
        .catch(() => {
          // Sem vídeo (bloqueado ou com erro): vai direto para a apresentação, já com o slider.
          setAcabou(true);
          if (vale) aoTerminar();
        });
    } else if (fase === "sistema" && !v.paused && !v.ended) {
      // Veio da abertura: o vídeo continua atrás da apresentação até acabar.
    } else {
      v.pause();
      if (Number.isFinite(v.duration)) v.currentTime = Math.max(0, v.duration - 0.05);
    }
    return () => {
      vale = false;
      window.clearTimeout(espera);
    };
    // aoTerminar muda a cada render; só a troca de fase interessa aqui.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

  return (
    <div className={e.video} aria-hidden="true" data-fase={fase} data-acabou={acabou || undefined}>
      <video
        ref={ref}
        src={videoAbertura(celular ? 1280 : 1920)}
        poster={cartazAbertura}
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={(ev) => {
          const v = ev.currentTarget;
          if (fase !== "abertura" && fase !== "carregando") v.currentTime = Math.max(0, v.duration - 0.05);
        }}
        onTimeUpdate={(ev) => {
          if (fase !== "desligando" && !acelerou.current && ev.currentTarget.currentTime > 5.4) {
            acelerou.current = true;
            motor("acelerar");
          }
        }}
        onEnded={() => {
          setAcabou(true);
          if (fase === "abertura") aoTerminar();
        }}
      />
      <span className={e.veuVideo} />
    </div>
  );
}

const cartoesDia = [
  { cor: "var(--st-recebido)", rot: "Pátio", valor: 9, txt: "carros na oficina agora" },
  { cor: "var(--st-vencido)", rot: "Para resolver", valor: 3, txt: "pedem a sua atenção" },
  { cor: "var(--st-aguardando)", rot: "Orçamentos", valor: 1920, reais: true, txt: "esperando resposta do cliente" },
  { cor: "var(--st-pronto)", rot: "Lembretes", valor: 4, txt: "clientes para avisar hoje" },
];

/**
 * Apresentação do dia, com a altura da tela, logo acima do sistema. Os números contam ao
 * aparecer; o quanto a pessoa já rolou (`--p` na raiz, de 0 a 1) apaga e sobe o conteúdo.
 */
export function Apresentacao({ contar }: { contar: boolean }) {
  const [k, setK] = useState(contar ? 0 : 1);
  useEffect(() => {
    if (!contar || semMovimento()) return;
    let raf = 0;
    let t0 = 0;
    const passo = (agora: number) => {
      if (!t0) t0 = agora;
      const x = Math.min(1, (agora - t0) / 1400);
      setK(1 - Math.pow(1 - x, 3));
      if (x < 1) raf = requestAnimationFrame(passo);
    };
    const espera = window.setTimeout(() => (raf = requestAnimationFrame(passo)), 500);
    return () => {
      window.clearTimeout(espera);
      cancelAnimationFrame(raf);
    };
  }, [contar]);

  return (
    <section aria-label="Apresentação do dia" className={`${s.escuro} ${s.pad} ${e.apresentacao}`}>
      <span className={e.veuApresentacao} aria-hidden="true" />
      <div className={e.heroi}>
        <span className={`${s.rot} ${e.surgir} ${e.data}`}>
          <span className={e.risco} />
          Oficina Serra Alta · segunda-feira, 7 de dezembro
        </span>
        <h1 className={`${s.disp} ${e.surgir} ${e.d1} ${e.saudacao}`}>Bom dia, Márcio.</h1>
      </div>
      <div className={e.cartoes}>
        {cartoesDia.map((c, i) => {
          const v = Math.round(c.valor * k);
          return (
            <article
              key={c.rot}
              className={`${e.vidroEntrada} ${e.cartao} ${e.surgir}`}
              style={{ "--cor": c.cor, animationDelay: `${0.3 + i * 0.15}s` } as React.CSSProperties}
            >
              <span className={s.rot}>{c.rot}</span>
              <span className={e.numero}>{c.reais ? "R$ " + v.toLocaleString("pt-BR") : String(v).padStart(2, "0")}</span>
              <span className={e.cartaoTexto}>{c.txt}</span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Desligamento: a tela escurece, os faróis piscam e apagam, o ponteiro cai e o motor morre.
 * `paraCrivo` some com o "Ligar de novo", porque a página segue para a Crivo.
 */
export function Desligamento({ religar, paraCrivo }: { religar: () => void; paraCrivo: boolean }) {
  const botao = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (paraCrivo) return;
    const t = window.setTimeout(() => botao.current?.focus({ preventScroll: true }), 2700);
    return () => window.clearTimeout(t);
  }, [paraCrivo]);
  return (
    <div className={e.desligando} role="status" aria-live="polite">
      <div className={e.desligandoUi}>
        <div className={e.farois} aria-hidden="true">
          <i />
          <i />
        </div>
        <svg width="260" height="150" viewBox="0 0 260 150" fill="none" aria-hidden="true">
          <path d="M0 130 A130 130 0 0 1 260 130" stroke="rgba(255,255,255,.1)" strokeWidth="2" />
          <path className={e.arcoCai} d="M0 130 A130 130 0 0 1 260 130" stroke="var(--acc)" strokeWidth="2" />
          <line className={e.ponteiroCai} x1="130" y1="130" x2="130" y2="22" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <circle cx="130" cy="130" r="5" fill="#fff" />
        </svg>
        <div className={e.ultimo}>
          <span className={s.rot}>Sistema desligado</span>
          <p className={s.disp}>{paraCrivo ? "Até logo, Márcio." : "Até amanhã, Márcio."}</p>
          {paraCrivo ? null : (
            <button ref={botao} type="button" className={e.pular} onClick={religar}>
              Ligar de novo
              <Seta />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
