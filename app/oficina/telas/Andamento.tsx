"use client";

import { etapaDoGol, type EstadoDemo } from "../model.ts";
import s from "../oficina.module.css";
import o from "./os.module.css";

const ordem = ["recebido", "diagnostico", "aguardando", "servico", "pronto"] as const;
const nomes = ["Recebido", "Diagnóstico", "Aguardando aprovação", "Em serviço", "Pronto"];

/** As cinco etapas do Gol, com a hora de cada uma conforme o orçamento anda. */
export function etapasDoGol(estado: Pick<EstadoDemo, "enviadoEm" | "aprovacao" | "prontoEm">) {
  const atual = ordem.indexOf(etapaDoGol(estado));
  const horas = [
    "07:52",
    atual > 1 ? "08:05 – 09:10" : "desde 08:05",
    estado.enviadoEm
      ? atual > 2 && estado.aprovacao
        ? `${estado.enviadoEm} – ${estado.aprovacao.hora}`
        : `desde ${estado.enviadoEm}`
      : "",
    // O Rafael começa às 10:05, a mesma hora que o celular do Paulo mostra.
    estado.aprovacao ? (atual > 3 ? `10:05 – ${estado.prontoEm}` : "desde 10:05") : "",
    estado.prontoEm ?? "",
  ];
  return nomes.map((nome, i) => ({
    nome,
    hora: horas[i],
    situacao: i < atual ? ("feito" as const) : i === atual ? ("atual" as const) : ("depois" as const),
  }));
}

export default function Andamento({ estado }: { estado: Pick<EstadoDemo, "enviadoEm" | "aprovacao" | "prontoEm"> }) {
  const etapas = etapasDoGol(estado);
  return (
    <section aria-labelledby="andamento" className={`${s.vidro} ${o.andamento}`}>
      <h2 id="andamento" className={s.rot}>
        Andamento
      </h2>
      <ol className={o.etapas}>
        {etapas.map((e) => (
          <li key={e.nome} aria-current={e.situacao === "atual" ? "step" : undefined} data-situacao={e.situacao}>
            <span className={o.barra} />
            <span className={`${s.rot} ${o.etapaNome}`}>{e.nome}</span>
            <span className={o.etapaHora}>
              {e.hora || " "}
              {e.situacao === "feito" ? <span className={s.somenteLeitor}> (concluída)</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
