"use client";

import { useId, type ReactNode, type Ref } from "react";
import { useOficina } from "../contexto";
import {
  DATA_LEMBRETE_ADIADOS,
  brl,
  etapaDoGol,
  itensOrcamento,
  listaItens,
  nomesItens,
  type Aprovacao,
  type ItemId,
} from "../model.ts";
import Icone from "../componentes/Icone";
import Logo from "../componentes/Logo";
import { Avatar, Placa } from "../componentes/Pecas";
import s from "../oficina.module.css";
import o from "./cliente.module.css";

/** Topo fixo do app da oficina no celular do cliente. */
export function TopoCliente({ sub, children }: { sub: string; children?: ReactNode }) {
  return (
    <header className={o.topo}>
      <span className={o.marcaIcone}>
        <Logo tamanho={30} traco={3.6} />
      </span>
      <span className={o.marcaTexto}>
        <strong className={o.marcaNome}>Serra Alta</strong>
        <span className={o.marcaSub}>{sub}</span>
      </span>
      {children}
    </header>
  );
}

/** O que o Rafael está fazendo, pelo primeiro item aprovado. */
const fazendo: Record<ItemId, string> = {
  n1: "O Rafael está trocando as pastilhas.",
  n2: "O Rafael está trocando as pastilhas.",
  n3: "O Rafael está trocando o fluido de freio.",
  r1: "O Rafael está fazendo o alinhamento.",
  r2: "O Rafael está trocando as palhetas.",
};

type Situacao = "feito" | "atual" | "depois";

const leitura: Record<Situacao, string> = { feito: "concluído", atual: "agora", depois: "a seguir" };

/**
 * Celular do Paulo depois de aprovar (prancha Acompanhamento): "Em serviço" e, quando o
 * balcão marca o Gol como pronto, "Pronto". `tituloRef` recebe o foco logo depois da aprovação.
 */
export default function Acompanhamento({
  aprovacao,
  tituloRef,
  rever,
}: {
  aprovacao: Aprovacao;
  tituloRef: Ref<HTMLHeadingElement>;
  rever: () => void;
}) {
  const { estado } = useOficina();
  const id = useId();
  const pronto = etapaDoGol(estado) === "pronto";
  const prontoEm = estado.prontoEm ?? "";
  const itens = itensOrcamento.filter((i) => aprovacao.itens.includes(i.id));
  const freio = aprovacao.itens.some((id) => id.startsWith("n"));
  const verde = "var(--st-pronto)";

  const etapas: { nome: string; hora: string; situacao: Situacao }[] = [
    { nome: "Recebido", hora: "07:52", situacao: "feito" },
    { nome: "Diagnóstico", hora: "09:10", situacao: "feito" },
    { nome: "Orçamento aprovado", hora: aprovacao.hora, situacao: "feito" },
    { nome: "Em serviço", hora: pronto ? "10:05" : "desde 10:05", situacao: pronto ? "feito" : "atual" },
    { nome: "Pronto", hora: pronto ? prontoEm : "previsão 16:00", situacao: pronto ? "atual" : "depois" },
  ];

  const classeEtapa = (x: Situacao) =>
    x === "feito" ? o.feito : x === "atual" ? (pronto ? o.atualPronto : o.atual) : undefined;

  return (
    <>
      <TopoCliente sub="Ordem nº 1043">
        <span className={o.topoPlaca}>
          <Placa placa="QHT3B21" />
        </span>
      </TopoCliente>

      <div className={o.conteudo}>
        <section className={`${s.vidro} ${o.hero} ${pronto ? o.heroPronto : ""}`}>
          <span className={`${o.selo} ${pronto ? o.seloPronto : o.seloServico}`} aria-hidden="true">
            <Icone nome={pronto ? "check" : "chave"} tamanho={24} traco={pronto ? 2.4 : 2} />
          </span>
          <span className={o.rotulo}>Atualizado às {pronto ? prontoEm : "10:05"}</span>
          <h2 ref={tituloRef} className={o.titulo} tabIndex={-1}>
            {pronto ? "Seu Gol está pronto." : fazendo[aprovacao.itens[0]]}
          </h2>
          <p className={o.recado}>
            {pronto
              ? "Pode buscar hoje até as 18h. O pagamento é na retirada: Pix, cartão ou dinheiro."
              : "Previsão de entrega: hoje, às 16:00. Avisamos por aqui quando estiver pronto."}
          </p>
          <div className={o.pessoa}>
            <Avatar pessoa="rafael" tamanho={40} />
            <span className={o.pessoaTexto}>
              <strong className={o.pessoaNome}>{pronto ? "Rafael terminou o serviço" : "Rafael está com o seu Gol"}</strong>
              <span className={o.pessoaSub}>
                {pronto ? (freio ? "Testou os freios na rua às 15:30" : "Conferiu o serviço às 15:30") : "Box 2 · começou às 10:05"}
              </span>
            </span>
          </div>
        </section>

        <ol aria-label="Andamento do serviço" className={`${s.vidro} ${o.etapas}`}>
          {etapas.map((e) => (
            <li key={e.nome} className={classeEtapa(e.situacao)} aria-current={e.situacao === "atual" ? "step" : undefined}>
              <span className={o.marco} aria-hidden="true" />
              <span>
                {e.nome}
                <span className={s.somenteLeitor}>, {leitura[e.situacao]}</span>
              </span>
              <span className={o.etapaHora}>{e.hora}</span>
            </li>
          ))}
        </ol>

        <section aria-labelledby={id + "feito"} className={`${s.vidro} ${o.grupo}`}>
          <h3 id={id + "feito"} className={`${o.rotulo} ${o.grupoTitulo}`}>
            {pronto ? "O que foi feito" : "O que está sendo feito"}
          </h3>
          {itens.map((item) => (
            <div key={item.id} className={o.linhaItem}>
              <span className={o.check} style={{ background: pronto ? verde : "var(--acc)" }} aria-hidden="true">
                <Icone nome="check" tamanho={11} traco={3} />
              </span>
              <span>{item.nome}</span>
              <strong>{brl(item.valor)}</strong>
            </div>
          ))}
          <div className={o.total}>
            <span>{pronto ? "A pagar na retirada" : "Total aprovado"}</span>
            <strong>{brl(aprovacao.total)}</strong>
          </div>
        </section>

        {aprovacao.adiados.length > 0 && estado.lembrarAdiados ? (
          <p className={o.adiados}>
            Ficou para depois: {listaItens(nomesItens(aprovacao.adiados))}. A gente te lembra em {DATA_LEMBRETE_ADIADOS}.
          </p>
        ) : null}

        <section aria-labelledby={id + "oficina"} className={`${s.vidro} ${o.endereco}`}>
          <h3 id={id + "oficina"} className={o.rotulo}>
            Oficina Serra Alta
          </h3>
          <span>Rua das Araucárias, 1200 · Centro</span>
          <span>Segunda a sexta, 7h às 18h · sábado até o meio-dia</span>
        </section>

        <button type="button" className={`${s.btn} ${s.btnVid} ${o.rever}`} onClick={rever}>
          Ver o orçamento de novo
        </button>
      </div>
    </>
  );
}
