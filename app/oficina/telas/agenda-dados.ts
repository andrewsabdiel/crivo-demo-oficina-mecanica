// Agenda do dia (segunda, 7 de dezembro) — dados fictícios só desta tela.
// Vem da prancha telas/Agenda.js da prévia v3.

import { cores, type MecanicoId, type PessoaId } from "../model.ts";

/** Escala da grade: 64 px por hora, das 7h às 18h, com 16 px de folga no topo. */
export const PX_HORA = 64;
export const FOLGA_TOPO = 16;
export const PRIMEIRA_HORA = 7;
export const ULTIMA_HORA = 18;
export const ALTURA_GRADE = 736;

/** Hora fictícia da demonstração: onde fica a linha do "agora". */
export const AGORA = "09:40";
export const ALMOCO = { ini: "12:00", fim: "13:00" };

export type Situacao =
  | "agendado" | "recebido" | "diagnostico" | "aguardando" | "servico" | "pronto" | "confirmar" | "livre";

/** Aparência de cada situação: cor da faixa, texto do estado, borda e fundo. */
export const situacoes: Record<
  Situacao,
  { status: string; cor: string; tracejado: boolean; fundo: string; statusColorido: boolean }
> = {
  agendado: { status: "Agendado", cor: "var(--mt)", tracejado: false, fundo: "var(--g3)", statusColorido: false },
  recebido: { status: "Recebido", cor: cores.recebido, tracejado: false, fundo: "var(--g3)", statusColorido: false },
  diagnostico: { status: "Diagnóstico", cor: cores.diagnostico, tracejado: false, fundo: "var(--g3)", statusColorido: true },
  aguardando: { status: "Aguardando", cor: cores.aguardando, tracejado: false, fundo: "var(--g3)", statusColorido: true },
  servico: { status: "Em serviço", cor: cores.servico, tracejado: false, fundo: "var(--g3)", statusColorido: true },
  pronto: { status: "Pronto", cor: cores.pronto, tracejado: false, fundo: "var(--g3)", statusColorido: true },
  confirmar: { status: "Confirmar", cor: cores.aguardando, tracejado: true, fundo: "rgba(232, 147, 12, 0.12)", statusColorido: true },
  livre: { status: "", cor: "transparent", tracejado: true, fundo: "transparent", statusColorido: false },
};

/** "gol" e "patricia" mudam com o estado da demonstração; "livre" abre a nova entrada. */
export type TipoEvento = "comum" | "gol" | "patricia" | "livre";

export type Evento = {
  id: string;
  ini: string;
  fim: string;
  situacao: Situacao;
  titulo: string;
  pessoa?: PessoaId;
  servico?: string;
  tipo: TipoEvento;
};

export type ColunaAgenda = { mec: MecanicoId; resumo: string; eventos: Evento[] };

export const colunasAgenda: ColunaAgenda[] = [
  {
    mec: "rafael",
    resumo: "4 serviços · dia cheio",
    eventos: [
      { id: "kwid", ini: "08:00", fim: "08:55", situacao: "pronto", titulo: "Kwid 1.0 · alinhamento", pessoa: "juliana", tipo: "comum" },
      { id: "gol", ini: "09:00", fim: "12:00", situacao: "diagnostico", titulo: "Gol 1.0 · 2015", pessoa: "paulo", servico: "Barulho ao frear. Orçamento de R$ 404 pronto para enviar.", tipo: "gol" },
      { id: "renegade", ini: "13:30", fim: "15:00", situacao: "agendado", titulo: "Renegade 1.8 · 2019", pessoa: "gustavo", servico: "Revisão de 40 mil km", tipo: "comum" },
      { id: "onix", ini: "16:00", fim: "17:00", situacao: "agendado", titulo: "Onix Plus · troca de óleo", pessoa: "camila", tipo: "comum" },
    ],
  },
  {
    mec: "joel",
    resumo: "3 serviços · livre às 16h",
    eventos: [
      { id: "fox", ini: "08:00", fim: "11:00", situacao: "servico", titulo: "Fox 1.6 · 2014", pessoa: "marina", servico: "Óleo e filtros. Pronto às 11:00.", tipo: "comum" },
      { id: "uno", ini: "11:00", fim: "12:00", situacao: "recebido", titulo: "Uno Way · revisão", pessoa: "arlindo", tipo: "comum" },
      { id: "patricia", ini: "14:00", fim: "15:30", situacao: "confirmar", titulo: "Sandero 1.6 · 2016", pessoa: "patricia", servico: "Freios. Pedido pelo WhatsApp.", tipo: "patricia" },
      { id: "livre-joel", ini: "16:00", fim: "18:00", situacao: "livre", titulo: "Horário livre", servico: "Duas horas para encaixe", tipo: "livre" },
    ],
  },
  {
    mec: "tiago",
    resumo: "3 serviços · livre das 13h às 15h",
    eventos: [
      { id: "strada", ini: "07:30", fim: "09:00", situacao: "servico", titulo: "Strada 1.3 · embreagem", pessoa: "diego", servico: "Parado: falta o kit de embreagem.", tipo: "comum" },
      { id: "hb20", ini: "09:00", fim: "11:00", situacao: "diagnostico", titulo: "HB20 1.6 · 2018", pessoa: "fernanda", servico: "Luz da injeção acesa.", tipo: "comum" },
      { id: "livre-tiago", ini: "13:00", fim: "15:00", situacao: "livre", titulo: "Horário livre", servico: "Duas horas para encaixe", tipo: "livre" },
      { id: "s10", ini: "15:00", fim: "17:30", situacao: "agendado", titulo: "S10 2.8 · 2016", pessoa: "eduardo", servico: "Revisão e freios.", tipo: "comum" },
    ],
  },
];

export const horariosLivres: { mec: MecanicoId; ini: string; fim: string; quem: string }[] = [
  { mec: "tiago", ini: "13:00", fim: "15:00", quem: "Tiago · duas horas" },
  { mec: "joel", ini: "16:00", fim: "18:00", quem: "Joel · duas horas" },
];

export const proximosDias: { dia: string; nome: string; carga: number; texto: string; lotado?: boolean }[] = [
  { dia: "Ter 8", nome: "Terça, 8", carga: 75, texto: "9 serviços" },
  { dia: "Qua 9", nome: "Quarta, 9", carga: 50, texto: "6 serviços" },
  { dia: "Qui 10", nome: "Quinta, 10", carga: 100, texto: "lotado", lotado: true },
  { dia: "Sex 11", nome: "Sexta, 11", carga: 34, texto: "4 serviços" },
];

export const legenda: { nome: string; cor: string; tracejado: boolean; fundo: string }[] = [
  { nome: "Agendado", cor: "var(--mt)", tracejado: false, fundo: "var(--mt)" },
  { nome: "Diagnóstico", cor: cores.diagnostico, tracejado: false, fundo: cores.diagnostico },
  { nome: "Em serviço", cor: cores.servico, tracejado: false, fundo: cores.servico },
  { nome: "Pronto", cor: cores.pronto, tracejado: false, fundo: cores.pronto },
  { nome: "A confirmar", cor: cores.aguardando, tracejado: true, fundo: "rgba(232, 147, 12, 0.18)" },
  { nome: "Livre", cor: "var(--mt)", tracejado: true, fundo: "transparent" },
];

/** "09:40" → 9,666… */
export function emHoras(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h + m / 60;
}

/** Posição na grade (px a partir do topo do corpo), como na prévia. */
export function topoDa(hhmm: string): number {
  return (emHoras(hhmm) - PRIMEIRA_HORA) * PX_HORA + FOLGA_TOPO;
}

/** Caixa do evento: 3 px abaixo da linha da hora e 6 px de respiro no fim. */
export function caixaDoEvento(ini: string, fim: string): { topo: number; altura: number } {
  return {
    topo: Math.round(topoDa(ini) + 3),
    altura: Math.round((emHoras(fim) - emHoras(ini)) * PX_HORA - 6),
  };
}

export const horasDaGrade: string[] = Array.from(
  { length: ULTIMA_HORA - PRIMEIRA_HORA + 1 },
  (_, i) => String(PRIMEIRA_HORA + i).padStart(2, "0") + ":00",
);
