import Image from "next/image";
import { linkCrivo } from "./site";
import s from "./crivo-studio.module.css";

/** Cubo com a marca Crivo, igual ao da landing. Leva aos projetos no site da Crivo. */
export default function CrivoStudio() {
  return <a className={s.brand} href={linkCrivo("projetos")} aria-label="Crivo studio, voltar aos projetos">
    <Image src={(process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/assets/crivo-mark-small.webp"} width={27} height={29} alt="" />
    <span className={s.wordmark}><strong>Crivo</strong>{" "}<small>studio</small></span>
  </a>;
}
