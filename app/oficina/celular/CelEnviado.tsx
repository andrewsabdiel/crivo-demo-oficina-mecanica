"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useOficina } from "../contexto";
import { brl, cores, etapaDoGol } from "../model.ts";
import { CabecalhoOS, CartaoGol } from "./PartesOS";
import OrcamentoCliente from "./OrcamentoCliente";
import s from "../oficina.module.css";
import c from "./celular.module.css";

/**
 * Orçamento enviado no celular (prancha CelEnviado): a OS escurecida ao fundo, a faixa do que
 * aconteceu com o envio e, por cima, a folha com o celular do Paulo, da faixa até o fim da tela.
 */
export default function CelEnviado() {
  const { estado, ir, marcarPronto } = useOficina();
  const etapa = etapaDoGol(estado);
  const aprovacao = estado.aprovacao;
  const faixa = useRef<HTMLDivElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const [topoFolha, setTopoFolha] = useState<number | null>(null);
  const [altura, setAltura] = useState(520);

  // A folha começa logo abaixo da faixa (deixando à mostra o começo da OS quando há espaço) e
  // o celular do Paulo ganha a altura que sobra dentro dela.
  useLayoutEffect(() => {
    const elFaixa = faixa.current;
    const elCorpo = corpo.current;
    if (!elFaixa || !elCorpo) return;
    const medir = () => {
      const fim = elFaixa.getBoundingClientRect().bottom + window.scrollY;
      setTopoFolha(Math.round(Math.max(fim + 12, Math.min(fim + 96, window.innerHeight * 0.32))));
      setAltura(Math.max(0, Math.floor(elCorpo.clientHeight)));
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(elFaixa);
    observador.observe(elCorpo);
    window.addEventListener("resize", medir);
    return () => {
      observador.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, []);

  // "Marcar como pronto" some depois do clique; o foco passa para o texto da faixa.
  const textoFaixa = useRef<HTMLSpanElement>(null);
  const focoPendente = useRef(false);
  useEffect(() => {
    if (!focoPendente.current) return;
    focoPendente.current = false;
    textoFaixa.current?.focus({ preventScroll: true });
  }, [etapa]);

  const enviadoEm = estado.enviadoEm ?? "09:41";
  const ok = aprovacao !== null;
  const texto =
    etapa === "pronto"
      ? `Gol pronto às ${estado.prontoEm}. O Paulo vê no celular que pode buscar.`
      : aprovacao
        ? `Paulo aprovou ${brl(aprovacao.total)} às ${aprovacao.hora}. O Gol foi para Em serviço.`
        : `Enviado ao Paulo às ${enviadoEm} · ele abriu às 09:43`;

  return (
    <div className={c.enviado}>
      <CabecalhoOS voltar={() => ir("os")} rotuloVoltar="Voltar à ordem de serviço" />

      <div ref={faixa} className={`${c.status} ${ok ? c.statusOk : c.statusEspera}`}>
        <i style={{ background: ok ? cores.pronto : cores.aguardando }} aria-hidden="true" />
        <span ref={textoFaixa} tabIndex={-1}>
          {texto}
        </span>
        {etapa === "servico" ? (
          <button
            type="button"
            className={`${s.btn} ${s.btnAcc} ${c.pronto}`}
            onClick={() => {
              focoPendente.current = true;
              marcarPronto();
            }}
          >
            Marcar como pronto
          </button>
        ) : null}
      </div>

      <div className={c.osCorpo}>
        <CartaoGol />
      </div>

      <span className={c.escurecer} aria-hidden="true" />

      <section
        aria-label="O que o Paulo vê no celular"
        className={`${s.vidro} ${c.folha}`}
        style={topoFolha === null ? undefined : ({ "--topo-folha": `${topoFolha}px` } as CSSProperties)}
      >
        <span className={c.alca} aria-hidden="true" />
        <div className={c.folhaTopo}>
          <span className={`${c.rotulo} ${c.forte}`}>No celular do Paulo</span>
          <span>{ok ? "acompanha por aqui" : "toque para aprovar"}</span>
        </div>
        <div ref={corpo} className={c.folhaCorpo}>
          <OrcamentoCliente altura={altura} />
        </div>
      </section>
    </div>
  );
}
