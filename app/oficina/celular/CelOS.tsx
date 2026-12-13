"use client";

import { useRef, type KeyboardEvent } from "react";
import { useOficina } from "../contexto";
import {
  DATA_LEMBRETE_ADIADOS,
  brl,
  cores,
  etapaDoGol,
  itensOrcamento,
  totais,
  type EtapaGol,
  type ItemOrcamento,
  type Quando,
} from "../model.ts";
import Icone from "../componentes/Icone";
import { Avatar, FotoDiag } from "../componentes/Pecas";
import { CabecalhoOS, CartaoGol } from "./PartesOS";
import s from "../oficina.module.css";
import c from "./celular.module.css";

const opcoes: { quando: Quando; nome: string }[] = [
  { quando: "agora", nome: "Agora" },
  { quando: "depois", nome: "Pode esperar" },
];

/** "Agora / Pode esperar" de um item: grupo de rádio com setas e um só ponto de parada do Tab. */
function SeletorQuando({ item }: { item: ItemOrcamento }) {
  const { estado, escolher } = useOficina();
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);
  const atual = estado.escolhas[item.id];

  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? 0 : -1;
    if (i < 0) return;
    e.preventDefault();
    escolher(item.id, opcoes[i].quando);
    botoes.current[i]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={`Quando fazer: ${item.nome}`} className={`${s.seg} ${s.segM} ${c.quando}`} onKeyDown={teclas}>
      {opcoes.map((o, i) => (
        <button
          key={o.quando}
          ref={(el) => {
            botoes.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={atual === o.quando}
          tabIndex={atual === o.quando ? 0 : -1}
          onClick={() => escolher(item.id, o.quando)}
        >
          {o.nome}
        </button>
      ))}
    </div>
  );
}

/** Situação de um item depois do envio (no lugar do seletor, que só vale antes de enviar). */
function SituacaoItem({ item }: { item: ItemOrcamento }) {
  const { estado } = useOficina();
  const aprovacao = estado.aprovacao;
  if (aprovacao) {
    return aprovacao.itens.includes(item.id) ? (
      <span className={c.itemEstado}>
        <Icone nome="check" tamanho={14} traco={2.6} />
        Aprovado
      </span>
    ) : (
      <span className={c.itemEstado}>
        <i style={{ background: "var(--mt)" }} aria-hidden="true" />
        Ficou para depois
      </span>
    );
  }
  const agora = estado.escolhas[item.id] === "agora";
  return (
    <span className={c.itemEstado}>
      <i style={{ background: agora ? "var(--acc)" : "var(--mt)" }} aria-hidden="true" />
      {agora ? "Agora" : "Pode esperar"}
    </span>
  );
}

const passos: Record<EtapaGol, { passo: number; nome: string }> = {
  diagnostico: { passo: 2, nome: "Diagnóstico" },
  aguardando: { passo: 3, nome: "Aguardando aprovação" },
  servico: { passo: 4, nome: "Em serviço" },
  pronto: { passo: 5, nome: "Pronto" },
};

/** Ordem de serviço do Gol no celular (prancha CelOS). */
export default function CelOS() {
  const { estado, ir, pedirEnvio } = useOficina();
  const etapa = etapaDoGol(estado);
  const { agora, depois } = totais(estado.escolhas);
  const aprovacao = estado.aprovacao;
  const enviado = estado.enviadoEm !== null;
  const { passo, nome } = passos[etapa];

  const hora =
    etapa === "pronto"
      ? "pronto às " + estado.prontoEm
      : etapa === "servico"
        ? "aprovado às " + aprovacao?.hora
        : etapa === "aguardando"
          ? "enviado às " + estado.enviadoEm
          : "desde 08:05";

  const corBarra = (i: number) =>
    i < passo - 1 ? cores.pronto : i === passo - 1 ? (etapa === "pronto" ? cores.pronto : "var(--acc)") : "var(--ln)";

  const resumo = aprovacao
    ? etapa === "pronto"
      ? "Pronto às " + estado.prontoEm + " · total aprovado"
      : "Aprovado às " + aprovacao.hora
    : enviado
      ? "Enviado às " + estado.enviadoEm + " · esperando o Paulo"
      : depois
        ? "Necessário agora · mais " + brl(depois) + " depois"
        : "Necessário agora";

  return (
    <div className={c.tela}>
      <CabecalhoOS voltar={() => ir("patio")} rotuloVoltar="Voltar ao pátio" />

      <div className={c.osCorpo}>
        <CartaoGol historico />

        <section aria-label="Andamento" className={`${s.vidro} ${c.andamento}`}>
          <div className={c.barras} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} style={{ background: corBarra(i) }} />
            ))}
          </div>
          <div className={c.andamentoTexto}>
            <span className={`${c.rotulo} ${c.forte}`}>{`${nome} · etapa ${passo} de 5`}</span>
            <span>{hora}</span>
          </div>
        </section>

        <section aria-labelledby="cel-diag" className={`${s.vidro} ${c.diag}`}>
          <h2 id="cel-diag" className={`${c.rotulo} ${c.diagTitulo}`}>
            <Avatar pessoa="rafael" tamanho={26} />
            Diagnóstico · Rafael, 09:10
          </h2>
          <p className={c.diagTexto}>
            Pastilhas dianteiras no limite, disco dentro da medida. Fluido de freio vencido. Pneu dianteiro gastando por dentro.
          </p>
          <div className={c.fotos}>
            <FotoDiag qual="pastilha" className={c.foto} />
            <FotoDiag qual="pneu" className={c.foto} />
          </div>
        </section>

        <section aria-labelledby="cel-orc" className={`${s.vidro} ${c.orc}`}>
          <div className={c.orcTopo}>
            <h2 id="cel-orc" className={c.orcTitulo}>
              Orçamento
            </h2>
            <span className={c.rotulo}>{enviado ? (aprovacao ? "Aprovado pelo Paulo" : "Enviado ao Paulo") : "Toque para mudar"}</span>
          </div>
          {itensOrcamento.map((item) => (
            <div key={item.id} className={c.item}>
              <div className={c.itemTopo}>
                <span className={c.itemNome}>{item.nome}</span>
                <strong className={c.itemValor}>{brl(item.valor)}</strong>
              </div>
              {enviado ? <SituacaoItem item={item} /> : <SeletorQuando item={item} />}
            </div>
          ))}
          {aprovacao && aprovacao.adiados.length > 0 && estado.lembrarAdiados ? (
            <p className={c.orcRodape}>O que ficou para depois virou lembrete para {DATA_LEMBRETE_ADIADOS}.</p>
          ) : null}
        </section>
      </div>

      <div className={`${s.vidro} ${c.barra}`}>
        <div className={c.barraResumo}>
          <span>{resumo}</span>
          <strong>{brl(aprovacao ? aprovacao.total : agora)}</strong>
        </div>
        {enviado ? (
          <button type="button" className={`${s.btn} ${s.btnAcc} ${c.barraBotao}`} onClick={() => ir("enviado")}>
            Ver no celular do Paulo
          </button>
        ) : (
          <button type="button" className={`${s.btn} ${s.btnAcc} ${c.barraBotao}`} onClick={pedirEnvio} disabled={agora === 0}>
            <Icone nome="enviar" tamanho={15} />
            Enviar {brl(agora)} pelo WhatsApp
          </button>
        )}
      </div>
    </div>
  );
}
