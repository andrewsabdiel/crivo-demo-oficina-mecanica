"use client";

import { cores, type EtapaGol } from "../model.ts";
import { Avatar, Placa } from "../componentes/Pecas";
import s from "../oficina.module.css";
import o from "./os.module.css";

export const statusDoGol: Record<EtapaGol, { nome: string; cor: string }> = {
  diagnostico: { nome: "Diagnóstico", cor: cores.diagnostico },
  aguardando: { nome: "Aguardando aprovação", cor: cores.aguardando },
  servico: { nome: "Em serviço", cor: cores.servico },
  pronto: { nome: "Pronto", cor: cores.pronto },
};

export function SetaVoltar() {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M18 5H2M6 1 2 5l4 4" />
    </svg>
  );
}

export function Seta() {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M0 5h16M12 1l4 4-4 4" />
    </svg>
  );
}

/** Número da OS, carro, dono, placa e situação: o mesmo topo na OS e no orçamento enviado. */
export default function CabecalhoOS({ etapa, sobre }: { etapa: EtapaGol; sobre: string }) {
  const status = statusDoGol[etapa];
  return (
    <div className={o.cabeca}>
      <span className={`${s.rot} ${o.sobre}`}>{sobre}</span>
      <h1 className={`${s.disp} ${o.h1}`} data-oficina-titulo tabIndex={-1}>
        Gol 1.0 · 2015
      </h1>
      <div className={o.dono}>
        <Avatar pessoa="paulo" tamanho={48} />
        <span className={o.donoTexto}>
          <strong>Paulo Henrique</strong>
          <span>(48) 9 9••• 2210 · cliente desde 2024</span>
        </span>
        <span className={o.divisor} aria-hidden="true" />
        <Placa placa="QHT3B21" />
        <span className={o.detalhe}>Prata · 98.420 km</span>
        <span className={`${s.rot} ${o.status}`}>
          <i style={{ background: status.cor }} />
          {status.nome}
        </span>
      </div>
    </div>
  );
}
