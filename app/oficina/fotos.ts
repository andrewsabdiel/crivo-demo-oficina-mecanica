import { pessoas, type PessoaId } from "./model.ts";

// O export estático com images.unoptimized não acrescenta o basePath sozinho.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function retrato(id: PessoaId): string {
  return `${BASE}/imagens/oficina/retratos/${pessoas[id].arquivo}.webp`;
}

export type Periodo = "noite";

export function fundo(periodo: Periodo, largura: 1920 | 1280): string {
  return `${BASE}/imagens/oficina/oficina-${periodo}-${largura}.webp`;
}

/**
 * Fotos do fundo em apresentação, na ordem em que passam. Cada uma existe em 1920 e 1280 px
 * de largura (`<nome>-1920.webp`). A primeira é a da oficina. A demo é sempre escura.
 */
const SLIDES: Record<Periodo, string[]> = {
  noite: ["oficina-noite", "slider/noite-box", "slider/noite-pneu", "slider/noite-capacete", "slider/noite-pista"],
};

export function slides(periodo: Periodo, largura: 1920 | 1280): string[] {
  return SLIDES[periodo].map((nome) => `${BASE}/imagens/oficina/${nome}-${largura}.webp`);
}

/**
 * Cor da luz de cada foto do fundo, na mesma ordem de SLIDES: o tom das áreas mais claras da foto,
 * medido nas imagens de 1920 px. As duas primeiras têm luz branca de lâmpada e ficaram num branco
 * frio. A luz que corre a borda dos cartões começa nessa cor. Trocar uma foto pede medir de novo.
 */
const LUZES: Record<Periodo, string[]> = {
  noite: ["#b9d4ff", "#cddbff", "#ffaa78", "#ffcf9e", "#ff9a4d"],
};

export function luzDaFoto(periodo: Periodo, n: number): string {
  const lista = LUZES[periodo];
  return lista[((n % lista.length) + lista.length) % lista.length];
}

export type FotoDiagnostico = "pastilha" | "pneu";

/** Fotos que o mecânico tirou no diagnóstico do Gol (fictícias, geradas para a demonstração). */
export function fotoDiagnostico(qual: FotoDiagnostico): string {
  return `${BASE}/imagens/oficina/diagnostico-${qual}.webp`;
}
