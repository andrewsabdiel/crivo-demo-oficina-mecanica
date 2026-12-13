"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useOficina } from "../contexto";
import { cores, linkWhatsApp, pessoas, type GrupoLembrete, type Lembrete, type PessoaId } from "../model.ts";
import Icone from "../componentes/Icone";
import { Avatar, Estado } from "../componentes/Pecas";
import s from "../oficina.module.css";
import l from "./lembretes.module.css";

// Hora fictícia da demonstração (a mesma do envio do orçamento).
const HORA_AVISO = "09:41";

const grupos: { id: GrupoLembrete; nome: string }[] = [
  { id: "hoje", nome: "Hoje" },
  { id: "semana", nome: "Esta semana" },
  { id: "depois", nome: "Programados" },
];

const femininas: ReadonlySet<PessoaId> = new Set<PessoaId>([
  "carla", "fernanda", "marina", "juliana", "sandra", "patricia", "camila", "bruna", "lucia",
]);

const regras = [
  { id: "pronto", nome: "Carro pronto", quando: "Na hora em que o carro muda para Pronto" },
  { id: "parado", nome: "Orçamento parado", quando: "Depois de 24 horas sem resposta" },
  { id: "adiados", nome: "Itens adiados", quando: "Na data combinada com o cliente" },
  { id: "revisao", nome: "Revisão e troca de óleo", quando: "Pela data e pelo km médio de cada carro" },
] as const;

type IdRegra = (typeof regras)[number]["id"];

function classes(...lista: (string | false | undefined)[]): string {
  return lista.filter(Boolean).join(" ");
}

function primeiroNome(id: PessoaId): string {
  return pessoas[id].nome.split(" ")[0];
}

/** Frases sobre o próximo lembrete pendente depois de hoje ("quinta, 10/12" → "na quinta, dia 10"). */
function textoProximo(prox: Lembrete | undefined): { curto: string; longo: string } {
  if (!prox) {
    return {
      curto: "Tudo avisado por hoje.",
      longo: "Quando surgir um lembrete novo, ele aparece aqui com a mensagem pronta.",
    };
  }
  if (prox.grupo === "semana") {
    const [dia, data = ""] = prox.quando.split(", ");
    const artigo = dia === "sábado" || dia === "domingo" ? "no" : "na";
    const numero = Number(data.split("/")[0]);
    return {
      curto: `Tudo avisado por hoje. Os próximos começam ${artigo} ${dia}.`,
      longo: `Os próximos lembretes começam ${artigo} ${dia}${numero ? `, dia ${numero}` : ""}. Eles aparecem aqui com a mensagem pronta.`,
    };
  }
  return {
    curto: `Tudo avisado por hoje. O próximo está programado para ${prox.quando}.`,
    longo: `O próximo lembrete está programado para ${prox.quando}. Ele aparece aqui com a mensagem pronta.`,
  };
}

/** Quem rola a tela: a moldura do celular, se ela tiver rolagem própria, ou a janela. */
function rolavel(el: HTMLElement): Element | Window {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if ((overflowY === "auto" || overflowY === "scroll") && p.scrollHeight > p.clientHeight) return p;
  }
  return window;
}

function semMovimento(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Lembretes() {
  const { estado, lembretes, pendentesHoje, celular, abrirLembrete, avisarLembrete, desfazerLembrete, avisar } = useOficina();
  const avisados = estado.avisados;
  const sel = lembretes.find((x) => x.id === estado.lembreteAberto) ?? lembretes[0];
  const selFeito = avisados.includes(sel.id);
  const hojeEmDia = pendentesHoje === 0;
  const prox = lembretes.find((x) => x.grupo !== "hoje" && !avisados.includes(x.id));
  const proximo = textoProximo(prox);
  const resumo = pendentesHoje
    ? "A mensagem já vem pronta: você confere, abre o WhatsApp e envia."
    : proximo.curto;

  const idPainel = useId();
  const idGrupo = useId();
  const raiz = useRef<HTMLDivElement>(null);
  const refMarcar = useRef<HTMLButtonElement>(null);
  const refDesfazer = useRef<HTMLButtonElement>(null);
  const focarDepois = useRef<"marcar" | "desfazer" | null>(null);
  const ancora = useRef<{ id: string; topo: number } | null>(null);
  const [ligadas, setLigadas] = useState<Record<IdRegra, boolean>>({ pronto: true, parado: true, adiados: true, revisao: true });

  // No celular o painel muda de lugar (vai para baixo da pessoa escolhida). O cartão tocado
  // fica onde estava na tela, mesmo que o painel aberto acima dele tenha saído.
  useLayoutEffect(() => {
    const a = ancora.current;
    if (!a) return;
    ancora.current = null;
    const cartao = raiz.current?.querySelector<HTMLElement>(`[data-lembrete="${a.id}"]`);
    if (!cartao) return;
    const desvio = cartao.getBoundingClientRect().top - a.topo;
    if (Math.abs(desvio) > 1) rolavel(cartao).scrollBy({ top: desvio, behavior: "instant" });
  });

  // Marcar troca os botões pelo "Avisado" (e vice-versa): o foco vai para o botão que aparece.
  useEffect(() => {
    const alvo = focarDepois.current;
    if (!alvo) return;
    focarDepois.current = null;
    (alvo === "desfazer" ? refDesfazer : refMarcar).current?.focus();
  });

  function escolher(id: string, cartao: HTMLElement) {
    if (id === sel.id) return;
    if (celular) ancora.current = { id, topo: cartao.getBoundingClientRect().top };
    abrirLembrete(id);
  }

  function marcar() {
    const x = sel;
    focarDepois.current = "desfazer";
    avisarLembrete(x.id);
    avisar({
      titulo: `${primeiroNome(x.id)} ${femininas.has(x.id) ? "marcada como avisada" : "marcado como avisado"}`,
      texto: x.grupo === "hoje" ? "Não conta mais nos pendentes de hoje" : "Não conta mais nos pendentes",
      icone: "check",
      desfazer: () => desfazerLembrete(x.id),
    });
  }

  function desfazer() {
    focarDepois.current = "marcar";
    desfazerLembrete(sel.id);
  }

  function verProximos() {
    if (!prox) return;
    const titulo = document.getElementById(`${idGrupo}-${prox.grupo}`);
    titulo?.scrollIntoView({ block: "start", behavior: semMovimento() ? "instant" : "smooth" });
    titulo?.focus({ preventScroll: true });
  }

  const painel = (
    <Painel
      x={sel}
      feito={selFeito}
      id={idPainel}
      celular={celular}
      refMarcar={refMarcar}
      refDesfazer={refDesfazer}
      marcar={marcar}
      desfazer={desfazer}
    />
  );

  return (
    <div ref={raiz} className={l.tela}>
      <div className={classes(s.pad, s.miolo, l.hero)}>
        <h1 data-oficina-titulo tabIndex={-1} className={classes(s.disp, l.h1)}>
          Lembretes
        </h1>
        <p className={l.resumo}>{resumo}</p>
      </div>

      <div className={classes(s.pad, s.miolo, l.corpo)}>
        <div className={l.lista}>
          {grupos.map((g) => {
            const itens = lembretes.filter((x) => x.grupo === g.id);
            const pendentes = itens.filter((x) => !avisados.includes(x.id)).length;
            const idTitulo = `${idGrupo}-${g.id}`;
            const emDia = g.id === "hoje" && hojeEmDia;
            return (
              <section key={g.id} aria-labelledby={idTitulo} className={l.grupo}>
                <div className={s.secH}>
                  <h2 id={idTitulo} tabIndex={-1} className={classes(s.rot, l.grupoTitulo)}>
                    {g.nome}
                    <span className={s.somenteLeitor}>, {pendentes === 1 ? "1 pendente" : `${pendentes} pendentes`}</span>
                  </h2>
                  <span className={s.fio} />
                  <span className={classes(s.num, s.etq, l.qtd)} aria-hidden="true">
                    {String(pendentes).padStart(2, "0")}
                  </span>
                </div>

                {emDia ? (
                  <>
                    <div className={classes(s.vidro, l.vazio)}>
                      <span className={l.vazioIcone} aria-hidden="true">
                        <Icone nome="check" tamanho={20} />
                      </span>
                      <p className={classes(s.disp, l.vazioTitulo)}>Nada para avisar hoje</p>
                      <p className={l.vazioTexto}>{proximo.longo}</p>
                      {prox ? (
                        <button type="button" className={classes(s.lnk, l.vazioLnk)} onClick={verProximos}>
                          Ver os próximos
                          <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false">
                            <path d="M0 5h16M12 1l4 4-4 4" />
                          </svg>
                        </button>
                      ) : null}
                    </div>
                    {celular && sel.grupo === "hoje" ? painel : null}
                  </>
                ) : itens.length === 0 ? (
                  <p className={l.semNada}>
                    Nada programado por enquanto. O que um cliente deixar para depois num orçamento aparece aqui, na data combinada.
                  </p>
                ) : (
                  <ul role="list" className={l.itens}>
                    {itens.map((x) => {
                      const escolhido = x.id === sel.id;
                      const feito = avisados.includes(x.id);
                      const nome = pessoas[x.id].nome;
                      const etiqueta = feito ? "Avisado" : x.tipo;
                      return (
                        <li key={x.id} className={l.item}>
                          <button
                            type="button"
                            data-lembrete={x.id}
                            aria-current={escolhido ? "true" : undefined}
                            aria-controls={idPainel}
                            aria-label={`${nome}, ${x.carro}. ${x.motivo} ${etiqueta}, ${x.quando}.`}
                            className={classes(s.vidro, s.clicavel, l.cartao, escolhido && l.escolhido, feito && l.feito)}
                            onClick={(e) => escolher(x.id, e.currentTarget)}
                          >
                            <Avatar pessoa={x.id} tamanho={52} className={l.foto} />
                            <span className={l.texto}>
                              <span className={l.nomeLinha}>
                                <strong className={l.nome}>{nome}</strong>
                                <span className={l.carro}>{x.carro}</span>
                              </span>
                              <span className={l.motivo}>{x.motivo}</span>
                            </span>
                            <span className={l.lado}>
                              <Estado cor={feito ? cores.pronto : x.cor}>{etiqueta}</Estado>
                              <span className={l.quando}>{x.quando}</span>
                            </span>
                          </button>
                          {celular && escolhido ? painel : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        <div className={l.coluna}>
          {celular ? null : painel}
          <Regras ligadas={ligadas} alternar={(id) => setLigadas((r) => ({ ...r, [id]: !r[id] }))} />
        </div>
      </div>
    </div>
  );
}

/** Mensagem pronta da pessoa escolhida. No computador fica à direita; no celular, abaixo dela. */
function Painel({
  x,
  feito,
  id,
  celular,
  refMarcar,
  refDesfazer,
  marcar,
  desfazer,
}: {
  x: Lembrete;
  feito: boolean;
  id: string;
  celular: boolean;
  refMarcar: RefObject<HTMLButtonElement | null>;
  refDesfazer: RefObject<HTMLButtonElement | null>;
  marcar: () => void;
  desfazer: () => void;
}) {
  const nome = pessoas[x.id].nome;
  const idTitulo = `${id}-titulo`;
  const idSituacao = `${id}-situacao`;
  const titulo = (
    <>
      Mensagem pronta<span className={s.somenteLeitor}> para {nome}</span>
    </>
  );
  return (
    <section id={id} aria-labelledby={idTitulo} className={l.painelBloco}>
      {celular ? null : (
        <h2 id={idTitulo} className={classes(s.rot, s.etq, l.etiqueta)}>
          {titulo}
        </h2>
      )}
      <div key={x.id} className={classes(s.vidro, l.painel)}>
        {celular ? (
          <div className={l.celTopo}>
            <h3 id={idTitulo} className={s.rot}>
              {titulo}
            </h3>
            <span className={l.fone}>{x.fone}</span>
          </div>
        ) : (
          <div className={l.pessoa}>
            <Avatar pessoa={x.id} tamanho={52} />
            <div className={l.pessoaTexto}>
              <h3 className={classes(s.disp, l.pessoaNome)}>{nome}</h3>
              <span className={l.fone}>{x.fone}</span>
            </div>
          </div>
        )}

        <div className={s.bolha}>
          <p className={l.msg}>{x.msg}</p>
          <span className={l.rodape}>{feito ? `enviada às ${HORA_AVISO}` : "prévia · ainda não enviada"}</span>
        </div>

        {feito ? (
          <div className={l.feitoCaixa}>
            <span className={l.feitoSelo} aria-hidden="true">
              <Icone nome="check" tamanho={16} traco={2.6} />
            </span>
            <span id={idSituacao} className={l.feitoTexto}>
              <strong>Avisado às {HORA_AVISO}</strong>
              <span>{x.grupo === "hoje" ? "Não conta mais nos pendentes de hoje." : "Não conta mais nos pendentes."}</span>
            </span>
            <button ref={refDesfazer} type="button" className={classes(s.lnk, l.desfazer)} aria-describedby={idSituacao} onClick={desfazer}>
              Desfazer
            </button>
          </div>
        ) : (
          <div className={l.acoes}>
            <a
              href={linkWhatsApp(x.msg)}
              target="_blank"
              rel="noopener noreferrer"
              className={classes(s.btn, s.btnAcc, l.whats)}
            >
              <Icone nome="enviar" tamanho={16} />
              Abrir no WhatsApp
              <span className={s.somenteLeitor}> (abre em outra aba)</span>
            </a>
            <button ref={refMarcar} type="button" className={classes(s.btn, s.btnLin, l.marcar)} onClick={marcar}>
              Marcar como avisado
            </button>
          </div>
        )}

        <p className={l.nota}>O WhatsApp abre com a mensagem pronta. Quem envia é a oficina; nada sai sozinho.</p>
      </div>
    </section>
  );
}

/** Regras dos lembretes automáticos. Na demonstração os interruptores só mudam a tela. */
function Regras({ ligadas, alternar }: { ligadas: Record<IdRegra, boolean>; alternar: (id: IdRegra) => void }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={classes(s.vidro, l.regras)}>
      <h2 id={id} className={classes(s.rot, l.regrasTitulo)}>
        Lembretes automáticos
      </h2>
      {regras.map((r) => (
        <button
          key={r.id}
          type="button"
          role="switch"
          aria-checked={ligadas[r.id]}
          aria-labelledby={`${id}-${r.id}`}
          aria-describedby={`${id}-${r.id}-quando`}
          className={l.regra}
          onClick={() => alternar(r.id)}
        >
          <span className={l.regraTexto}>
            <strong id={`${id}-${r.id}`}>{r.nome}</strong>
            <span id={`${id}-${r.id}-quando`}>{r.quando}</span>
          </span>
          <span className={l.trilho} aria-hidden="true" />
        </button>
      ))}
      <p className={l.regrasNota}>Na demonstração, os interruptores só mudam esta tela: nada é programado nem enviado.</p>
    </section>
  );
}
