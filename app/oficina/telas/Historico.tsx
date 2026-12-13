"use client";

import { useId } from "react";
import { useOficina } from "../contexto";
import {
  DATA_LEMBRETE_ADIADOS,
  brl,
  cores,
  etapaDoGol,
  itensOrcamento,
  pessoas,
  totais,
  type EtapaGol,
  type ItemId,
  type MecanicoId,
} from "../model.ts";
import { Avatar, Estado, Placa } from "../componentes/Pecas";
import SetaLonga from "./SetaLonga";
import s from "../oficina.module.css";
import h from "./historico.module.css";
import {
  juntar,
  larguraKm,
  lembretesFixos,
  maiuscula,
  nomeCurto,
  quilometragem,
  visitaAtual,
  visitasAnteriores,
  type LembreteCarro,
} from "./historico-dados.ts";

const etapas: Record<EtapaGol, { nome: string; cor: string }> = {
  diagnostico: { nome: "Diagnóstico", cor: cores.diagnostico },
  aguardando: { nome: "Aguardando", cor: cores.aguardando },
  servico: { nome: "Em serviço", cor: cores.servico },
  pronto: { nome: "Pronto", cor: cores.pronto },
};

type LinhaVisita = {
  quando: string;
  titulo: string;
  itens: string;
  valor: number;
  mec: MecanicoId;
  mecTexto: string;
  os: string;
  atual: boolean;
};

const curtos = (ids: ItemId[]) => juntar(ids.map((id) => nomeCurto[id]));

export default function Historico() {
  const { estado, ir } = useOficina();
  const idLinha = useId();
  const idLembretes = useId();
  const idKm = useId();

  // ------------------------------------------------ visita atual (OS nº 1043), conforme o orçamento
  const etapa = etapaDoGol(estado);
  const orcamento = totais(estado.escolhas);
  const idsAgora = itensOrcamento.filter((i) => estado.escolhas[i.id] === "agora").map((i) => i.id);
  const idsDepois = itensOrcamento.filter((i) => estado.escolhas[i.id] === "depois").map((i) => i.id);
  const aprovacao = estado.aprovacao;

  let itensAtuais: string;
  let valorAtual: number;
  if (aprovacao) {
    const adiados = aprovacao.adiados;
    itensAtuais =
      maiuscula(curtos(aprovacao.itens)) +
      "." +
      (adiados.length
        ? ` ${maiuscula(curtos(adiados))} ${adiados.length === 1 ? "ficou" : "ficaram"} para ${estado.lembrarAdiados ? "janeiro" : "depois"}.`
        : "");
    valorAtual = aprovacao.total;
  } else if (etapa === "aguardando") {
    itensAtuais = `Orçamento enviado às ${estado.enviadoEm ?? ""}. Esperando a resposta do Paulo.`;
    valorAtual = orcamento.agora;
  } else {
    const partes = ["Barulho ao frear."];
    if (idsAgora.length) partes.push(`Orçamento pronto: ${curtos(idsAgora)}.`);
    if (idsDepois.length) partes.push(`${maiuscula(curtos(idsDepois))} ${idsDepois.length === 1 ? "pode" : "podem"} esperar.`);
    itensAtuais = partes.join(" ");
    valorAtual = orcamento.agora;
  }

  const visitas: LinhaVisita[] = [
    {
      ...visitaAtual,
      itens: itensAtuais,
      valor: valorAtual,
      mecTexto: (etapa === "pronto" ? "Feito pelo " : "Com o ") + pessoas[visitaAtual.mec].nome,
      atual: true,
    },
    ...visitasAnteriores.map((v) => ({ ...v, mecTexto: "Feito pelo " + pessoas[v.mec].nome, atual: false })),
  ];

  // ------------------------------------------------ números do carro
  const gastoTotal = visitas.reduce((soma, v) => soma + v.valor, 0);
  const kpis = [
    { rotulo: "Visitas", valor: String(visitas.length).padStart(2, "0"), nota: "Desde agosto de 2024" },
    { rotulo: "Gasto total", valor: brl(gastoTotal), nota: `Somando as ${visitas.length} ordens de serviço` },
    { rotulo: "Média por visita", valor: brl(Math.round(gastoTotal / visitas.length)), nota: "Uma visita a cada 3 meses, em média" },
    { rotulo: "Próxima revisão", valor: "100 mil km", nota: "Ou março de 2027, o que vier antes" },
  ];

  // ------------------------------------------------ lembretes: o que o Paulo deixou para depois entra no topo
  const adiados: LembreteCarro[] =
    aprovacao && estado.lembrarAdiados
      ? itensOrcamento
          .filter((i) => aprovacao.adiados.includes(i.id))
          .map((i) => ({
            nome: i.nome,
            quando: `${DATA_LEMBRETE_ADIADOS} de 2027`,
            origem: "Ficou para depois no orçamento 1043",
            cor: "var(--acc)",
          }))
      : [];
  const lembretes = [...adiados, ...lembretesFixos];

  const ultimaKm = quilometragem.length - 1;
  const estadoAtual = etapas[etapa];

  return (
    <div className={`${s.pad} ${s.miolo} ${h.historico}`}>
      <button type="button" className={`${s.lnk} ${s.lnkVolta} ${h.voltar}`} onClick={() => ir("veiculos")}>
        <SetaLonga volta />
        <span className={s.somenteLeitor}>Voltar para </span>
        Veículos
      </button>

      <div className={h.cabeca}>
        <div className={h.cabecaTexto}>
          <span className={`${s.rot} ${h.sobre}`}>Histórico do veículo</span>
          <span className={h.placa}>
            <Placa placa="QHT3B21" tamanho="xl" />
          </span>
          <h1 data-oficina-titulo tabIndex={-1} className={`${s.disp} ${h.titulo}`}>
            Gol 1.0 · 2015
          </h1>
          <span className={h.detalhe}>Prata · motor 1.0 flex · chassi final 4471 · 98.420 km</span>
        </div>

        <section aria-label="Dono do carro" className={`${s.vidro} ${h.dono}`}>
          <Avatar pessoa="paulo" tamanho={64} />
          <span className={h.donoTexto}>
            <span className={`${s.rot} ${h.donoRot}`}>Dono</span>
            <strong className={`${s.disp} ${h.donoNome}`}>{pessoas.paulo.nome}</strong>
            <span className={h.donoInfo}>(48) 9 9••• 2210 · desde ago/2024</span>
          </span>
          <button type="button" className={`${s.btn} ${s.btnLin} ${h.btnOs}`} onClick={() => ir("os")}>
            OS atual
          </button>
        </section>
      </div>

      <ul className={h.kpis}>
        {kpis.map((k) => (
          <li key={k.rotulo} className={`${s.vidro} ${h.kpi}`}>
            <span className={s.rot}>{k.rotulo}</span>
            <strong className={`${s.num} ${h.kpiValor}`}>{k.valor}</strong>
            <span className={h.kpiNota}>{k.nota}</span>
          </li>
        ))}
      </ul>

      <div className={h.corpo}>
        <section aria-labelledby={idLinha} className={h.linhaDoTempo}>
          <div className={s.secH}>
            <h2 id={idLinha} className={`${s.rot} ${h.secTitulo}`}>
              Tudo o que já foi feito
            </h2>
            <span className={s.fio} />
            <span className={`${s.rot} ${s.etq}`}>{visitas.length} visitas</span>
          </div>
          <ol className={h.visitas}>
            {visitas.map((v) => (
              <li key={v.os} className={h.visita}>
                <span className={`${h.marco} ${v.atual ? h.marcoAtual : ""}`} aria-hidden="true" />
                <article className={`${s.vidro} ${h.cartao} ${v.atual ? h.cartaoAtual : ""}`}>
                  <div className={h.cartaoTopo}>
                    <span className={s.rot}>{v.quando}</span>
                    {v.atual ? (
                      <Estado cor={estadoAtual.cor} className={h.chipAtual}>
                        {estadoAtual.nome}
                      </Estado>
                    ) : null}
                  </div>
                  <div className={h.cartaoTitulo}>
                    <h3 className={s.disp}>{v.titulo}</h3>
                    <strong className={s.disp}>{brl(v.valor)}</strong>
                  </div>
                  <p className={h.itens}>{v.itens}</p>
                  <div className={h.cartaoRodape}>
                    <Avatar pessoa={v.mec} tamanho={26} />
                    <span>{v.mecTexto}</span>
                    <span className={h.os}>{v.os}</span>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <aside className={h.lado}>
          <section aria-labelledby={idLembretes} className={`${s.vidro} ${h.painel} ${h.painelLembretes}`}>
            <h2 id={idLembretes} className={`${s.rot} ${h.painelTitulo}`}>
              Próximos lembretes
            </h2>
            <ul className={h.lista}>
              {lembretes.map((l) => (
                <li key={l.nome} className={h.lembrete}>
                  <span className={h.lembreteMarca} style={{ background: l.cor }} aria-hidden="true" />
                  <span className={h.lembreteTexto}>
                    <strong>{l.nome}</strong>
                    <span>{l.quando}</span>
                    <span>{l.origem}</span>
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className={`${s.lnk} ${h.verTodos}`} onClick={() => ir("lembretes")}>
              Ver todos os lembretes
              <SetaLonga />
            </button>
          </section>

          <section aria-labelledby={idKm} className={`${s.vidro} ${h.painel} ${h.painelKm}`}>
            <h2 id={idKm} className={`${s.rot} ${h.painelTitulo} ${h.painelTituloKm}`}>
              Quilometragem a cada visita
            </h2>
            <ul className={h.lista}>
              {quilometragem.map((q, i) => (
                <li key={q.quando} className={h.km}>
                  <span className={h.kmQuando}>{q.quando}</span>
                  <span className={h.kmBarra} aria-hidden="true">
                    <span style={{ width: larguraKm(q.km), background: i === ultimaKm ? "var(--acc)" : "var(--tx)" }} />
                  </span>
                  <span className={h.kmValor}>
                    {q.km.toLocaleString("pt-BR")}
                    <span className={s.somenteLeitor}> km</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className={h.kmNota}>Roda cerca de 1.500 km por mês. Nesse ritmo, chega aos 100 mil km em janeiro.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
