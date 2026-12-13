"use client";

/* eslint-disable @next/next/no-img-element -- fundo decorativo em tela cheia; next/image não acrescenta nada com images.unoptimized */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useCelular } from "../contexto";
import { luzDaFoto, slides } from "../fotos.ts";
import type { Fase } from "../entrada/Entrada";
import s from "../oficina.module.css";

const INTERVALO = 7000;
const PERIODO = "noite";

// Um relógio só para o fundo e para o "teto" (a faixa da navbar), assim os dois trocam de foto juntos.
let passoAtual = 0;
let relogio = 0;
const ouvintes = new Set<() => void>();

function assinarPasso(aviso: () => void) {
  ouvintes.add(aviso);
  if (!relogio && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    relogio = window.setInterval(() => {
      passoAtual += 1;
      ouvintes.forEach((o) => o());
    }, INTERVALO);
  }
  return () => {
    ouvintes.delete(aviso);
    if (!ouvintes.size) {
      window.clearInterval(relogio);
      relogio = 0;
    }
  };
}

const lerPasso = () => passoAtual;

/** Cor da luz da foto que está no fundo agora (a luz das bordas dos cartões parte dela). */
export function luzDaCena(): string {
  return luzDaFoto(PERIODO, passoAtual);
}

function Slides() {
  const celular = useCelular();
  const lista = slides(PERIODO, celular ? 1280 : 1920);
  const passo = useSyncExternalStore(assinarPasso, lerPasso, () => 0);
  const total = lista.length;
  const atual = passo % total;
  const visiveis = new Set([atual, (atual + 1) % total, (atual - 1 + total) % total]);
  return (
    <>
      {lista.map((src, n) =>
        visiveis.has(n) ? (
          <img
            key={src}
            className={n === atual ? `${s.slide} ${s.slideOn}` : s.slide}
            src={src}
            alt=""
            decoding="async"
            fetchPriority={n === 0 ? "high" : "low"}
          />
        ) : null,
      )}
      <span className={s.veu} />
    </>
  );
}

/**
 * Fundo em apresentação: fotos de automobilismo trocando devagar, fixas atrás de tudo
 * (a demo é sempre escura). Só ficam na página a foto da vez, a
 * anterior (para o esmaecimento) e a próxima (já carregando).
 */
export default function Cena({ fase }: { fase: Fase }) {
  // A foto da vez escreve a cor da luz dela na raiz da demo (--luz-fundo): os traços no alto dos
  // cartões e a iluminação dos botões de destaque seguem essa cor. A transição está em .raiz.
  const ref = useRef<HTMLDivElement>(null);
  const passo = useSyncExternalStore(assinarPasso, lerPasso, () => 0);
  useEffect(() => {
    const raiz = ref.current?.closest<HTMLElement>("[data-modo]");
    raiz?.style.setProperty("--luz-fundo", luzDaFoto(PERIODO, passo));
  }, [passo]);
  return (
    <div ref={ref} aria-hidden="true" className={s.cena} data-fase={fase} data-periodo={PERIODO}>
      <Slides />
    </div>
  );
}

/**
 * "Teto" da navbar sem fundo: a mesma foto do fundo, presa no alto e apagando para baixo, por
 * cima do conteúdo. Quem rola vê o conteúdo se dissolver na foto ao passar por baixo da navbar.
 * (Uma máscara no conteúdo faria o mesmo, mas tiraria o desfoque do vidro dos cartões.)
 */
export function TetoCena({ visivel }: { visivel: boolean }) {
  return (
    <div aria-hidden="true" className={`${s.cena} ${s.teto} ${visivel ? s.tetoOn : ""}`} data-fase="sistema" data-periodo={PERIODO}>
      <Slides />
    </div>
  );
}
