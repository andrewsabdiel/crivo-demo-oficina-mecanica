"use client";

import { useOficina } from "../contexto";
import Dialogo from "../componentes/Dialogo";
import s from "../oficina.module.css";

export default function Reiniciar() {
  const { reiniciar, fecharDialogo } = useOficina();
  return (
    <Dialogo
      rotulo="Demonstração"
      titulo="Voltar a demonstração ao começo?"
      fechar={fecharDialogo}
      largura={440}
      acoes={
        <>
          <button type="button" className={`${s.btn} ${s.btnLin}`} style={{ borderColor: "var(--ln)" }} onClick={fecharDialogo}>
            Continuar daqui
          </button>
          <button type="button" className={`${s.btn} ${s.btnAcc}`} onClick={reiniciar}>
            Reiniciar
          </button>
        </>
      }
    >
      <p style={{ fontSize: 15, lineHeight: 1.55 }}>
        O orçamento do Gol volta a ficar sem envio, os lembretes voltam a ficar pendentes e o pátio volta ao início do dia.
      </p>
    </Dialogo>
  );
}
