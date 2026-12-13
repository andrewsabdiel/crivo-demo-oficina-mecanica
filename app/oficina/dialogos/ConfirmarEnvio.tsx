"use client";

import { useState } from "react";
import { useOficina } from "../contexto";
import { mensagemOrcamento, totais, brl } from "../model.ts";
import Dialogo from "../componentes/Dialogo";
import Icone from "../componentes/Icone";
import { Avatar } from "../componentes/Pecas";
import s from "../oficina.module.css";

export default function ConfirmarEnvio() {
  const { estado, enviar, fecharDialogo, celular } = useOficina();
  const [lembrar, setLembrar] = useState(true);
  const { agora } = totais(estado.escolhas);
  return (
    <Dialogo
      rotulo="Orçamento nº 1043"
      titulo="Enviar o orçamento para o Paulo?"
      fechar={fecharDialogo}
      largura={460}
      acoes={
        <>
          <button type="button" className={`${s.btn} ${s.btnLin}`} style={{ borderColor: "var(--ln)" }} onClick={fecharDialogo}>
            Voltar
          </button>
          <button type="button" className={`${s.btn} ${s.btnAcc}`} onClick={() => enviar(lembrar)}>
            <Icone nome="enviar" tamanho={15} />
            Enviar {brl(agora)}
          </button>
        </>
      }
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Avatar pessoa="paulo" tamanho={40} />
        <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <strong style={{ fontSize: 14, fontWeight: 600 }}>Paulo Henrique</strong>
          <span className={s.fraco} style={{ fontSize: 12.5 }}>WhatsApp (48) 9 9••• 2210</span>
        </span>
      </div>
      <div className={s.bolha}>
        <p style={{ fontSize: 14, lineHeight: 1.55 }}>{mensagemOrcamento(estado.escolhas)}</p>
      </div>
      <label style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 13.5, lineHeight: 1.45, cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={lembrar}
          onChange={(e) => setLembrar(e.target.checked)}
          style={{ width: 18, height: 18, margin: "1px 0 0", accentColor: "var(--acc)", flexShrink: 0 }}
        />
        Criar lembrete para o que o Paulo deixar para depois
      </label>
      <p className={s.fraco} style={{ fontSize: 12.5, lineHeight: 1.5 }}>
        Na oficina, este botão abre o WhatsApp com a mensagem pronta e quem envia é o balcão. Aqui, o celular do Paulo aparece {celular ? "em seguida" : "ao lado"}.
      </p>
    </Dialogo>
  );
}
