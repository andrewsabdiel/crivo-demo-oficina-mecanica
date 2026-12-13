"use client";

import { useOficina } from "../contexto";
import Icone from "../componentes/Icone";
import s from "../oficina.module.css";
import p from "./patio.module.css";
import { CartaoPede, CartaoRitmo, Etapas, GolDestaque, porExtenso, Resumo, tituloDoGol, usePatio } from "./patioPartes";

export default function Patio() {
  const { ir, abrirDialogo } = useOficina();
  const d = usePatio();

  return (
    <>
      <section className={`${s.pad} ${p.hero}`}>
        <div className={p.heroTexto}>
          <h1 className={`${s.disp} ${p.h1}`} data-oficina-titulo tabIndex={-1}>
            Pátio
          </h1>
          <Resumo total={d.total} pedem={d.qtdPedem} />
        </div>
        <div className={p.acoes} data-revela>
          <button type="button" className={`${s.btn} ${s.btnAcc}`} onClick={() => abrirDialogo({ tipo: "nova-entrada" })}>
            <Icone nome="mais" />
            Nova entrada
          </button>
          <button type="button" className={`${s.btn} ${s.btnLin}`} onClick={() => ir("agenda")}>
            Agenda do dia
          </button>
        </div>
      </section>

      <div className={s.pad}>
        <Etapas colunas={d.colunas} foco={d.foco} escolher={d.escolher} />
      </div>

      <section aria-labelledby="pedem" className={`${s.pad} ${p.secao}`}>
        <h2 id="pedem" className={`${s.disp} ${p.titulo2}`} data-revela>
          Pedem você agora. <span>{tituloDoGol[d.etapaGol]}</span>
        </h2>
        <div className={p.destaques}>
          <GolDestaque gol={d.gol} etapa={d.etapaGol} apagado={d.apagado(d.gol)} />
          <div className={p.pedem}>
            {d.pedem.map((item) => (
              <CartaoPede key={item.car.placa} item={item} apagado={d.apagado(item.car)} />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="ritmo" className={`${s.pad} ${p.secao} ${p.secaoRitmo}`}>
        <h2 id="ritmo" className={`${s.disp} ${p.titulo2}`} data-revela>
          No ritmo. <span>Os outros {porExtenso(d.ritmo.length)}, da chegada à entrega.</span>
        </h2>
        <div className={p.grade}>
          {d.ritmo.map((car) => (
            <CartaoRitmo key={car.placa} car={car} apagado={d.apagado(car)} />
          ))}
        </div>
      </section>
    </>
  );
}
