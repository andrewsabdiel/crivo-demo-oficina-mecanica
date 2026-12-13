import Image from "next/image";
import type { CSSProperties } from "react";
import { pessoas, type PessoaId } from "../model.ts";
import { fotoDiagnostico, retrato, type FotoDiagnostico } from "../fotos.ts";
import s from "../oficina.module.css";

/** Retrato fictício. Decorativo por padrão: o nome aparece ao lado. */
export function Avatar({
  pessoa,
  tamanho = 32,
  rotulo = false,
  className,
  style,
}: {
  pessoa: PessoaId;
  tamanho?: number;
  /** true quando a foto aparece sozinha e precisa dizer de quem é. */
  rotulo?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Image
      className={className ? `${s.av} ${className}` : s.av}
      src={retrato(pessoa)}
      alt={rotulo ? `${pessoas[pessoa].nome} (foto fictícia)` : ""}
      width={tamanho}
      height={tamanho}
      style={{ width: tamanho, height: tamanho, ...style }}
    />
  );
}

/** Placa no padrão Mercosul. */
export function Placa({ placa, tamanho = "p" }: { placa: string; tamanho?: "p" | "g" | "xl" }) {
  const extra = tamanho === "g" ? ` ${s.placaG}` : tamanho === "xl" ? ` ${s.placaXl}` : "";
  return (
    <span className={s.placa + extra} aria-label={`Placa ${placa.split("").join(" ")}`} role="img">
      <i />
      <b aria-hidden="true">{placa}</b>
    </span>
  );
}

/** Etiqueta de estado com o quadradinho de cor. */
export function Estado({ cor, children, className }: { cor: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={className ? `${s.chip} ${className}` : s.chip}>
      <i style={{ background: cor }} />
      {children}
    </span>
  );
}

const textoFoto: Record<FotoDiagnostico, string> = {
  pastilha: "Foto do diagnóstico: pastilha de freio gasta ao lado de uma nova",
  pneu: "Foto do diagnóstico: pneu dianteiro gasto na borda de dentro",
};

/** Foto do diagnóstico no lugar reservado: a caixa (altura e cantos) vem de `className`. */
export function FotoDiag({
  qual,
  className,
  posicao,
  carregar,
}: {
  qual: FotoDiagnostico;
  className?: string;
  posicao?: string;
  /** "eager" quando a foto aparece logo na abertura da tela (o painel do Gol no Pátio). */
  carregar?: "eager";
}) {
  return (
    <Image
      className={className ? `${s.fotoDiag} ${className}` : s.fotoDiag}
      src={fotoDiagnostico(qual)}
      alt={textoFoto[qual]}
      width={960}
      height={720}
      sizes="(max-width: 820px) 90vw, 320px"
      loading={carregar}
      style={posicao ? { objectPosition: posicao } : undefined}
    />
  );
}
