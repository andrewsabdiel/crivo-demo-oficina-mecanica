import s from "../oficina.module.css";
import { luzDaCena } from "./Cena";
import { criarLuzBordas, LUZ, type LuzBordas } from "./luzBordas";

/*
 * Cartões e blocos do sistema surgem como os da apresentação do dia (pedido de 12/12): sobem
 * 18 px e acendem em 1,1 s, um depois do outro, quando entram na tela. Os números (.num) contam
 * a partir do zero, como os da apresentação.
 *
 * Usa a Web Animations API, que não mexe nas classes nem nos estilos que o React controla. Um
 * cartão que ainda não apareceu fica com a animação pausada no primeiro quadro; ao sair da tela
 * antes disso, a animação é cancelada e ele volta ao normal.
 *
 * Os cartões de vidro surgem com a luz nas bordas (luzBordas.ts): ficam apagados até a luz dar a
 * volta neles. Sem WebGL, sobem e acendem como os outros.
 */

const QUADROS: Keyframe[] = [
  { opacity: 0, translate: "0 18px" },
  { opacity: 1, translate: "0 0" },
];
const DURACAO = 1100;
const CURVA = "cubic-bezier(0.2, 0.8, 0.2, 1)";
/** Intervalo entre um item e o próximo da mesma leva, e o teto do atraso. */
const PASSO = 80;
const PASSO_MAX = 640;
/** Contagem dos números: a mesma da apresentação (1,4 s, desacelerando no fim). */
const CONTAGEM = 1400;
const NUMERO = /(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?/;

/**
 * O que revela: o título da tela e o que fica ao lado dele, os cartões de vidro, os cabeçalhos
 * de seção e o que estiver marcado com data-revela. Só fica o item mais de dentro: a opacidade
 * animada num bloco tiraria o desfoque do vidro dos cartões dentro dele durante a animação.
 */
function alvosDe(tela: HTMLElement): HTMLElement[] {
  const candidatos = new Set<HTMLElement>();
  tela.querySelectorAll<HTMLElement>(`.${s.vidro}, .${s.secH}, [data-revela]`).forEach((el) => candidatos.add(el));
  tela.querySelectorAll<HTMLElement>("[data-oficina-titulo]").forEach((titulo) => {
    const bloco = titulo.parentElement;
    if (bloco && bloco !== tela) for (const filho of bloco.children) candidatos.add(filho as HTMLElement);
  });
  const lista = [...candidatos].filter((el) => !el.classList.contains(s.somenteLeitor) && !preso(el, tela));
  return lista.filter((el) => !lista.some((outro) => outro !== el && el.contains(outro)));
}

/** Barras fixas (como a de abas do celular) são moldura, não conteúdo: ficam de fora. */
function preso(el: HTMLElement, tela: HTMLElement): boolean {
  for (let x: HTMLElement | null = el; x && x !== tela; x = x.parentElement) {
    const posicao = getComputedStyle(x).position;
    if (posicao === "fixed" || posicao === "sticky") return true;
  }
  return false;
}

/** Revela quando 12% do item já está na tela, ou 90 px dele, o que vier antes. */
const VISIVEL = 0.12;
const VISIVEL_PX = 90;

/** Conta os números de dentro de `el`. Devolve a função que interrompe e deixa o texto como era. */
function contar(el: HTMLElement, atraso: number): () => void {
  const numeros = el.classList.contains(s.num) ? [el] : [...el.querySelectorAll<HTMLElement>(`.${s.num}`)];
  const textos: { no: Text; antes: string; depois: string; valor: number; formatar: (v: number) => string; ultimo: string }[] = [];
  for (const n of numeros) {
    const andar = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let no = andar.nextNode() as Text | null; no; no = andar.nextNode() as Text | null) {
      const original = no.nodeValue ?? "";
      const m = NUMERO.exec(original);
      if (!m) continue;
      const [token, inteiro, fracao] = m;
      const casas = fracao ? fracao.length - 1 : 0;
      const valor = Number(inteiro.replace(/\./g, "") + (fracao ? "." + fracao.slice(1) : ""));
      if (!valor) continue;
      const zeros = inteiro.length > 1 && inteiro.startsWith("0") ? inteiro.length : 0;
      const milhar = inteiro.includes(".");
      const formatar = (v: number) =>
        milhar || casas
          ? v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })
          : String(Math.round(v)).padStart(zeros, "0");
      const antes = original.slice(0, m.index);
      const depois = original.slice(m.index + token.length);
      const zero = antes + formatar(0) + depois;
      no.nodeValue = zero;
      textos.push({ no, antes, depois, valor, formatar, ultimo: zero });
    }
  }
  if (!textos.length) return () => {};

  let raf = 0;
  const t0 = performance.now() + atraso + 150;
  // Se o React trocar o texto no meio (o valor mudou de verdade), a contagem daquele número para.
  const escrever = (t: (typeof textos)[number], texto: string) => {
    if (t.no.nodeValue !== t.ultimo) return false;
    t.no.nodeValue = texto;
    t.ultimo = texto;
    return true;
  };
  const final = () => textos.forEach((t) => escrever(t, t.antes + t.formatar(t.valor) + t.depois));
  const passo = (agora: number) => {
    const x = Math.max(0, Math.min(1, (agora - t0) / CONTAGEM));
    if (x >= 1) return final();
    const k = 1 - Math.pow(1 - x, 3);
    textos.forEach((t) => escrever(t, t.antes + t.formatar(t.valor * k) + t.depois));
    raf = requestAnimationFrame(passo);
  };
  raf = requestAnimationFrame(passo);
  return () => {
    cancelAnimationFrame(raf);
    final();
  };
}

/** Quando a luz começa no cartão do login, e quando começa no primeiro campo (do início do cartão). */
const LOGIN_INICIO = 150;
const LOGIN_CAMPOS = 600;
const LOGIN_PASSO = 130;

/**
 * Login (pedido de 12/12): o cartão carrega como os cartões de vidro do sistema, apagado até a luz
 * dar a volta na borda, com o vidro acendendo e o conteúdo aparecendo em seguida. Os campos de
 * preenchimento (o perfil, o usuário e a senha) carregam do mesmo jeito, um depois do outro, de
 * cima para baixo, começando enquanto o vidro do cartão acende. Sem WebGL, o cartão sobe e acende
 * como os outros blocos; com movimento reduzido, aparece pronto.
 */
export function revelarLogin(cartao: HTMLElement, campos: HTMLElement[], hospedeiro: HTMLElement): () => void {
  if (typeof cartao.animate !== "function") return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const luz = criarLuzBordas(hospedeiro);
  if (!luz) {
    const animacao = cartao.animate(QUADROS, { duration: DURACAO, easing: CURVA, fill: "backwards", delay: LOGIN_INICIO });
    return () => animacao.cancel();
  }
  const cena = luzDaCena();
  [cartao, ...campos].forEach((el) => luz.apagar(el));
  luz.acender(cartao, LOGIN_INICIO, cena);
  campos.forEach((el, i) => luz.acender(el, LOGIN_INICIO + LOGIN_CAMPOS + i * LOGIN_PASSO, cena));
  return () => luz.parar();
}

/**
 * Prepara a tela do sistema que acabou de montar. Devolve a limpeza, para o efeito do React.
 * Com `pularVisiveis`, o que já está na altura da tela fica como está (a tela chega deslizando
 * inteira) e só o que vem abaixo surge ao rolar.
 */
export function revelarAoAparecer(tela: HTMLElement, { pularVisiveis = false }: { pularVisiveis?: boolean } = {}): () => void {
  if (typeof IntersectionObserver === "undefined" || typeof tela.animate !== "function") return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const esperando = new Map<Element, Animation | null>();
  const contagens: (() => void)[] = [];
  let luz: LuzBordas | null | undefined;
  for (const el of alvosDe(tela)) {
    if (pularVisiveis) {
      // Só a altura conta: na largura, a tela ainda está fora, começando o deslize.
      const caixa = el.getBoundingClientRect();
      if (caixa.top < window.innerHeight && caixa.bottom > 0) continue;
    }
    if (el.classList.contains(s.vidro)) {
      // O canvas só nasce se a tela tiver cartão de vidro para acender.
      if (luz === undefined) luz = criarLuzBordas(tela.closest<HTMLElement>(`.${s.palcoTela}`) ?? document.body);
      if (luz) {
        luz.apagar(el);
        esperando.set(el, null);
        continue;
      }
    }
    const animacao = el.animate(QUADROS, { duration: DURACAO, easing: CURVA, fill: "backwards" });
    animacao.pause();
    esperando.set(el, animacao);
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      const leva = entradas
        .filter((x) => x.isIntersecting && esperando.has(x.target) && (x.intersectionRatio >= VISIVEL || x.intersectionRect.height >= VISIVEL_PX))
        // De cima para baixo e da esquerda para a direita, como se lê a tela.
        .sort((a, b) => Math.round(a.boundingClientRect.top / 24) - Math.round(b.boundingClientRect.top / 24) || a.boundingClientRect.left - b.boundingClientRect.left);
      // A cor da foto do fundo é lida uma vez por leva: os cartões que surgem juntos têm a mesma luz.
      const cena = luzDaCena();
      leva.forEach((x, i) => {
        const el = x.target as HTMLElement;
        const animacao = esperando.get(el);
        esperando.delete(el);
        observador.unobserve(el);
        const atraso = Math.min(i * PASSO, PASSO_MAX);
        if (animacao) {
          animacao.effect?.updateTiming({ delay: atraso });
          animacao.play();
          contagens.push(contar(el, atraso));
        } else {
          luz?.acender(el, atraso, cena);
          // Os números contam quando o conteúdo do cartão aparece.
          contagens.push(contar(el, atraso + LUZ.texto - 150));
        }
      });
    },
    { threshold: [0, VISIVEL, 0.25, 0.5, 1] },
  );
  esperando.forEach((_, el) => observador.observe(el));

  return () => {
    observador.disconnect();
    esperando.forEach((animacao, el) => (animacao ? animacao.cancel() : luz?.soltar(el as HTMLElement)));
    esperando.clear();
    contagens.forEach((parar) => parar());
    luz?.parar();
  };
}
