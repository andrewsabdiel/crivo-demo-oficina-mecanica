"use client";

import { useOficina } from "../contexto";
import {
  brl,
  DATA_LEMBRETE_ADIADOS,
  etapaDoGol,
  itensOrcamento,
  listaItens,
  nomesItens,
  totais,
  type ItemOrcamento,
} from "../model.ts";
import Icone from "../componentes/Icone";
import { Avatar } from "../componentes/Pecas";
import OrcamentoCliente from "../celular/OrcamentoCliente";
import Andamento from "./Andamento";
import CabecalhoOS, { Seta, SetaVoltar } from "./CabecalhoOS";
import s from "../oficina.module.css";
import o from "./os.module.css";
import e from "./enviado.module.css";

const VERDE = "var(--st-pronto)";

export default function OrcamentoEnviado() {
  const { estado, ir, marcarPronto } = useOficina();
  const etapa = etapaDoGol(estado);
  const aprovacao = estado.aprovacao;
  const { agora, depois, tudo } = totais(estado.escolhas);

  const paraAgora = itensOrcamento.filter((i) => estado.escolhas[i.id] === "agora");
  const paraDepois = itensOrcamento.filter((i) => estado.escolhas[i.id] === "depois");
  const adiados = aprovacao ? nomesItens(aprovacao.adiados) : [];
  const textoAdiados = listaItens(adiados);

  function linha(item: ItemOrcamento, sugerido: "agora" | "depois") {
    const aprovou = aprovacao?.itens.includes(item.id);
    const situacao = aprovacao ? (aprovou ? "Aprovado" : "Para depois") : null;
    const fraco = aprovacao ? !aprovou : sugerido === "depois";
    return (
      <li key={item.id} className={`${e.linha} ${fraco ? e.depois : ""}`}>
        <span className={e.nome}>
          {aprovacao ? (
            <i className={e.marca} style={{ background: aprovou ? VERDE : "var(--ln)" }} aria-hidden="true" />
          ) : null}
          <span>
            {item.nome}
            {situacao ? <span className={s.somenteLeitor}> · {situacao}</span> : null}
          </span>
        </span>
        <span className={e.tipo}>{item.tipo}</span>
        <strong className={e.preco}>{brl(item.valor)}</strong>
      </li>
    );
  }

  return (
    <div className={`${s.pad} ${e.pagina}`}>
      <div className={e.principal}>
        <button type="button" className={`${s.lnk} ${s.lnkVolta} ${o.voltar}`} onClick={() => ir("os")}>
          <SetaVoltar />
          Ordem de serviço
        </button>

        <CabecalhoOS etapa={etapa} sobre="Ordem de serviço nº 1043 · entrada 07:52" />

        <Andamento estado={estado} />

        <div className={o.dupla}>
          <section className={`${s.vidro} ${o.bloco}`} aria-labelledby="enviado-relato">
            <h2 id="enviado-relato" className={`${s.rot} ${o.blocoTitulo}`}>
              <Avatar pessoa="paulo" tamanho={28} />O que o cliente relatou
            </h2>
            <p className={o.blocoTexto}>Barulho ao frear e pedal mais baixo que o normal.</p>
          </section>
          <section className={`${s.vidro} ${o.bloco}`} aria-labelledby="enviado-diagnostico">
            <h2 id="enviado-diagnostico" className={`${s.rot} ${o.blocoTitulo}`}>
              <Avatar pessoa="rafael" tamanho={28} />
              Diagnóstico · Rafael, 09:10
            </h2>
            <p className={o.blocoTexto}>
              Pastilhas dianteiras no limite, disco dentro da medida. Fluido de freio vencido. Pneu dianteiro gastando por dentro.
            </p>
          </section>
        </div>

        <section aria-labelledby="enviado-orc" className={`${s.vidro} ${e.orcamento}`}>
          <div className={e.orcTopo}>
            <h2 id="enviado-orc" className={`${s.disp} ${e.orcTitulo}`}>
              Orçamento nº 1043
            </h2>
            <span className={s.rot} style={{ fontSize: 10 }}>
              Válido até 10/12
            </span>
          </div>
          {aprovacao ? (
            <ul className={e.lista}>{itensOrcamento.map((i) => linha(i, estado.escolhas[i.id]))}</ul>
          ) : (
            <ul className={e.lista}>
              <li className={`${e.grupo} ${s.rot}`} style={{ borderTop: 0, paddingTop: 0 }}>
                Necessário agora · {brl(agora)}
              </li>
              {paraAgora.map((i) => linha(i, "agora"))}
              {paraDepois.length ? (
                <>
                  <li className={`${e.grupo} ${s.rot}`}>Pode esperar · {brl(depois)}</li>
                  {paraDepois.map((i) => linha(i, "depois"))}
                </>
              ) : null}
            </ul>
          )}
          <div className={e.rodape}>
            <strong className={s.disp}>{aprovacao ? "Aprovado pelo Paulo" : "Total com tudo"}</strong>
            <strong className={s.disp}>{brl(aprovacao ? aprovacao.total : tudo)}</strong>
          </div>
        </section>

        <div aria-live="polite">
          {etapa === "diagnostico" ? (
            <section className={`${s.vidro} ${e.aviso}`}>
              <span className={e.avisoIcone} style={{ background: "var(--acc)" }}>
                <Icone nome="enviar" tamanho={18} />
              </span>
              <span className={e.avisoTexto}>
                <strong>O orçamento ainda não foi enviado</strong>
                <p>Escolha na ordem de serviço o que é para agora e envie pelo WhatsApp. O celular ao lado mostra o que o Paulo vai receber.</p>
                <span className={e.avisoAcoes}>
                  <button type="button" className={`${s.btn} ${s.btnAcc}`} onClick={() => ir("os")}>
                    Voltar para a ordem de serviço
                  </button>
                </span>
              </span>
            </section>
          ) : null}

          {etapa === "aguardando" ? (
            <section className={`${s.vidro} ${e.aviso}`}>
              <Avatar pessoa="paulo" tamanho={40} />
              <span className={e.avisoTexto}>
                <strong>Enviado para o Paulo pelo WhatsApp às {estado.enviadoEm}</strong>
                <p>
                  Ele abriu às 09:43. Quando ele aprovar no celular ao lado, o Gol passa para Em serviço sozinho e o Rafael já pode
                  começar.
                </p>
              </span>
            </section>
          ) : null}

          {aprovacao && etapa === "servico" ? (
            <section className={`${s.vidro} ${e.aviso} ${e.avisoOk}`}>
              <span className={e.avisoIcone} style={{ background: VERDE }}>
                <Icone nome="check" tamanho={18} traco={2.4} />
              </span>
              <span className={e.avisoTexto}>
                <strong>
                  Paulo aprovou {aprovacao.itens.length} {aprovacao.itens.length === 1 ? "item" : "itens"}, {brl(aprovacao.total)}, às{" "}
                  {aprovacao.hora}
                </strong>
                <p>O Gol foi para Em serviço e o Rafael já pode começar. No celular ao lado, o Paulo acompanha cada etapa.</p>
                {adiados.length ? (
                  estado.lembrarAdiados ? (
                    <p className={e.forte}>
                      Ficou para depois: {textoAdiados}. Virou lembrete para {DATA_LEMBRETE_ADIADOS}.
                    </p>
                  ) : (
                    <p>Ficou para depois: {textoAdiados}. Sem lembrete, como você escolheu no envio.</p>
                  )
                ) : null}
                <span className={e.avisoAcoes}>
                  <button type="button" className={`${s.btn} ${s.btnAcc}`} onClick={marcarPronto}>
                    <Icone nome="check" tamanho={16} traco={2.4} />
                    Marcar o Gol como pronto
                  </button>
                  {adiados.length && estado.lembrarAdiados ? (
                    <button type="button" className={s.lnk} onClick={() => ir("lembretes")}>
                      Ver o lembrete
                      <Seta />
                    </button>
                  ) : null}
                </span>
              </span>
            </section>
          ) : null}

          {aprovacao && etapa === "pronto" ? (
            <section className={`${s.vidro} ${e.aviso} ${e.avisoOk}`}>
              <span className={e.avisoIcone} style={{ background: VERDE }}>
                <Icone nome="carro" tamanho={18} />
              </span>
              <span className={e.avisoTexto}>
                <strong>Gol pronto às {estado.prontoEm}</strong>
                <p>O Paulo viu no celular que já pode buscar. Ele paga {brl(aprovacao.total)} na retirada.</p>
                <span className={e.avisoAcoes}>
                  <button type="button" className={`${s.btn} ${s.btnLin}`} onClick={() => ir("patio")}>
                    Voltar para o pátio
                  </button>
                  <button type="button" className={s.lnk} onClick={() => ir("historico")}>
                    Ver histórico do Gol
                    <Seta />
                  </button>
                </span>
              </span>
            </section>
          ) : null}
        </div>
      </div>

      <aside aria-label="Celular do Paulo" className={e.lateral}>
        <span className={`${s.rot} ${e.rotCel}`}>O que o Paulo recebe no celular</span>
        <div className={e.moldura}>
          <div className={e.visor}>
            <OrcamentoCliente altura={844} />
          </div>
        </div>
        <p className={e.legendaCel}>
          {aprovacao ? "Pode rever a aprovação no celular para testar de novo." : "Toque no celular para aprovar como se fosse o Paulo."}
        </p>
      </aside>
    </div>
  );
}
