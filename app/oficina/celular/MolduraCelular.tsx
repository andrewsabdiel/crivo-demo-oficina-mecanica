"use client";

import type { ReactNode } from "react";
import { useOficina } from "../contexto";
import type { Tela } from "../model.ts";
import Icone, { type NomeIcone } from "../componentes/Icone";
import Logo from "../componentes/Logo";
import { Avatar } from "../componentes/Pecas";
import { FaixaCrivo, IconeDesligar } from "../componentes/Topo";
import { BotaoSom } from "../entrada/Entrada";
import s from "../oficina.module.css";
import c from "./celular.module.css";

// Peças comuns das telas de celular (pranchas _cel-topo e _cel-nav da prévia).

const areas: { tela: Tela; nome: string; icone: NomeIcone; tambem?: Tela[] }[] = [
  { tela: "patio", nome: "Pátio", icone: "patio", tambem: ["os", "enviado"] },
  { tela: "agenda", nome: "Agenda", icone: "agenda" },
  { tela: "veiculos", nome: "Veículos", icone: "carro", tambem: ["historico"] },
  { tela: "lembretes", nome: "Lembretes", icone: "sino" },
];

/** Seta fina da prévia (a do "lnk"), mais longa que a do ícone "seta". */
export function SetaFina() {
  return (
    <svg width="16" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false">
      <path d="M0 5h16M12 1l4 4-4 4" />
    </svg>
  );
}

/** Divisa de voltar do topo do celular. */
function Divisa() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="m15 6-6 6 6 6" />
    </svg>
  );
}

/** Botão quadrado de voltar (44 × 44) do topo das telas de OS. */
export function BotaoVoltar({ rotulo, onClick }: { rotulo: string; onClick: () => void }) {
  return (
    <button type="button" className={c.voltar} aria-label={rotulo} title={rotulo} onClick={onClick}>
      <Divisa />
    </button>
  );
}

/**
 * Marca da oficina no celular: "Serra Alta / Oficina", menor que a do computador para caber
 * no topo. No Pátio fica parada; nas outras telas leva ao Pátio.
 */
function MarcaCelular() {
  const { estado, ir } = useOficina();
  const conteudo = (
    <>
      <span className={c.marcaIcone}>
        <Logo tamanho={30} traco={3.6} />
      </span>
      <span className={c.marcaTexto}>
        <strong className={c.marcaNome}>Serra Alta</strong>
        <span className={c.marcaSub}>Oficina</span>
      </span>
    </>
  );
  if (estado.tela === "patio") return <span className={c.marca}>{conteudo}</span>;
  return (
    <button type="button" className={c.marca} onClick={() => ir("patio")} aria-label="Serra Alta, oficina mecânica: ir para o pátio">
      {conteudo}
    </button>
  );
}

/**
 * Topo do celular: marca (ou o que vier em `children`, como o voltar da OS) e a foto do Márcio. Fica preso no alto ao rolar.
 */
export function TopoCelular({ children }: { children?: ReactNode }) {
  return (
    <header className={`${s.vidro} ${c.topo}`}>
      {children ?? <MarcaCelular />}
      <span className={c.espaco} />
      <span className={c.dono} title="Márcio Pereira · dono da oficina (perfil fictício)">
        <Avatar pessoa="marcio" tamanho={36} rotulo />
      </span>
    </header>
  );
}

/** Barra inferior do celular, fixa embaixo. O número de Lembretes é o de hoje que falta avisar. */
export function NavCelular() {
  const { estado, ir, pendentesHoje } = useOficina();
  return (
    <nav aria-label="Áreas da oficina" className={`${s.vidro} ${c.nav}`}>
      {areas.map((a) => {
        const atual = estado.tela === a.tela || a.tambem?.includes(estado.tela);
        return (
          <button key={a.tela} type="button" aria-current={atual ? "page" : undefined} onClick={() => ir(a.tela)}>
            <Icone nome={a.icone} tamanho={20} traco={1.8} />
            {a.nome}
            {a.tela === "lembretes" && pendentesHoje > 0 ? (
              <>
                <span className={c.selo} aria-hidden="true">{pendentesHoje}</span>
                <span className={s.somenteLeitor}>, {pendentesHoje} para hoje</span>
              </>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

/** Fim das telas com a barra inferior: reiniciar a demonstração e o convite da Crivo. */
export function FimCelular() {
  const { abrirDialogo, sair } = useOficina();
  return (
    <div className={c.fim}>
      <div className={`${c.fimLinha} ${c.sobreFoto}`}>
        <span className={c.rotulo}>Demonstração · dados fictícios</span>
        <button type="button" className={c.acao} onClick={() => abrirDialogo({ tipo: "reiniciar" })}>
          Reiniciar demonstração
        </button>
      </div>
      <div className={`${c.fimLinha} ${c.sobreFoto}`}>
        <BotaoSom className={c.somBtn} tamanho={16} />
        <button type="button" className={c.acao} onClick={() => sair()}>
          <IconeDesligar tamanho={13} />
          Sair do sistema
        </button>
      </div>
      <FaixaCrivo />
    </div>
  );
}

/**
 * Moldura das telas do computador (Agenda, Veículos, Histórico, Lembretes) quando a largura
 * é de celular: topo, conteúdo em uma coluna, convite da Crivo e barra inferior.
 */
export default function MolduraCelular({ children }: { children: ReactNode }) {
  return (
    <div className={s.palcoTela}>
      <TopoCelular />
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <FimCelular />
      <NavCelular />
    </div>
  );
}
