"use client";

import Link from "next/link";
import { linkCrivo } from "../../crivo/site";
import { useOficina } from "../contexto";
import type { Tela } from "../model.ts";
import Icone from "./Icone";
import Logo from "./Logo";
import { BotaoSom } from "../entrada/Entrada";
import { Avatar } from "./Pecas";
import s from "../oficina.module.css";
import t from "./topo.module.css";

const areas: { tela: Tela; nome: string; tambem?: Tela[] }[] = [
  { tela: "patio", nome: "Pátio", tambem: ["os", "enviado"] },
  { tela: "agenda", nome: "Agenda" },
  { tela: "veiculos", nome: "Veículos", tambem: ["historico"] },
  { tela: "lembretes", nome: "Lembretes" },
];

/** Logo da oficina fictícia. */
export function Marca({ onClick, pequena = false }: { onClick?: () => void; pequena?: boolean }) {
  const conteudo = (
    <>
      <span className={t.marcaIcone} style={pequena ? { width: 32, height: 32 } : undefined}>
        <Logo tamanho={pequena ? 28 : 34} traco={3.6} />
      </span>
      <span className={t.marcaTexto}>
        <strong className={`${s.disp} ${t.marcaNome}`} style={pequena ? { fontSize: 13 } : undefined}>Serra Alta</strong>
        <span className={`${s.rot} ${t.marcaSub}`}>Oficina mecânica</span>
      </span>
    </>
  );
  if (!onClick) return <span className={t.marca}>{conteudo}</span>;
  return (
    <button type="button" className={t.marca} onClick={onClick} aria-label="Serra Alta, oficina mecânica: ir para o pátio">
      {conteudo}
    </button>
  );
}

/** Ícone de desligar, do botão Sair. */
export function IconeDesligar({ tamanho = 15 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 3v9M6.3 6.3a8 8 0 1 0 11.4 0" />
    </svg>
  );
}

/**
 * Navbar das telas do computador (versão 3 da prévia, escolhida em 08/12): compacta, sem fundo,
 * com as áreas no centro e as ações só em ícones. Fica escondida até a pessoa rolar.
 */
export default function Topo({ visivel }: { visivel: boolean }) {
  const { estado, ir, pendentesHoje, sair } = useOficina();
  return (
    <header className={`${t.cabecalho} ${visivel ? t.visivel : ""}`}>
      <Marca onClick={() => ir("patio")} />
      <nav aria-label="Áreas da oficina" className={t.nav}>
        {areas.map((a) => {
          const atual = estado.tela === a.tela || a.tambem?.includes(estado.tela);
          return (
            <button key={a.tela} type="button" aria-current={atual ? "page" : undefined} onClick={() => ir(a.tela)}>
              {a.nome}
              {a.tela === "lembretes" && pendentesHoje > 0 ? (
                <span className={s.selo} aria-label={`${pendentesHoje} para hoje`}>{pendentesHoje}</span>
              ) : null}
            </button>
          );
        })}
      </nav>
      <div className={t.direita}>
        <button type="button" className={t.icoBtn} aria-label="Buscar placa ou cliente" title="Buscar placa ou cliente" onClick={() => ir("veiculos")}>
          <Icone nome="busca" />
        </button>
        <BotaoSom className={t.icoBtn} tamanho={16} />
        <span className={t.dono} title="Márcio Pereira · dono da oficina (perfil fictício)">
          <Avatar pessoa="marcio" tamanho={36} rotulo />
        </span>
        <button type="button" className={t.icoBtn} aria-label="Sair do sistema" title="Sair do sistema" onClick={() => sair()}>
          <IconeDesligar />
        </button>
      </div>
    </header>
  );
}

/** Fim das telas do computador: reiniciar e voltar para a Crivo (saíram da faixa do topo). */
export function FimMesa() {
  const { abrirDialogo, sair } = useOficina();
  return (
    <div className={`${t.fim} ${s.pad}`}>
      <span className={s.rot}>Demonstração · dados fictícios</span>
      <span className={t.espaco} />
      <button type="button" className={`${s.rot} ${t.faixaLink}`} onClick={() => abrirDialogo({ tipo: "reiniciar" })}>
        Reiniciar demonstração
      </button>
      <Link
        href={linkCrivo("projetos")}
        prefetch={false}
        data-sair-depois=""
        className={`${s.rot} ${t.faixaLink}`}
        onClick={(ev) => {
          // Primeiro o sistema desliga; depois o próprio link segue para a Crivo.
          if (ev.currentTarget.dataset.desligado) return;
          ev.preventDefault();
          sair(ev.currentTarget);
        }}
      >
        ← Voltar para a Crivo
      </Link>
    </div>
  );
}

/** Convite da Crivo no fim das telas do computador. */
export function FaixaCrivo() {
  return (
    <section aria-labelledby="crivo-convite" className={t.crivo}>
      <span className={t.crivoMarca}>
        Crivo <span>studio</span>
      </span>
      <span className={t.crivoTexto}>
        <strong id="crivo-convite">E se esse sistema fosse da sua oficina?</strong>
        <span>A Crivo cria as telas e os fluxos para o jeito que a sua oficina trabalha.</span>
      </span>
      <Link href={linkCrivo("agendar")} prefetch={false} className={`${s.btn} ${t.crivoAcao}`}>
        Quero um sistema assim
      </Link>
    </section>
  );
}
