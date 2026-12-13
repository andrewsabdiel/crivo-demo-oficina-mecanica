"use client";

import { useId, useRef, useState } from "react";
import { useOficina } from "../contexto";
import {
  brl,
  buscarVeiculos,
  contarPorFiltro,
  cores,
  etapaDoGol,
  filtrosVeiculo,
  pessoas,
  veiculos,
  type EstadoDemo,
  type FiltroVeiculo,
  type Veiculo,
} from "../model.ts";
import Icone from "../componentes/Icone";
import { Avatar, Placa } from "../componentes/Pecas";
import SetaLonga from "./SetaLonga";
import s from "../oficina.module.css";
import v from "./veiculos.module.css";

const PLACA_GOL = "QHT3B21";

/** O cartão do Gol acompanha o orçamento: diagnóstico → aguardando → em serviço → pronto. */
function golNaEtapa(carro: Veiculo, estado: EstadoDemo): Veiculo {
  switch (etapaDoGol(estado)) {
    case "aguardando":
      return { ...carro, status: "Aguardando", cor: cores.aguardando, proximo: `Orçamento enviado às ${estado.enviadoEm ?? ""}` };
    case "servico":
      return {
        ...carro,
        status: "Em serviço",
        cor: cores.servico,
        proximo: `Aprovado às ${estado.aprovacao?.hora ?? ""} · ${brl(estado.aprovacao?.total ?? 0)}`,
      };
    case "pronto":
      return { ...carro, status: "Pronto", cor: cores.pronto, proximo: `Pronto às ${estado.prontoEm ?? ""}` };
    default:
      return carro;
  }
}

export default function Veiculos() {
  const { estado, ir, abrirDialogo } = useOficina();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroVeiculo>("todos");
  const campo = useRef<HTMLInputElement>(null);
  const idLista = useId();

  const termo = busca.trim();
  const lista = buscarVeiculos(veiculos, busca, filtro).map((c) => (c.placa === PLACA_GOL ? golNaEtapa(c, estado) : c));
  const nomeFiltro = filtrosVeiculo.find((f) => f.id === filtro)?.nome ?? "";
  const tituloLista = (filtro === "todos" ? "Todos os carros" : nomeFiltro) + (termo ? " · busca: " + termo : "");
  const contagem = lista.length + (lista.length === 1 ? " carro" : " carros");

  function limpar() {
    setBusca("");
    setFiltro("todos");
    campo.current?.focus();
  }

  const cadastrar = () => abrirDialogo({ tipo: "nova-entrada" });

  return (
    <div className={v.veiculos}>
      <section className={`${s.pad} ${s.miolo} ${v.cabeca}`}>
        <span className={`${s.rot} ${v.sobre}`}>Cadastro da oficina</span>
        <h1 data-oficina-titulo tabIndex={-1} className={`${s.disp} ${v.titulo}`}>
          Veículos
        </h1>
        <p className={v.intro}>
          Cada carro com o histórico completo.
        </p>

        <div className={v.busca}>
          <label className={`${s.vidro} ${v.campo}`}>
            <Icone nome="busca" tamanho={18} className={v.lupa} />
            <input
              ref={campo}
              type="search"
              aria-label="Buscar veículo"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Placa, modelo ou nome do cliente"
              autoComplete="off"
              spellCheck={false}
            />
            <span className={`${s.rot} ${v.contagem}`} role="status">
              {contagem}
            </span>
          </label>
          <button type="button" className={`${s.btn} ${s.btnLin} ${v.cadastrar}`} onClick={cadastrar}>
            <Icone nome="mais" />
            Cadastrar veículo
          </button>
        </div>

        <div role="group" aria-label="Filtrar por situação" className={v.filtros}>
          {filtrosVeiculo.map((f) => (
            <button
              key={f.id}
              type="button"
              className={s.chip}
              aria-pressed={filtro === f.id}
              onClick={() => setFiltro(f.id)}
            >
              {f.nome} <span>{contarPorFiltro(veiculos, f.id)}</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby={idLista} className={`${s.pad} ${s.miolo} ${v.secao}`}>
        <div className={s.secH}>
          <h2 id={idLista} className={`${s.rot} ${v.secTitulo}`}>
            {tituloLista}
          </h2>
          <span className={s.fio} />
          <span className={`${s.rot} ${s.etq}`}>Na ordem do dia</span>
        </div>

        {lista.length > 0 ? (
          <ul className={v.grade}>
            {lista.map((c) => {
              const gol = c.placa === PLACA_GOL;
              return (
                <li key={c.placa} className={v.itemGrade}>
                  <article className={`${s.vidro} ${v.cartao} ${gol ? `${s.clicavel} ${v.marcado}` : ""}`}>
                    <div className={v.topo}>
                      <Placa placa={c.placa} tamanho="g" />
                      <span className={v.status}>
                        <i style={{ background: c.cor }} aria-hidden="true" />
                        {c.status}
                      </span>
                    </div>
                    <span className={v.modelo}>
                      <strong className={s.disp}>{c.modelo}</strong>
                      <span>{c.detalhe}</span>
                    </span>
                    <div className={v.dono}>
                      <Avatar pessoa={c.pessoa} tamanho={34} />
                      <span className={v.donoTexto}>
                        <span>{pessoas[c.pessoa].nome}</span>
                        <span>{c.visita}</span>
                      </span>
                    </div>
                    <div className={v.rodape}>
                      <span className={v.proximo}>{c.proximo}</span>
                      {gol ? (
                        <button type="button" className={`${s.lnk} ${v.abrir}`} onClick={() => ir("historico")}>
                          Histórico<span className={s.somenteLeitor}> do {c.modelo}, placa {c.placa}</span>
                          <SetaLonga largura={16} />
                        </button>
                      ) : null}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={`${s.vidro} ${v.vazio}`}>
            <span className={v.vazioIcone} aria-hidden="true">
              <Icone nome="busca" tamanho={20} />
            </span>
            <strong className={`${s.disp} ${v.vazioTitulo}`}>
              {termo ? `Nenhum carro com “${termo}”` : "Nenhum carro nesta lista"}
            </strong>
            <span className={v.vazioTexto}>
              Confira a placa ou cadastre o veículo agora. O histórico começa na primeira visita.
            </span>
            <div className={v.vazioAcoes}>
              <button type="button" className={`${s.btn} ${s.btnAcc}`} onClick={cadastrar}>
                Cadastrar veículo
              </button>
              <button type="button" className={`${s.btn} ${s.btnLin}`} onClick={limpar}>
                Limpar busca
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
