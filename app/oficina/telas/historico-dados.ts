// Histórico do Gol (QHT3B21) — dados fictícios só desta tela.
// Vem da prancha telas/Historico.js da prévia v3. A visita atual (OS nº 1043) é montada na
// tela, porque acompanha o orçamento.

import type { ItemId, MecanicoId } from "../model.ts";

export type Visita = {
  quando: string;
  titulo: string;
  itens: string;
  valor: number;
  mec: MecanicoId;
  os: string;
};

export const visitaAtual = { quando: "07/12/2026 · 98.420 km", titulo: "Freios dianteiros", mec: "rafael" as MecanicoId, os: "OS nº 1043" };

export const visitasAnteriores: Visita[] = [
  { quando: "14/06/2026 · 92.100 km", titulo: "Troca de óleo e filtros", itens: "Óleo sintético 5W30, filtro de óleo e filtro de ar.", valor: 260, mec: "joel", os: "OS nº 0911" },
  { quando: "20/01/2026 · 88.900 km", titulo: "Revisão de 90 mil km", itens: "Velas, filtro de combustível, correia do alternador e checagem geral.", valor: 890, mec: "rafael", os: "OS nº 0756" },
  { quando: "02/09/2025 · 83.300 km", titulo: "Bateria nova", itens: "Bateria 60 Ah e teste do alternador. O carro não pegava de manhã.", valor: 520, mec: "tiago", os: "OS nº 0598" },
  { quando: "11/03/2025 · 79.800 km", titulo: "Troca de óleo", itens: "Óleo e filtro de óleo.", valor: 240, mec: "joel", os: "OS nº 0433" },
  { quando: "05/08/2024 · 74.200 km", titulo: "Correia dentada e bomba d’água", itens: "Kit de correia, bomba d’água e aditivo. Primeira visita do Paulo.", valor: 1166, mec: "rafael", os: "OS nº 0247" },
];

/** Nomes curtos dos itens do orçamento, para a frase da visita atual. */
export const nomeCurto: Record<ItemId, string> = {
  n1: "pastilhas",
  n2: "mão de obra",
  n3: "fluido de freio",
  r1: "alinhamento",
  r2: "palhetas",
};

/** "a", "a e b", "a, b e c". */
export function juntar(partes: string[]): string {
  if (partes.length <= 1) return partes.join("");
  return partes.slice(0, -1).join(", ") + " e " + partes[partes.length - 1];
}

export function maiuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export type LembreteCarro = { nome: string; quando: string; origem: string; cor: string };

/** Lembretes que existem com ou sem o orçamento atual. */
export const lembretesFixos: LembreteCarro[] = [
  { nome: "Troca de óleo", quando: "100.000 km ou março de 2027", origem: "Pelo km médio do carro", cor: "var(--mt)" },
  { nome: "Revisão anual", quando: "Junho de 2027", origem: "Lembrete automático", cor: "var(--mt)" },
];

export const quilometragem: { quando: string; km: number }[] = [
  { quando: "ago/24", km: 74200 },
  { quando: "mar/25", km: 79800 },
  { quando: "set/25", km: 83300 },
  { quando: "jan/26", km: 88900 },
  { quando: "jun/26", km: 92100 },
  { quando: "dez/26", km: 98420 },
];

/** Largura da barra: a escala vai de 70 mil a 100 mil km. */
export function larguraKm(km: number): string {
  return Math.round(((km - 70000) / 30000) * 100) + "%";
}
