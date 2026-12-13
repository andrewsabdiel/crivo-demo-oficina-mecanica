"use client";

import { useOficina } from "../contexto";
import Icone from "../componentes/Icone";
import { FimCelular, NavCelular, TopoCelular } from "./MolduraCelular";
import {
  CartaoPede,
  CartaoRitmo,
  Etapas,
  GolDestaque,
  porExtenso,
  Resumo,
  tituloDoGol,
  usePatio,
} from "../telas/patioPartes";
import s from "../oficina.module.css";
import p from "../telas/patio.module.css";
import c from "./celular.module.css";

/** Pátio no celular: a direção B empilhada (etapas, o Gol, os que pedem você e o resto). */
export default function CelPatio() {
  const { ir, abrirDialogo } = useOficina();
  const d = usePatio();

  return (
    <div className={c.tela}>
      <TopoCelular />

      <div className={c.faixa}>
        <span className={c.rotulo}>Referência 09:40</span>
      </div>

      <section className={`${c.abertura} ${c.sobreFoto}`}>
        <h1 className={c.tituloPatio} data-oficina-titulo tabIndex={-1}>
          Pátio
        </h1>
        <Resumo total={d.total} pedem={d.qtdPedem} className={p.celResumo} />
        <div className={c.atalhos}>
          <button type="button" className={`${s.btn} ${s.btnAcc} ${c.atalho}`} onClick={() => abrirDialogo({ tipo: "nova-entrada" })}>
            <Icone nome="mais" tamanho={14} traco={2.2} />
            Nova entrada
          </button>
          <button type="button" className={`${s.btn} ${s.btnLin} ${c.atalho}`} onClick={() => ir("agenda")}>
            Agenda
          </button>
        </div>
      </section>

      <Etapas colunas={d.colunas} foco={d.foco} escolher={d.escolher} className={p.celEtapas} />

      <section className={p.celSecao} aria-labelledby="cel-pedem">
        <h2 id="cel-pedem" className={`${s.disp} ${p.titulo2} ${c.sobreFoto}`} data-revela>
          Pedem você agora. <span>{tituloDoGol[d.etapaGol]}</span>
        </h2>
        <GolDestaque gol={d.gol} etapa={d.etapaGol} apagado={d.apagado(d.gol)} />
        {d.pedem.map((item) => (
          <CartaoPede key={item.car.placa} item={item} apagado={d.apagado(item.car)} />
        ))}
      </section>

      <section className={p.celSecao} aria-labelledby="cel-ritmo">
        <h2 id="cel-ritmo" className={`${s.disp} ${p.titulo2} ${c.sobreFoto}`} data-revela>
          No ritmo. <span>Os outros {porExtenso(d.ritmo.length)}, da chegada à entrega.</span>
        </h2>
        <div className={p.grade}>
          {d.ritmo.map((car) => (
            <CartaoRitmo key={car.placa} car={car} apagado={d.apagado(car)} />
          ))}
        </div>
      </section>

      <FimCelular />
      <NavCelular />
    </div>
  );
}
