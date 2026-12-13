"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useOficina } from "../contexto";
import { cores, mecanicos, normalizar, pessoas, veiculos, type MecanicoId } from "../model.ts";
import Dialogo from "../componentes/Dialogo";
import Icone from "../componentes/Icone";
import { Avatar, Estado } from "../componentes/Pecas";
import s from "../oficina.module.css";
import n from "./novaEntrada.module.css";

/** Placa antiga (ABC1234) ou Mercosul (ABC1D23), já sem traço e em maiúsculas. */
const FORMATO_PLACA = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;

function erroDaPlaca(placa: string): string | null {
  if (!placa) return "Digite a placa do carro.";
  if (!FORMATO_PLACA.test(placa)) return "Confira a placa: são 7 caracteres, como QHT3B21.";
  return null;
}

/** "14:00" vira "Hoje, 14:00"; qualquer outro texto passa como veio. */
function previsaoInicial(horario?: string): string {
  if (!horario) return "";
  return /^\d{1,2}:\d{2}$/.test(horario) ? `Hoje, ${horario}` : horario;
}

export default function NovaEntrada({ mecanico, horario }: { mecanico?: MecanicoId; horario?: string }) {
  const { fecharDialogo, avisar } = useOficina();
  const [placa, setPlaca] = useState("");
  const [relato, setRelato] = useState("");
  const [mec, setMec] = useState<MecanicoId | null>(mecanico ?? null);
  const [km, setKm] = useState("");
  const [previsao, setPrevisao] = useState(() => previsaoInicial(horario));
  const [tentou, setTentou] = useState(false);
  const refPlaca = useRef<HTMLInputElement>(null);
  const refsMec = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  const limpa = normalizar(placa).toUpperCase();
  const erro = tentou ? erroDaPlaca(limpa) : null;
  const completa = FORMATO_PLACA.test(limpa);
  const achado = completa ? veiculos.find((v) => normalizar(v.placa) === normalizar(limpa)) : undefined;

  // O diálogo abre (showModal) no efeito do componente Dialogo, que roda antes deste.
  useEffect(() => {
    refPlaca.current?.focus();
  }, []);

  function registrar(e: FormEvent) {
    e.preventDefault();
    setTentou(true);
    if (erroDaPlaca(limpa)) {
      refPlaca.current?.focus();
      return;
    }
    const carro = achado ? ` · ${achado.modelo.split(" · ")[0]}` : "";
    fecharDialogo();
    avisar({
      titulo: "Entrada registrada",
      texto: `${limpa}${carro} · ${mec ? `com o ${pessoas[mec].nome}` : "mecânico a definir"}`,
      icone: "check",
    });
  }

  function teclaMecanico(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const total = mecanicos.length;
    let j = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % total;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + total) % total;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = total - 1;
    if (j < 0) return;
    e.preventDefault();
    setMec(mecanicos[j]);
    refsMec.current[j]?.focus();
  }

  const idForm = `${id}-form`;
  const idErro = `${id}-erro`;
  const idLista = `${id}-placas`;
  const idMec = `${id}-mec`;

  return (
    <Dialogo
      rotulo="Nova entrada"
      titulo="Qual carro chegou?"
      fechar={fecharDialogo}
      largura={540}
      acoes={
        <>
          <button type="button" className={`${s.btn} ${s.btnLin} ${n.cancelar}`} onClick={fecharDialogo}>
            Cancelar
          </button>
          <button type="submit" form={idForm} className={`${s.btn} ${s.btnAcc}`}>
            Registrar entrada
          </button>
        </>
      }
    >
      <form id={idForm} className={n.form} noValidate onSubmit={registrar}>
        <div className={n.placaBloco}>
          <label className={n.campoBloco}>
            <span className={`${s.rot} ${n.rotCampo}`}>Placa</span>
            <input
              ref={refPlaca}
              className={`${s.campo} ${n.placa}${erro ? ` ${n.invalido}` : ""}`}
              value={placa}
              onChange={(e) => setPlaca(e.target.value.toUpperCase())}
              list={idLista}
              placeholder="Ex.: QHT3B21"
              maxLength={8}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
              aria-invalid={erro ? true : undefined}
              aria-describedby={erro ? idErro : undefined}
            />
          </label>
          <datalist id={idLista}>
            {veiculos.map((v) => (
              <option key={v.placa} value={v.placa}>
                {v.modelo} · {pessoas[v.pessoa].nome}
              </option>
            ))}
          </datalist>
          {erro ? (
            <p id={idErro} className={n.erro}>
              <Icone nome="alerta" tamanho={14} />
              {erro}
            </p>
          ) : null}
          <div aria-live="polite" className={n.resultado}>
            {achado ? (
              <div className={n.achado}>
                <Avatar pessoa={achado.pessoa} tamanho={42} />
                <span className={n.achadoTexto}>
                  <strong>
                    {achado.modelo} · {achado.detalhe.split(" · ")[0].toLowerCase()}
                  </strong>
                  <span>
                    {pessoas[achado.pessoa].nome} · {achado.visita.charAt(0).toLowerCase() + achado.visita.slice(1)}
                  </span>
                </span>
                {achado.grupo === "oficina" ? (
                  <Estado cor={cores.aguardando}>Já está no pátio</Estado>
                ) : (
                  <Estado cor={cores.pronto}>Já cadastrado</Estado>
                )}
              </div>
            ) : completa ? (
              <div className={n.achado}>
                <span className={n.novoIcone} aria-hidden="true">
                  <Icone nome="carro" tamanho={20} />
                </span>
                <span className={n.achadoTexto}>
                  <strong>Carro novo</strong>
                  <span>O cadastro completo fica para a recepção.</span>
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <label className={n.campoBloco}>
          <span className={`${s.rot} ${n.rotCampo}`}>O que o cliente relatou</span>
          <textarea
            className={`${s.campo} ${n.relato}`}
            value={relato}
            onChange={(e) => setRelato(e.target.value)}
            placeholder="Ex.: barulho ao frear e pedal mais baixo que o normal."
            rows={3}
          />
        </label>

        <div className={n.campoBloco}>
          <span id={idMec} className={`${s.rot} ${n.rotCampo}`}>
            Mecânico
          </span>
          <div role="radiogroup" aria-labelledby={idMec} className={n.mecs}>
            {mecanicos.map((m, i) => {
              const marcado = mec === m;
              return (
                <button
                  key={m}
                  ref={(el) => {
                    refsMec.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={marcado}
                  tabIndex={marcado || (!mec && i === 0) ? 0 : -1}
                  className={n.mec}
                  onClick={() => setMec(m)}
                  onKeyDown={(e) => teclaMecanico(e, i)}
                >
                  <Avatar pessoa={m} tamanho={30} />
                  {pessoas[m].nome}
                </button>
              );
            })}
          </div>
        </div>

        <div className={n.dupla}>
          <label className={n.campoBloco}>
            <span className={`${s.rot} ${n.rotCampo}`}>Km de entrada</span>
            <input
              className={s.campo}
              value={km}
              onChange={(e) => setKm(e.target.value)}
              inputMode="numeric"
              placeholder="Ex.: 98.420"
              autoComplete="off"
            />
          </label>
          <label className={n.campoBloco}>
            <span className={`${s.rot} ${n.rotCampo}`}>Previsão</span>
            <input
              className={s.campo}
              value={previsao}
              onChange={(e) => setPrevisao(e.target.value)}
              placeholder="Ex.: hoje, 16:00"
              autoComplete="off"
            />
          </label>
        </div>

        <p className={n.nota}>Demonstração: a entrada não fica salva e o pátio não muda.</p>
      </form>
    </Dialogo>
  );
}
