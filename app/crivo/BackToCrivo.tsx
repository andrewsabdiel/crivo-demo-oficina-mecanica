"use client";

import { useEffect, useState } from "react";
import { linkCrivo } from "./site";
import s from "./back-to-crivo.module.css";

const SCROLL_DELTA = 8;
const ALWAYS_VISIBLE_UNTIL = 48;

/**
 * Volta da demonstração para o site da Crivo.
 * Computador: barrinha na borda esquerda que, com o cursor em cima, se abre na aba branca.
 * Celular: fica escondida, porque a faixa "Crivo studio" já tem "Voltar aos projetos".
 * Na landing este botão também cuida da transição de volta para o card do projeto; aqui, fora
 * da landing, ele é só o link.
 */
export default function BackToCrivo() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // Captura também a rolagem de contêineres internos da demo, não só a da janela.
    const lastPositions = new WeakMap<object, number>();
    const onScroll = (event: Event) => {
      const target = event.target;
      const isPage = target === document || target === document.documentElement || target === document.body;
      const position = isPage ? window.scrollY : target instanceof Element ? target.scrollTop : 0;
      const key = isPage ? document : (target as object);
      const last = lastPositions.get(key) ?? 0;
      lastPositions.set(key, position);

      if (position <= ALWAYS_VISIBLE_UNTIL) setHidden(false);
      else if (position - last > SCROLL_DELTA) setHidden(true);
      else if (last - position > SCROLL_DELTA) setHidden(false);
    };

    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  return (
    <a
      className={s.back}
      href={linkCrivo("servicos")}
      data-back-to-crivo=""
      data-hidden={hidden ? "true" : undefined}
      aria-label="Voltar para a página da Crivo"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
      <span>Voltar à Crivo</span>
    </a>
  );
}
