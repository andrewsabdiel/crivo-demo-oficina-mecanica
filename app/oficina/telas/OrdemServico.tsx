"use client";

import { useOficina } from "../contexto";
import { brl, etapaDoGol, itensOrcamento, mensagemOrcamento, totais } from "../model.ts";
import Icone from "../componentes/Icone";
import { Avatar, FotoDiag } from "../componentes/Pecas";
import Andamento from "./Andamento";
import CabecalhoOS, { Seta, SetaVoltar } from "./CabecalhoOS";
import s from "../oficina.module.css";
import o from "./os.module.css";

export default function OrdemServico() {
  const { estado, ir, escolher, pedirEnvio, avisar } = useOficina();
  const { agora, depois, tudo } = totais(estado.escolhas);
  const etapa = etapaDoGol(estado);
  const aprovado = Boolean(estado.aprovacao);

  return (
    <div className={`${s.pad} ${o.pagina}`}>
      <div className={o.principal}>
        <button type="button" className={`${s.lnk} ${s.lnkVolta} ${o.voltar}`} onClick={() => ir("patio")}>
          <SetaVoltar />
          Pátio
        </button>

        <CabecalhoOS etapa={etapa} sobre="Ordem de serviço nº 1043 · entrada 07:52 · box 2" />

        <Andamento estado={estado} />

        <div className={o.dupla}>
          <section className={`${s.vidro} ${o.bloco}`} aria-labelledby="relato">
            <h2 id="relato" className={`${s.rot} ${o.blocoTitulo}`}>
              <Avatar pessoa="paulo" tamanho={28} />O que o cliente relatou
            </h2>
            <p className={o.blocoTexto}>Barulho ao frear e pedal mais baixo que o normal. Começou há umas duas semanas.</p>
            <span className={o.blocoRodape}>Contou no balcão às 07:52 · atendido pelo Márcio</span>
          </section>
          <section className={`${s.vidro} ${o.bloco}`} aria-labelledby="diagnostico">
            <h2 id="diagnostico" className={`${s.rot} ${o.blocoTitulo}`}>
              <Avatar pessoa="rafael" tamanho={28} />
              Diagnóstico · Rafael, 09:10
            </h2>
            <p className={o.blocoTexto}>
              Pastilhas dianteiras no limite, disco dentro da medida. Fluido de freio vencido. Pneu dianteiro gastando por dentro.
            </p>
            <div className={o.fotos}>
              <FotoDiag qual="pastilha" />
              <FotoDiag qual="pneu" />
            </div>
          </section>
        </div>

        <section aria-labelledby="orc" className={`${s.vidro} ${o.orcamento}`}>
          <div className={o.orcTopo}>
            <h2 id="orc" className={`${s.disp} ${o.orcTitulo}`}>
              Orçamento
            </h2>
            <span className={s.rot} style={{ fontSize: 10 }}>
              {aprovado ? `Aprovado · ${estado.aprovacao?.hora}` : estado.enviadoEm ? `Enviado · ${estado.enviadoEm}` : "Rascunho · salvo 09:32"}
            </span>
          </div>
          <p className={o.orcAjuda}>
            {aprovado
              ? "O Paulo já aprovou. Para mudar os itens, reveja a aprovação no celular dele."
              : "Diga o que é para agora. O que pode esperar vira lembrete para o cliente."}
          </p>
          <div className={`${o.linha} ${o.linhaCabeca} ${s.rot}`} aria-hidden="true">
            <span>Peça ou serviço</span>
            <span>Tipo</span>
            <span className={o.direita}>Valor</span>
            <span className={o.direita}>Quando fazer</span>
          </div>
          {itensOrcamento.map((item) => {
            const quando = estado.escolhas[item.id];
            return (
              <div key={item.id} className={o.linha}>
                <span className={o.item}>
                  <span id={`item-${item.id}`}>{item.nome}</span>
                  <span>
                    <span className={o.tipoJunto}>{item.tipo} · </span>
                    {item.porque}
                  </span>
                </span>
                <span className={o.tipo}>{item.tipo}</span>
                <strong className={o.preco}>{brl(item.valor)}</strong>
                <div role="radiogroup" aria-labelledby={`item-${item.id}`} className={`${s.seg} ${s.segM} ${o.quando}`}>
                  <button type="button" role="radio" aria-checked={quando === "agora"} disabled={aprovado} onClick={() => escolher(item.id, "agora")}>
                    Agora
                  </button>
                  <button type="button" role="radio" aria-checked={quando === "depois"} disabled={aprovado} onClick={() => escolher(item.id, "depois")}>
                    Pode esperar
                  </button>
                </div>
              </div>
            );
          })}
          <div className={o.adicionar}>
            <button
              type="button"
              className={s.lnk}
              onClick={() =>
                avisar({
                  titulo: "O orçamento do Gol já vem montado",
                  texto: "No sistema de verdade, aqui entra a lista de peças e serviços da sua oficina.",
                  icone: "mais",
                  cor: "var(--acc)",
                })
              }
            >
              <Icone nome="mais" tamanho={14} traco={2.2} />
              Adicionar peça ou serviço
            </button>
          </div>
          <div className={o.totais} aria-live="polite">
            <span className={`${o.total} ${o.totalForte}`}>
              <span className={s.rot}>Necessário agora</span>
              <strong className={s.disp}>{brl(agora)}</strong>
            </span>
            <span className={`${o.total} ${o.totalFraco}`}>
              <span className={s.rot}>Pode esperar</span>
              <strong className={s.disp}>{brl(depois)}</strong>
            </span>
            <span className={o.total} style={{ textAlign: "right" }}>
              <span className={s.rot}>Total com tudo</span>
              <strong className={s.disp}>{brl(tudo)}</strong>
            </span>
          </div>
        </section>
      </div>

      <aside aria-label="Resumo do envio" className={o.lateral}>
        <span className={`${s.rot} ${s.etq} ${o.etiqueta}`}>Resumo do envio</span>

        <section className={`${s.vidro} ${o.cartao}`}>
          <div className={o.cliente}>
            <Avatar pessoa="paulo" tamanho={60} />
            <span className={o.clienteTexto}>
              <strong className={s.disp}>Paulo Henrique</strong>
              <span>(48) 9 9••• 2210</span>
              <span>6 visitas · cliente desde 2024</span>
            </span>
          </div>
          <button type="button" className={`${s.lnk} ${o.separado}`} onClick={() => ir("historico")}>
            Ver histórico do Gol
            <Seta />
          </button>
        </section>

        <section className={`${s.vidro} ${o.cartao}`} aria-labelledby="msg-whats" style={{ gap: 14 }}>
          <h2 id="msg-whats" className={s.rot}>
            Mensagem no WhatsApp
          </h2>
          <div className={s.bolha}>
            <p className={o.mensagem}>{mensagemOrcamento(estado.escolhas)}</p>
            <span className={o.mensagemRodape}>{estado.enviadoEm ? `enviada às ${estado.enviadoEm}` : "prévia · ainda não enviada"}</span>
          </div>
        </section>

        <section className={`${s.vidro} ${o.cartao}`} style={{ gap: 14 }}>
          <span className={s.rot}>{aprovado ? "Aprovado pelo Paulo" : "Necessário agora"}</span>
          <strong className={`${s.disp} ${o.valor}`}>{brl(aprovado && estado.aprovacao ? estado.aprovacao.total : agora)}</strong>
          {aprovado ? (
            <>
              <span className={o.aprovado}>
                <Icone nome="check" tamanho={16} traco={2.4} />
                Aprovado às {estado.aprovacao?.hora}. O Gol está em serviço.
              </span>
              <button type="button" className={`${s.btn} ${s.btnAcc} ${o.enviar}`} onClick={() => ir("enviado")}>
                Acompanhar o serviço
              </button>
            </>
          ) : (
            <>
              <span className={o.nota}>{depois ? `mais ${brl(depois)} que podem esperar e viram lembrete` : "Nada ficou para depois"}</span>
              <button type="button" className={`${s.btn} ${s.btnAcc} ${o.enviar}`} onClick={pedirEnvio} disabled={agora === 0}>
                <Icone nome="enviar" />
                {agora === 0 ? "Marque o que é para agora" : `${estado.enviadoEm ? "Enviar de novo" : "Enviar"} ${brl(agora)} pelo WhatsApp`}
              </button>
              {estado.enviadoEm ? (
                <button type="button" className={s.lnk} onClick={() => ir("enviado")}>
                  Ver no celular do Paulo
                  <Seta />
                </button>
              ) : null}
              <span className={o.notaPequena}>O WhatsApp abre com a mensagem pronta. Quem envia é a oficina.</span>
            </>
          )}
        </section>

        <section className={`${s.vidro} ${o.mecanico}`}>
          <Avatar pessoa="rafael" tamanho={44} />
          <span className={o.mecanicoTexto}>
            <strong>Rafael · box 2</strong>
            <span>Diagnóstico das 08:05 às 09:10</span>
          </span>
        </section>
      </aside>
    </div>
  );
}
