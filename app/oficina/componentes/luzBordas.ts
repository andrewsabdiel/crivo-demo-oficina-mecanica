/*
 * Luz nas bordas (pedido de 12/12, jeito "volta pela borda" escolhido na prévia do Claude Design):
 * o cartão de vidro fica apagado até um ponto de luz dar a volta no contorno dele; quando a volta
 * fecha, o vidro acende de fora para dentro e o conteúdo aparece em seguida.
 *
 * Um canvas WebGL só, fixo por cima da tela, desenha a luz de todos os cartões que estão acendendo
 * (um contexto por cartão pesaria e esbarraria no limite do navegador). O mesmo relógio apaga e
 * acende o cartão pelas variáveis --luz-vidro e --luz-texto (ver .vidro[data-luz] no CSS).
 *
 * A luz é discreta e tem duas cores: a ponta e o trecho recém-aceso vêm da luz da foto do fundo
 * (luzDaCena), e o resto da borda assenta na cor do tipo do cartão (--cor), quando ele tem uma.
 */

/** Tempos em ms, contados do início de cada cartão. */
export const LUZ = { volta: 820, enche: 700, encheDura: 520, texto: 840, textoDura: 420, some: 1220, someDura: 700 } as const;
const FIM = LUZ.some + LUZ.someDura;
const RAIO_PADRAO = 4;
/** Cartões acendendo ao mesmo tempo. O shader guarda 4 vetores por cartão; o celular tem poucos. */
const MAX_CARTOES = 12;

type Rgb = [number, number, number];

type Item = {
  el: HTMLElement;
  inicio: number;
  tipo: Rgb | null;
  cena: Rgb;
  raio: number;
};

export type LuzBordas = {
  /** Deixa o cartão apagado, esperando a vez dele. */
  apagar(el: HTMLElement): void;
  /** Começa a luz no cartão daqui a `atraso` ms, partindo da cor `cena` (hex). */
  acender(el: HTMLElement, atraso: number, cena: string): void;
  /** Devolve o cartão ao normal, aceso, sem luz. */
  soltar(el: HTMLElement): void;
  /** Para tudo, solta os cartões e tira o canvas. */
  parar(): void;
};

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}";

const frag = (max: number) => `precision highp float;
#define MAXC ${max}
uniform vec2 uRes; uniform float uDpr; uniform int uN;
uniform vec4 uA[MAXC]; uniform vec4 uB[MAXC]; uniform vec4 uC[MAXC]; uniform vec4 uD[MAXC];
const float PI = 3.14159265;
float caixa(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float gauss(float x, float s){ return exp(-x * x / (2.0 * s * s)); }
// Posição ao longo do contorno, em px, no sentido horário a partir do começo da borda de cima.
float perimetro(vec2 p, vec2 b, float r, out float P){
  vec2 c = b - vec2(r); float L1 = 2.0 * c.x; float L2 = 0.5 * PI * r; float L3 = 2.0 * c.y;
  P = 2.0 * L1 + 4.0 * L2 + 2.0 * L3;
  vec2 ap = abs(p); bool emX = ap.x <= c.x; bool emY = ap.y <= c.y;
  if (emX && emY) { if (b.y - ap.y < b.x - ap.x) { emY = false; } else { emX = false; } }
  float s;
  if (emX) { s = p.y > 0.0 ? p.x + c.x : L1 + 2.0 * L2 + L3 + (c.x - p.x); }
  else if (emY) { s = p.x > 0.0 ? L1 + L2 + (c.y - p.y) : 2.0 * L1 + 3.0 * L2 + L3 + (p.y + c.y); }
  else if (p.x > 0.0 && p.y > 0.0) { vec2 v = p - c; s = L1 + r * atan(v.x, v.y); }
  else if (p.x > 0.0) { vec2 v = p - vec2(c.x, -c.y); s = L1 + L2 + L3 + r * atan(-v.y, v.x); }
  else if (p.y < 0.0) { vec2 v = p + c; s = 2.0 * L1 + 2.0 * L2 + L3 + r * atan(-v.x, -v.y); }
  else { vec2 v = p - vec2(-c.x, c.y); s = 2.0 * L1 + 3.0 * L2 + 2.0 * L3 + r * atan(v.y, -v.x); }
  return s;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec3 cor = vec3(0.0);
  for (int i = 0; i < MAXC; i++) {
    if (i >= uN) break;
    vec4 R = uA[i]; vec4 F = uB[i]; vec4 C = uC[i]; vec4 D = uD[i];
    float a = F.x; float f = F.y; float e = F.z; float r0 = F.w;
    vec2 cab = C.xy; vec3 tipo = vec3(C.zw, D.x); vec3 cena = D.yzw;
    vec2 b = R.zw * 0.5; vec2 c = R.xy + b;
    vec2 l = vec2(px.x - c.x, c.y - px.y);
    float r = min(r0, min(b.x, b.y));
    float d = caixa(l, b, r);
    float dc = length(px - cab);
    if (d > 40.0 && dc > 60.0) continue;
    float P; float s = perimetro(l, b, r, P);
    float sr = mod(s - (P - 0.25 * PI * r) + P, P);
    float H = a * P;
    // x: quanto este ponto da borda ficou para trás da ponta da luz.
    float x = H - sr;
    float luz = x >= 0.0 ? max(exp(-x / 130.0), 0.2) : exp(x / 6.0) * 0.8;
    float k = abs(sr - H); k = min(k, P - k);
    vec3 tom = mix(cena, tipo, smoothstep(30.0, 320.0, max(x, 0.0)));
    float vivo = 1.0 - e;
    float fio = 1.0 - smoothstep(0.0, 1.4, abs(d));
    float halo = d > 0.0 ? exp(-d / 9.0) : exp(d / 5.0);
    float ponta = (min(gauss(dc, 4.5) + 0.08 * gauss(dc, 14.0), 0.55) + gauss(k, 30.0) * exp(-abs(d) / 3.0) * 0.25) * (1.0 - f);
    float prof = max(-d, 0.0); float frente = f * (min(b.x, b.y) + 40.0);
    float lavar = (1.0 - smoothstep(frente - 70.0, frente, prof)) * sin(PI * f) * 0.07 * step(d, 0.0);
    cor += (mix(tom, vec3(1.0), 0.3) * fio * 0.42 + tom * halo * 0.16) * luz * vivo;
    cor += mix(cena, vec3(1.0), 0.25) * ponta * vivo * 0.7;
    cor += tipo * lavar * vivo;
  }
  cor = min(cor, vec3(1.0));
  gl_FragColor = vec4(cor, max(cor.r, max(cor.g, cor.b)));
}`;

const lim = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const emEntra = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const sai = (x: number) => 1 - Math.pow(1 - x, 3);
const seno = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;

function hexRgb(hex: string): Rgb {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? [...h].map((x) => x + x).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Cor do tipo do cartão (--cor), já resolvida pelo navegador. Sem --cor, não há tipo. */
function corDoTipo(el: HTMLElement): Rgb | null {
  if (!getComputedStyle(el).getPropertyValue("--cor").trim()) return null;
  const sonda = document.createElement("span");
  sonda.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;color:var(--cor)";
  el.appendChild(sonda);
  const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(getComputedStyle(sonda).color);
  sonda.remove();
  if (!m) return null;
  // A luz é mais clara que o pigmento: o tom da borda leva um pouco de branco.
  return [m[1], m[2], m[3]].map((x) => {
    const v = Number(x) / 255;
    return v + (1 - v) * 0.3;
  }) as Rgb;
}

// Ponto do contorno a s px do começo da borda de cima, no sentido horário (o mesmo do shader).
function noContorno(w: number, h: number, r: number, s: number): [number, number] {
  const cx = w / 2 - r;
  const cy = h / 2 - r;
  const L1 = 2 * cx;
  const L2 = (Math.PI * r) / 2;
  const L3 = 2 * cy;
  const P = 2 * L1 + 4 * L2 + 2 * L3;
  let q = ((s % P) + P) % P;
  const t = () => q / (r || 1);
  if (q < L1) return [r + q, 0];
  q -= L1;
  if (q < L2) return [w - r + r * Math.sin(t()), r - r * Math.cos(t())];
  q -= L2;
  if (q < L3) return [w, r + q];
  q -= L3;
  if (q < L2) return [w - r + r * Math.cos(t()), h - r + r * Math.sin(t())];
  q -= L2;
  if (q < L1) return [w - r - q, h];
  q -= L1;
  if (q < L2) return [r - r * Math.sin(t()), h - r + r * Math.cos(t())];
  q -= L2;
  if (q < L3) return [0, h - r - q];
  q -= L3;
  return [r - r * Math.cos(t()), r - r * Math.sin(t())];
}

function pintar(el: HTMLElement, vidro: number, texto: number) {
  el.style.setProperty("--luz-vidro", vidro.toFixed(3));
  el.style.setProperty("--luz-texto", texto.toFixed(3));
}

function soltarCartao(el: HTMLElement) {
  el.removeAttribute("data-luz");
  el.style.removeProperty("--luz-vidro");
  el.style.removeProperty("--luz-texto");
}

/**
 * Prepara a luz para os cartões de uma tela. O canvas entra em `hospedeiro` (fixo, por cima do
 * conteúdo e por baixo da navbar). Sem WebGL, devolve null e quem chamou segue com a revelação
 * de sempre.
 */
export function criarLuzBordas(hospedeiro: HTMLElement): LuzBordas | null {
  const tela = document.createElement("canvas");
  tela.setAttribute("aria-hidden", "true");
  tela.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10";
  const gl = tela.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;

  const max = Math.max(1, Math.min(MAX_CARTOES, Math.floor((gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) - 4) / 4)));
  const compilar = (tipo: number, fonte: string) => {
    const sh = gl.createShader(tipo);
    if (!sh) throw new Error("shader");
    gl.shaderSource(sh, fonte);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader");
    return sh;
  };
  const prog = gl.createProgram();
  try {
    if (!prog) throw new Error("programa");
    gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, frag(max)));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link");
  } catch (erro) {
    console.warn("luz nas bordas sem WebGL:", (erro as Error).message);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aP = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(aP);
  gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["uRes", "uDpr", "uN", "uA", "uB", "uC", "uD"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const A = new Float32Array(max * 4);
  const B = new Float32Array(max * 4);
  const C = new Float32Array(max * 4);
  const D = new Float32Array(max * 4);
  hospedeiro.appendChild(tela);

  const itens: Item[] = [];
  let raf = 0;
  let limpo = true;
  let perdido = false;
  tela.addEventListener("webglcontextlost", () => {
    perdido = true;
    itens.splice(0).forEach((it) => soltarCartao(it.el));
  });

  const quadro = (agora: number) => {
    raf = 0;
    if (perdido) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.max(1, Math.round(tela.clientWidth * dpr));
    const ch = Math.max(1, Math.round(tela.clientHeight * dpr));
    if (tela.width !== cw || tela.height !== ch) {
      tela.width = cw;
      tela.height = ch;
      limpo = false;
    }

    // Primeiro mede tudo, depois escreve: assim o navegador não refaz o layout a cada cartão.
    const medidas = itens.map((it) => (it.el.isConnected ? it.el.getBoundingClientRect() : null));
    let n = 0;
    for (let i = itens.length - 1; i >= 0; i -= 1) {
      const it = itens[i];
      const caixa = medidas[i];
      const ul = agora - it.inicio;
      if (!caixa || ul >= FIM) {
        soltarCartao(it.el);
        itens.splice(i, 1);
        continue;
      }
      const a = ul <= 0 ? 0 : emEntra(lim(ul / LUZ.volta));
      const f = lim((ul - LUZ.enche) / LUZ.encheDura);
      const e = seno(lim((ul - LUZ.some) / LUZ.someDura));
      pintar(it.el, sai(f), sai(lim((ul - LUZ.texto) / LUZ.textoDura)));
      const fora = caixa.bottom < -40 || caixa.top > window.innerHeight + 40 || caixa.width < 2 || caixa.height < 2;
      if (ul <= 0 || e >= 1 || fora || n >= max) continue;
      const { left: x, top: y, width: w, height: h } = caixa;
      const raio = Math.min(it.raio, w / 2, h / 2);
      const P = 2 * (w - 2 * raio) + 2 * (h - 2 * raio) + 2 * Math.PI * raio;
      const [hx, hy] = noContorno(w, h, raio, P - (Math.PI * raio) / 4 + a * P);
      const tipo = it.tipo ?? it.cena;
      A.set([x, y, w, h], n * 4);
      B.set([a, f, e, raio], n * 4);
      C.set([x + hx, y + hy, tipo[0], tipo[1]], n * 4);
      D.set([tipo[2], it.cena[0], it.cena[1], it.cena[2]], n * 4);
      n += 1;
    }

    gl.viewport(0, 0, cw, ch);
    if (n === 0) {
      if (!limpo) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        limpo = true;
      }
    } else {
      limpo = false;
      gl.uniform2f(u.uRes, cw, ch);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform1i(u.uN, n);
      gl.uniform4fv(u.uA, A);
      gl.uniform4fv(u.uB, B);
      gl.uniform4fv(u.uC, C);
      gl.uniform4fv(u.uD, D);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // Só segue rodando enquanto houver cartão acendendo.
    if (itens.length) raf = requestAnimationFrame(quadro);
    else if (!limpo) raf = requestAnimationFrame(quadro);
  };

  return {
    apagar(el) {
      el.setAttribute("data-luz", "");
      pintar(el, 0, 0);
    },
    acender(el, atraso, cena) {
      if (perdido) return soltarCartao(el);
      el.setAttribute("data-luz", "");
      const raio = parseFloat(getComputedStyle(el).borderTopLeftRadius) || RAIO_PADRAO;
      itens.push({ el, inicio: performance.now() + atraso, tipo: corDoTipo(el), cena: hexRgb(cena), raio });
      if (!raf) raf = requestAnimationFrame(quadro);
    },
    soltar(el) {
      const i = itens.findIndex((it) => it.el === el);
      if (i >= 0) itens.splice(i, 1);
      soltarCartao(el);
    },
    parar() {
      cancelAnimationFrame(raf);
      raf = 0;
      itens.splice(0).forEach((it) => soltarCartao(it.el));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      tela.remove();
    },
  };
}
