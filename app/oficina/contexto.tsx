"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import type {
  Aprovacao,
  EstadoDemo,
  ItemId,
  Lembrete,
  MecanicoId,
  PessoaId,
  Quando,
  Resultado,
  Tela,
} from "./model.ts";
import type { NomeIcone } from "./componentes/Icone";
import type { NomeSom } from "./som";

export type AcaoMotor = "partida" | "acelerar" | "sumir" | "desligar";


export type Dialogo =
  | { tipo: "nova-entrada"; mecanico?: MecanicoId; horario?: string }
  | { tipo: "confirmar-envio" }
  | { tipo: "reiniciar" }
  | null;

export type Aviso = {
  id: number;
  titulo: string;
  texto?: string;
  pessoa?: PessoaId;
  icone?: NomeIcone;
  /** Cor do selo quando não há foto (verde = deu certo, laranja = atenção). */
  cor?: string;
  desfazer?: () => void;
};

export type Oficina = {
  estado: EstadoDemo;
  /** Largura de celular (até 820 px). */
  celular: boolean;
  lembretes: Lembrete[];
  pendentesHoje: number;

  ir: (tela: Tela) => void;
  escolher: (item: ItemId, quando: Quando) => void;
  /** Abre o diálogo de confirmação; quem confirma é o próprio diálogo, com `enviar`. */
  pedirEnvio: () => void;
  enviar: (lembrarAdiados: boolean) => void;
  aprovarCliente: (marcados: ItemId[]) => Resultado<Aprovacao>;
  reverAprovacao: () => void;
  marcarPronto: () => void;
  abrirLembrete: (id: string) => void;
  avisarLembrete: (id: string) => void;
  desfazerLembrete: (id: string) => void;
  confirmarPatricia: () => void;
  /** Junta fotos e vídeos ao diagnóstico do Gol (o resto dos arquivos é recusado com aviso). */
  adicionarMidias: (arquivos: File[]) => void;
  removerMidia: (id: string) => void;
  desfazerPatricia: () => void;

  /** Sons gerados no navegador; `som` é a preferência (lembrada no aparelho). */
  som: boolean;
  alternarSom: () => void;
  tocar: (nome: NomeSom) => void;
  motor: (acao: AcaoMotor) => void;
  /** Desliga o sistema. Com um link, segue para ele quando a animação termina. */
  sair: (link?: HTMLAnchorElement) => void;

  dialogo: Dialogo;
  abrirDialogo: (d: NonNullable<Dialogo>) => void;
  fecharDialogo: () => void;
  avisar: (aviso: Omit<Aviso, "id">) => void;
  reiniciar: () => void;
};

export const OficinaContexto = createContext<Oficina | null>(null);

export function useOficina(): Oficina {
  const valor = useContext(OficinaContexto);
  if (!valor) throw new Error("useOficina precisa estar dentro de <OficinaDemo>.");
  return valor;
}

// ---------------------------------------------------------------- largura da tela

const CONSULTA_CELULAR = "(max-width: 820px)";

function assinarLargura(aviso: () => void) {
  const mq = window.matchMedia(CONSULTA_CELULAR);
  mq.addEventListener("change", aviso);
  return () => mq.removeEventListener("change", aviso);
}

export function useCelular(): boolean {
  return useSyncExternalStore(
    assinarLargura,
    () => window.matchMedia(CONSULTA_CELULAR).matches,
    () => false,
  );
}
