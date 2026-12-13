"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import Icone from "./Icone";
import s from "../oficina.module.css";
import t from "./topo.module.css";

/**
 * Diálogo modal nativo (<dialog> + showModal): prende o foco, fecha com Esc e com clique no
 * fundo, e devolve o foco a quem abriu. `rotulo` é a linha pequena acima do título.
 */
export default function Dialogo({
  rotulo,
  titulo,
  children,
  acoes,
  fechar,
  largura,
}: {
  rotulo?: string;
  titulo: string;
  children: ReactNode;
  acoes?: ReactNode;
  fechar: () => void;
  largura?: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    const origem = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!dialogo.open) dialogo.showModal();
    return () => {
      document.body.style.overflow = overflow;
      if (dialogo.open) dialogo.close();
      origem?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`${s.vidro} ${t.dialogo}`}
      style={largura ? ({ "--largura": `${largura}px` } as CSSProperties) : undefined}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        fechar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) fechar();
      }}
    >
      <div className={t.dialogoTopo}>
        <span style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          {rotulo ? <span className={s.rot}>{rotulo}</span> : null}
          <h2 id={id} className={s.disp} style={{ font: "300 26px/1.15 var(--archivo)", fontStretch: "115%" }}>
            {titulo}
          </h2>
        </span>
        <button type="button" className={t.avisoFechar} aria-label="Fechar" onClick={fechar}>
          <Icone nome="fechar" />
        </button>
      </div>
      <div className={t.dialogoCorpo}>{children}</div>
      {acoes ? <div className={t.dialogoAcoes}>{acoes}</div> : null}
    </dialog>
  );
}
