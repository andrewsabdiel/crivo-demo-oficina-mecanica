"use client";

import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useOficina } from "../contexto";
import { brl, etapaDoGol, mecanicos, pessoas, totais, type EtapaGol, type MecanicoId } from "../model.ts";
import Icone from "../componentes/Icone";
import { Avatar } from "../componentes/Pecas";
import s from "../oficina.module.css";
import a from "./agenda.module.css";
import {
  AGORA,
  ALMOCO,
  caixaDoEvento,
  colunasAgenda,
  horariosLivres,
  horasDaGrade,
  legenda,
  proximosDias,
  situacoes,
  topoDa,
  type Evento,
  type Situacao,
} from "./agenda-dados.ts";

const situacaoDoGol: Record<EtapaGol, Situacao> = {
  diagnostico: "diagnostico",
  aguardando: "aguardando",
  servico: "servico",
  pronto: "pronto",
};

type Foco = "evento" | "cartao" | "confirmar";

export default function Agenda() {
  const { estado, ir, avisar, abrirDialogo, abrirLembrete, confirmarPatricia, desfazerPatricia, celular } = useOficina();
  const [mecVisivel, setMecVisivel] = useState<MecanicoId>("rafael");
  const idLivres = useId();
  const idDias = useId();
  const idPedido = useId();

  const etapa = etapaDoGol(estado);
  const confirmada = estado.patriciaConfirmada;
  const avisada = estado.avisados.includes("patricia");

  // Confirmar ou desfazer troca o botão por outro elemento; o foco vai para o equivalente.
  const focoDepois = useRef<Foco | null>(null);
  const eventoPatricia = useRef<HTMLElement | null>(null);
  const tituloPedido = useRef<HTMLElement | null>(null);
  const botaoConfirmar = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const alvo = focoDepois.current;
    focoDepois.current = null;
    if (alvo === "evento") eventoPatricia.current?.focus({ preventScroll: true });
    if (alvo === "cartao") tituloPedido.current?.focus();
    if (alvo === "confirmar") botaoConfirmar.current?.focus();
  }, [confirmada]);

  function confirmar(origem: "evento" | "cartao") {
    focoDepois.current = origem;
    confirmarPatricia();
    avisar({
      titulo: "Horário da Patrícia confirmado",
      texto: "Hoje, 14:00, com o Joel. Falta avisar a cliente.",
      pessoa: "patricia",
      desfazer: desfazerPatricia,
    });
  }

  function desfazer() {
    focoDepois.current = "confirmar";
    desfazerPatricia();
  }

  function encaixar(mecanico: MecanicoId, inicio: string) {
    abrirDialogo({ tipo: "nova-entrada", mecanico, horario: "Hoje, " + inicio });
  }

  const servicoDoGol: Record<EtapaGol, string> = {
    diagnostico: `Barulho ao frear. Orçamento de ${brl(totais(estado.escolhas).agora)} pronto para enviar.`,
    aguardando: `Orçamento enviado às ${estado.enviadoEm ?? ""}. Esperando o Paulo.`,
    servico: `Troca das pastilhas. Aprovado às ${estado.aprovacao?.hora ?? ""}.`,
    pronto: `Pronto às ${estado.prontoEm ?? ""}. O Paulo já pode buscar.`,
  };

  function renderEvento(ev: Evento, mec: MecanicoId) {
    let situacao = ev.situacao;
    let servico = ev.servico;
    let acao: { texto: string; fazer: () => void } | null = null;

    if (ev.tipo === "gol") {
      situacao = situacaoDoGol[etapa];
      servico = servicoDoGol[etapa];
      acao = { texto: "Abrir a ordem de serviço do Gol", fazer: () => ir("os") };
    } else if (ev.tipo === "patricia") {
      if (confirmada) situacao = "agendado";
      else acao = { texto: "Confirmar o pedido da Patrícia", fazer: () => confirmar("evento") };
    } else if (ev.tipo === "livre") {
      acao = { texto: `Encaixar um carro com o ${pessoas[mec].nome}`, fazer: () => encaixar(mec, ev.ini) };
    }

    const sit = situacoes[situacao];
    const { topo, altura } = caixaDoEvento(ev.ini, ev.fim);
    const comCliente = ev.pessoa !== undefined && altura >= 80;
    const comServico = altura >= 100 && !!servico;
    const classe = [a.ev, sit.tracejado ? a.tracejado : "", acao ? s.clicavel : ""].filter(Boolean).join(" ");
    const estilo = { "--cor": sit.cor, background: sit.fundo } as CSSProperties;

    const conteudo = (
      <>
        <span className={`${s.rot} ${a.evTopo}`}>
          <span>
            {ev.ini} – {ev.fim}
          </span>
          {sit.status ? <span className={sit.statusColorido ? a.evStatus : undefined}>{sit.status}</span> : null}
        </span>
        <strong className={a.evTitulo}>{ev.titulo}</strong>
        {comCliente && ev.pessoa ? (
          <span className={a.evCliente}>
            <Avatar pessoa={ev.pessoa} tamanho={22} />
            {pessoas[ev.pessoa].nome}
          </span>
        ) : null}
        {comServico ? <span className={a.evServico}>{servico}</span> : null}
      </>
    );

    return (
      <li key={ev.id} className={a.item} style={{ top: topo, height: altura }}>
        {acao ? (
          <button type="button" className={classe} style={estilo} onClick={acao.fazer}>
            {conteudo}
            <span className={s.somenteLeitor}>. {acao.texto}</span>
          </button>
        ) : (
          <div
            className={classe}
            style={estilo}
            tabIndex={ev.tipo === "patricia" ? -1 : undefined}
            ref={
              ev.tipo === "patricia"
                ? (n) => {
                    eventoPatricia.current = n;
                  }
                : undefined
            }
          >
            {conteudo}
          </div>
        )}
      </li>
    );
  }

  function aoTeclarMecanico(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = mecanicos.length;
    let j: number;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + n) % n;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = n - 1;
    else return;
    e.preventDefault();
    setMecVisivel(mecanicos[j]);
    (e.currentTarget.parentElement?.children[j] as HTMLElement | undefined)?.focus();
  }

  const colunas = celular ? colunasAgenda.filter((c) => c.mec === mecVisivel) : colunasAgenda;
  const colunaVisivel = colunasAgenda.find((c) => c.mec === mecVisivel);
  const topoAgora = Math.floor(topoDa(AGORA));

  return (
    <div className={a.agenda}>
      <section className={`${s.pad} ${s.miolo} ${a.cabeca}`}>
        <div className={a.cabecaTexto}>
          <span className={`${s.rot} ${a.sobre}`}>Segunda-feira, 7 de dezembro · semana 50</span>
          <h1 data-oficina-titulo tabIndex={-1} className={`${s.disp} ${a.titulo}`}>
            Agenda
          </h1>
          <p className={a.intro}>
            10 serviços marcados. Os pedidos que chegam pelo WhatsApp esperam a sua confirmação.
          </p>
        </div>
        <div className={a.acoes} data-revela>
          <button type="button" className={`${s.btn} ${s.btnAcc}`} onClick={() => abrirDialogo({ tipo: "nova-entrada" })}>
            <Icone nome="mais" />
            Novo horário
          </button>
        </div>
      </section>

      <div className={`${s.pad} ${s.miolo} ${a.corpo}`}>
        <section aria-label="Linha do dia por mecânico" className={`${s.vidro} ${a.grade} ${celular ? a.gradeCel : ""}`}>
          {celular ? (
            <div className={a.escolha}>
              <div role="radiogroup" aria-label="Mecânico" className={a.seletor}>
                {mecanicos.map((m, i) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={mecVisivel === m}
                    tabIndex={mecVisivel === m ? 0 : -1}
                    onClick={() => setMecVisivel(m)}
                    onKeyDown={(e) => aoTeclarMecanico(e, i)}
                  >
                    <Avatar pessoa={m} tamanho={30} />
                    <span>{pessoas[m].nome}</span>
                  </button>
                ))}
              </div>
              <p className={a.escolhaResumo} aria-live="polite">
                {colunaVisivel ? `${pessoas[colunaVisivel.mec].nome} · ${colunaVisivel.resumo}` : null}
              </p>
            </div>
          ) : (
            <div className={a.mecs}>
              <span />
              {colunasAgenda.map((c) => (
                <div key={c.mec} className={a.mec}>
                  <Avatar pessoa={c.mec} tamanho={46} />
                  <span className={a.mecTexto}>
                    <strong className={`${s.disp} ${a.mecNome}`}>{pessoas[c.mec].nome}</strong>
                    <span className={a.mecResumo}>{c.resumo}</span>
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className={a.linhas}>
            <div className={a.fundo} aria-hidden="true">
              {horasDaGrade.map((h) => (
                <Fragment key={h}>
                  <span className={a.hora} style={{ top: topoDa(h) }} />
                  <span className={`${s.rot} ${a.horaRot}`} style={{ top: topoDa(h) - 7 }}>
                    {h}
                  </span>
                </Fragment>
              ))}
              <span
                className={a.almoco}
                style={{ top: topoDa(ALMOCO.ini), height: topoDa(ALMOCO.fim) - topoDa(ALMOCO.ini) }}
              >
                <span className={`${s.rot} ${s.etq} ${a.almocoRot}`}>Almoço</span>
              </span>
            </div>
            <span aria-hidden="true" />
            {colunas.map((c) => (
              <ul key={c.mec} className={a.coluna} aria-label={`Serviços do ${pessoas[c.mec].nome}`}>
                {c.eventos.map((ev) => renderEvento(ev, c.mec))}
              </ul>
            ))}
            <span className={a.agora} style={{ top: topoAgora }} aria-hidden="true" />
            <span className={`${s.rot} ${a.agoraRot}`} style={{ top: topoAgora - 9 }}>
              <span className={s.somenteLeitor}>Agora: </span>
              {AGORA}
            </span>
          </div>
        </section>

        <aside className={a.lado}>
          <section
            aria-labelledby={idPedido}
            className={`${s.vidro} ${a.pedido} ${confirmada ? a.pedidoOk : ""}`}
          >
            <h2
              id={idPedido}
              className={`${s.rot} ${a.pedidoRot}`}
              tabIndex={-1}
              ref={(n) => {
                tituloPedido.current = n;
              }}
            >
              <span className={a.pedidoMarca} aria-hidden="true" />
              {confirmada ? "Horário confirmado" : "Pedido pelo WhatsApp"}
            </h2>
            <div className={a.pessoa}>
              <Avatar pessoa="patricia" tamanho={48} />
              <span className={a.pessoaTexto}>
                <strong>Patrícia Hoffmann</strong>
                <span>Sandero 1.6 · freios</span>
              </span>
            </div>
            <p className={a.pedidoTexto}>
              {confirmada
                ? `Hoje, das 14:00 às 15:30, com o Joel. ${avisada ? "A Patrícia já foi avisada." : "Falta avisar a Patrícia."}`
                : "Pediu hoje às 14:00. O Joel está livre das 14:00 às 15:30."}
            </p>
            <div className={a.pedidoAcoes}>
              {confirmada ? (
                <>
                  {avisada ? null : (
                    <button
                      key="avisar"
                      type="button"
                      className={`${s.btn} ${s.btnAcc} ${a.btnPedido}`}
                      onClick={() => abrirLembrete("patricia")}
                    >
                      Avisar<span className={s.somenteLeitor}> a Patrícia</span>
                    </button>
                  )}
                  <button
                    key="desfazer"
                    type="button"
                    className={`${s.btn} ${s.btnLin} ${a.btnPedido} ${a.btnFraco}`}
                    onClick={desfazer}
                  >
                    Desfazer<span className={s.somenteLeitor}> a confirmação</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    key="confirmar"
                    ref={botaoConfirmar}
                    type="button"
                    className={`${s.btn} ${s.btnAcc} ${a.btnPedido}`}
                    onClick={() => confirmar("cartao")}
                  >
                    Confirmar
                  </button>
                  <button
                    key="outro"
                    type="button"
                    className={`${s.btn} ${s.btnLin} ${a.btnPedido} ${a.btnFraco}`}
                    onClick={() => abrirDialogo({ tipo: "nova-entrada", mecanico: "joel" })}
                  >
                    Outro horário
                  </button>
                </>
              )}
            </div>
          </section>

          <section aria-labelledby={idLivres} className={`${s.vidro} ${a.painel} ${a.painelLivres}`}>
            <h2 id={idLivres} className={`${s.rot} ${a.painelTitulo}`}>
              Horários livres hoje
            </h2>
            <ul className={a.lista}>
              {horariosLivres.map((l) => (
                <li key={l.mec + l.ini} className={a.livre}>
                  <Avatar pessoa={l.mec} tamanho={30} />
                  <span className={a.livreTexto}>
                    <strong>
                      {l.ini} às {l.fim}
                    </strong>
                    <span>{l.quem}</span>
                  </span>
                  <button type="button" className={`${s.lnk} ${a.encaixar}`} onClick={() => encaixar(l.mec, l.ini)}>
                    Encaixar
                    <span className={s.somenteLeitor}>
                      {" "}
                      com o {pessoas[l.mec].nome}, das {l.ini} às {l.fim}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={idDias} className={`${s.vidro} ${a.painel} ${a.painelDias}`}>
            <h2 id={idDias} className={`${s.rot} ${a.painelTitulo}`}>
              Próximos dias
            </h2>
            <ul className={a.lista}>
              {proximosDias.map((d) => (
                <li key={d.dia} className={a.dia}>
                  <strong className={`${s.disp} ${a.diaNome}`}>
                    <span aria-hidden="true">{d.dia}</span>
                    <span className={s.somenteLeitor}>{d.nome}:</span>
                  </strong>
                  <span className={a.carga} aria-hidden="true">
                    <span style={{ width: `${d.carga}%`, background: d.lotado ? "var(--acc)" : "var(--tx)" }} />
                  </span>
                  <span className={a.diaTexto}>{d.texto}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Legenda das cores" className={`${s.vidro} ${a.legenda}`}>
            <ul>
              {legenda.map((g) => (
                <li key={g.nome}>
                  <span
                    className={a.amostra}
                    aria-hidden="true"
                    style={{ background: g.fundo, borderColor: g.cor, borderStyle: g.tracejado ? "dashed" : "solid" }}
                  />
                  {g.nome}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
