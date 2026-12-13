import type { CSSProperties } from "react";
import CrivoStudio from "./CrivoStudio";
import { linkCrivo } from "./site";
import s from "./demo-bar.module.css";

/**
 * A faixa "Crivo studio" no alto da demonstração: marca, "Demonstração Crivo" e a volta para os
 * projetos. Cada demo passa as próprias cores. Com `phoneOnly`, aparece só no celular.
 */
export default function DemoBar({
  background,
  color,
  phoneOnly = false,
}: {
  background: string;
  color: string;
  phoneOnly?: boolean;
}) {
  return (
    <div
      className={phoneOnly ? `${s.bar} ${s.phoneOnly}` : s.bar}
      style={{ "--bar-bg": background, "--bar-fg": color } as CSSProperties}
    >
      <CrivoStudio />
      <span className={s.label}>Demonstração Crivo</span>
      <a className={s.back} href={linkCrivo("projetos")}>
        <span aria-hidden="true">←</span>
        Voltar aos projetos
      </a>
    </div>
  );
}
