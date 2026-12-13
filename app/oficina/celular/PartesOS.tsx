"use client";

import { useOficina } from "../contexto";
import { cores, etapaDoGol, type EtapaGol } from "../model.ts";
import { Avatar, Placa } from "../componentes/Pecas";
import { BotaoVoltar, TopoCelular } from "./MolduraCelular";
import s from "../oficina.module.css";
import c from "./celular.module.css";

// Partes da ordem de serviço do Gol que as telas CelOS e CelEnviado repetem.

/** Nome curto e cor de cada etapa do Gol (topo da OS no celular). */
export const etapasGol: Record<EtapaGol, { nome: string; cor: string }> = {
  diagnostico: { nome: "Diagnóstico", cor: cores.diagnostico },
  aguardando: { nome: "Aguardando", cor: cores.aguardando },
  servico: { nome: "Em serviço", cor: cores.servico },
  pronto: { nome: "Pronto", cor: cores.pronto },
};

/** Topo da OS: voltar, "OS nº 1043" com a etapa atual, tema e foto do Márcio. */
export function CabecalhoOS({ voltar, rotuloVoltar }: { voltar: () => void; rotuloVoltar: string }) {
  const { estado } = useOficina();
  const etapa = etapasGol[etapaDoGol(estado)];
  return (
    <TopoCelular>
      <BotaoVoltar rotulo={rotuloVoltar} onClick={voltar} />
      <span className={c.osTitulo}>
        <strong className={c.osNumero}>OS nº 1043</strong>
        <span className={c.osEstado}>
          <i style={{ background: etapa.cor }} aria-hidden="true" />
          <span>{etapa.nome}</span>
        </span>
      </span>
    </TopoCelular>
  );
}

/** Cartão do Gol com o dono. Leva o h1 da tela. `historico` mostra o atalho para o histórico. */
export function CartaoGol({ historico = false }: { historico?: boolean }) {
  const { ir } = useOficina();
  return (
    <section className={`${s.vidro} ${c.gol}`} aria-labelledby="cel-gol">
      <span className={c.rotulo}>Entrada 07:52 · box 2</span>
      <div className={c.golLinha}>
        <h1 id="cel-gol" className={c.golTitulo} data-oficina-titulo tabIndex={-1}>
          Gol 1.0 · 2015
        </h1>
        <Placa placa="QHT3B21" />
      </div>
      <span className={c.golSub}>Prata · 98.420 km</span>
      <div className={c.golCliente}>
        <Avatar pessoa="paulo" tamanho={40} />
        <span className={c.pessoaTexto}>
          <strong className={c.pessoaNome}>Paulo Henrique</strong>
          <span className={c.pessoaSub}>(48) 9 9••• 2210 · 6 visitas</span>
        </span>
        {historico ? (
          <button type="button" className={c.acao} onClick={() => ir("historico")}>
            Histórico
          </button>
        ) : null}
      </div>
    </section>
  );
}
