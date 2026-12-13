"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useOficina } from "../contexto";
import { brl, itensOrcamento, type Escolhas, type ItemId, type ItemOrcamento } from "../model.ts";
import { fundo } from "../fotos.ts";
import Icone from "../componentes/Icone";
import { Avatar, FotoDiag, Placa } from "../componentes/Pecas";
import Acompanhamento, { TopoCliente } from "./Acompanhamento";
import s from "../oficina.module.css";
import o from "./cliente.module.css";

/** No celular do cliente, os itens "agora" da OS chegam marcados; os "pode esperar", não. */
function marcadosDe(escolhas: Escolhas): ItemId[] {
  return itensOrcamento.filter((i) => escolhas[i.id] === "agora").map((i) => i.id);
}

/**
 * Celular do Paulo (prancha OrcamentoCliente): mini-app com rolagem própria, topo da oficina
 * fixo e barra de aprovação fixa embaixo. Depois de aprovado, mostra o acompanhamento.
 * Ocupa a largura de quem o contém e a altura `altura`; não depende de estar em tela de celular.
 */
export default function OrcamentoCliente({ altura = 780 }: { altura?: number }) {
  const { estado, aprovarCliente, reverAprovacao } = useOficina();
  const aprovacao = estado.aprovacao;
  const id = useId();
  const [marcados, setMarcados] = useState<ItemId[]>(() => (aprovacao ? aprovacao.itens : marcadosDe(estado.escolhas)));
  const [erro, setErro] = useState<string | null>(null);

  // Se a OS mudar "Agora / Pode esperar" com este celular aberto, as marcações recomeçam dela.
  const [escolhasBase, setEscolhasBase] = useState(estado.escolhas);
  if (escolhasBase !== estado.escolhas) {
    setEscolhasBase(estado.escolhas);
    setMarcados(marcadosDe(estado.escolhas));
  }

  // Ao aprovar ou voltar ao orçamento, o foco vai para o título do que aparece.
  const titulo = useRef<HTMLHeadingElement>(null);
  const focoPendente = useRef(false);
  const aprovado = aprovacao !== null;
  useEffect(() => {
    if (!focoPendente.current) return;
    focoPendente.current = false;
    titulo.current?.focus({ preventScroll: true });
  }, [aprovado]);

  const alternar = (item: ItemId) => {
    setErro(null);
    setMarcados((m) => (m.includes(item) ? m.filter((x) => x !== item) : [...m, item]));
  };

  const aprovar = () => {
    const r = aprovarCliente(marcados);
    if (!r.ok) {
      setErro(r.erro);
      return;
    }
    setErro(null);
    focoPendente.current = true;
  };

  const rever = () => {
    focoPendente.current = true;
    reverAprovacao();
  };

  const soma = itensOrcamento.filter((i) => marcados.includes(i.id)).reduce((t, i) => t + i.valor, 0);
  const grupos = [
    { chave: "agora", titulo: "Necessário agora", itens: itensOrcamento.filter((i) => estado.escolhas[i.id] === "agora") },
    { chave: "depois", titulo: "Pode esperar", itens: itensOrcamento.filter((i) => estado.escolhas[i.id] === "depois") },
  ].filter((g) => g.itens.length > 0);

  const linha = (item: ItemOrcamento) => (
    <label key={item.id} className={o.item}>
      <input type="checkbox" checked={marcados.includes(item.id)} onChange={() => alternar(item.id)} />
      <span className={o.itemTexto}>
        <span className={o.itemNome}>{item.nome}</span>
        <span className={o.itemPorque}>{item.porqueCliente}</span>
      </span>
      <strong className={o.itemValor}>{brl(item.valor)}</strong>
    </label>
  );

  return (
    <div className={o.cel} style={{ height: altura }}>
      <span
        aria-hidden="true"
        className={`${o.foto} ${o.fotoNoite} ${o.visivel}`}
        style={{ backgroundImage: `url(${fundo("noite", 1280)})` }}
      />

      <div
        key={aprovado ? "acompanhamento" : "orcamento"}
        className={o.rolagem}
        role="region"
        aria-label={aprovado ? "Celular do Paulo: acompanhamento do Gol" : "Celular do Paulo: orçamento do Gol"}
        tabIndex={0}
      >
        {aprovacao ? (
          <Acompanhamento aprovacao={aprovacao} tituloRef={titulo} rever={rever} />
        ) : (
          <>
            <TopoCliente sub="Orçamento nº 1043" />

            <div className={o.conteudo}>
              <section className={`${s.vidro} ${o.hero}`}>
                <span className={o.rotulo}>Diagnóstico pronto · 09:10</span>
                <h2 ref={titulo} className={o.titulo} tabIndex={-1}>
                  Orçamento do seu Gol
                </h2>
                <div className={o.carro}>
                  <Placa placa="QHT3B21" />
                  <span>Gol 1.0 · 2015 · 98.420 km</span>
                </div>
                <p className={o.recado}>
                  Oi, Paulo. O Rafael terminou o diagnóstico. Marque o que você quer fazer agora. O que ficar para depois, a gente te lembra.
                </p>
                <div className={o.pessoa}>
                  <Avatar pessoa="rafael" tamanho={40} />
                  <span className={o.pessoaTexto}>
                    <strong className={o.pessoaNome}>Rafael</strong>
                    <span className={o.pessoaSub}>Mecânico que examinou o seu Gol</span>
                  </span>
                </div>
              </section>

              <FotoDiag qual="pastilha" className={o.fotoPastilha} posicao="50% 45%" />

              {grupos.map((g, i) => (
                <section key={g.chave} aria-labelledby={id + g.chave} className={`${s.vidro} ${o.grupo}`}>
                  <h3 id={id + g.chave} className={`${o.rotulo} ${o.grupoTitulo}`}>
                    {g.titulo}
                  </h3>
                  {g.itens.map(linha)}
                  {i === grupos.length - 1 ? <p className={o.nota}>Valores válidos até 10 de dezembro. Exemplo com dados fictícios.</p> : null}
                </section>
              ))}
            </div>

            <div className={o.barra}>
              <div className={o.resumo}>
                <span>
                  {marcados.length} de {itensOrcamento.length} itens marcados
                </span>
                <strong>{brl(soma)}</strong>
              </div>
              <button type="button" className={`${s.btn} ${s.btnAcc} ${o.aprovar}`} disabled={marcados.length === 0} onClick={aprovar}>
                {marcados.length > 0 ? `Aprovar ${brl(soma)}` : "Marque pelo menos um item"}
              </button>
              {erro ? (
                <p role="alert" className={o.erro}>
                  <Icone nome="alerta" tamanho={14} />
                  {erro}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
