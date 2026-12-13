"use client";

import type { Aviso } from "../contexto";
import Icone from "./Icone";
import { Avatar } from "./Pecas";
import s from "../oficina.module.css";
import t from "./topo.module.css";

/** Avisos curtos no canto da tela. Somem sozinhos; "Desfazer" quando a ação permite. */
export default function Avisos({ avisos, fechar }: { avisos: Aviso[]; fechar: (id: number) => void }) {
  return (
    <div className={t.avisos} role="status" aria-live="polite">
      {avisos.map((a) => (
        <div key={a.id} className={`${s.vidro} ${t.aviso}`}>
          {a.pessoa ? (
            <Avatar pessoa={a.pessoa} tamanho={36} />
          ) : (
            <span className={t.avisoSelo} style={{ background: a.cor ?? "var(--st-pronto)" }}>
              <Icone nome={a.icone ?? "check"} tamanho={18} traco={2.4} />
            </span>
          )}
          <span className={t.avisoTexto}>
            <strong>{a.titulo}</strong>
            {a.texto ? <span>{a.texto}</span> : null}
          </span>
          {a.desfazer ? (
            <button
              type="button"
              className={s.lnk}
              onClick={() => {
                a.desfazer?.();
                fechar(a.id);
              }}
            >
              Desfazer
            </button>
          ) : (
            <button type="button" className={t.avisoFechar} aria-label="Fechar aviso" onClick={() => fechar(a.id)}>
              <Icone nome="fechar" tamanho={14} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
