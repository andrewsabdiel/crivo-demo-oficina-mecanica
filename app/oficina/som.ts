/**
 * Sons da demonstração, todos gerados no navegador com Web Audio (sem arquivos de áudio).
 * O navegador só deixa tocar depois do primeiro clique da pessoa; antes disso tudo é ignorado.
 *
 * A partida é a de um carro de corrida híbrido moderno: toque digital do botão de partida,
 * o sistema elétrico subindo de giro, o motor pegando com ronco encorpado e uma acelerada
 * com assobio de turbo, alívio de pressão e estalos no escapamento.
 *
 * - clique: toque seco de botão;
 * - bipe: rádio de equipe, nas ações que mandam algo ao cliente;
 * - sucesso: dois tons subindo, quando o cliente aprova;
 * - pronto: uma acelerada curta quando o carro sai do serviço.
 */

type Motor = {
  osc: OscillatorNode[];
  mult: number[];
  lfo: OscillatorNode;
  lp: BiquadFilterNode;
  turbo: OscillatorNode;
  turboG: GainNode;
  g: GainNode;
};

/** Efeitos sonoros desligados por enquanto (pedido do responsável em 08/12). O motor fica pronto para voltar. */
export const SONS_ATIVOS = false;

export type NomeSom = "clique" | "bipe" | "sucesso" | "pronto";

const MARCHA_LENTA = 52;

/** Segura o parâmetro no valor que ele teria em `t` (o Firefox não tem cancelAndHoldAtTime). */
function segurar(p: AudioParam, t: number) {
  if (typeof p.cancelAndHoldAtTime === "function") p.cancelAndHoldAtTime(t);
  else {
    p.cancelScheduledValues(t);
    p.setValueAtTime(p.value, t);
  }
}

export class Som {
  private ac: BaseAudioContext | null;
  private mestre: GainNode | null = null;
  private mot: Motor | null = null;
  private curva: Float32Array<ArrayBuffer> | null = null;
  private readonly offline: boolean;
  ligado = true;

  /** `ac` só para gravar uma amostra (OfflineAudioContext); no site o contexto nasce no primeiro clique. */
  constructor(ac?: BaseAudioContext) {
    this.ac = ac ?? null;
    this.offline = Boolean(ac);
    if (ac) this.montarMestre(ac);
  }

  private montarMestre(ac: BaseAudioContext) {
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.mestre = ac.createGain();
    this.mestre.gain.value = 1.7;
    this.mestre.connect(comp);
    comp.connect(ac.destination);
  }

  private audio(): BaseAudioContext | null {
    if (!this.ligado) return null;
    if (this.offline) return this.ac;
    if (typeof window === "undefined") return null;
    if (!this.ac) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ac = new AC();
      this.montarMestre(this.ac);
    }
    const ac = this.ac as AudioContext;
    if (ac.state === "suspended") void ac.resume();
    return ac;
  }

  private ruido(ac: BaseAudioContext, seg: number): AudioBufferSourceNode {
    const n = Math.max(1, Math.floor(ac.sampleRate * seg));
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource();
    s.buffer = buf;
    return s;
  }

  /** Rajada curta de ruído filtrado: estalo, sopro ou baque, conforme o filtro. */
  private rajada(t: number, seg: number, tipo: BiquadFilterType, freq: number, vol: number, q = 1) {
    const ac = this.ac;
    if (!ac || !this.mestre) return;
    const s = this.ruido(ac, seg);
    const f = ac.createBiquadFilter();
    f.type = tipo;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seg);
    s.connect(f);
    f.connect(g);
    g.connect(this.mestre);
    s.start(t);
    s.stop(t + seg + 0.02);
  }

  private tom(freq: number, ini: number, dur: number, tipo: OscillatorType = "sine", vol = 0.15, ate?: number) {
    const ac = this.audio();
    if (!ac || !this.mestre) return;
    const t = ac.currentTime + ini;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.mestre);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  tocar(nome: NomeSom) {
    if (nome === "clique") this.clique();
    else if (nome === "bipe") {
      this.tom(1046, 0, 0.09, "square", 0.02);
      this.tom(1568, 0.11, 0.14, "square", 0.02);
    } else if (nome === "sucesso") {
      this.tom(784, 0, 0.18, "sine", 0.06);
      this.tom(1175, 0.12, 0.32, "sine", 0.06);
    } else if (nome === "pronto") {
      this.motor(false);
      this.acelerar(0.25, 0.7);
      if (!this.offline) window.setTimeout(() => this.sumir(1.2), 2000);
    }
  }

  clique() {
    const ac = this.audio();
    if (!ac) return;
    this.rajada(ac.currentTime, 0.04, "bandpass", 2600, 0.08, 1.2);
  }

  // ------------------------------------------------------------------ motor

  /** Distorção suave (tanh): dá corpo e aspereza de escapamento ao ronco. */
  private distorcao(): Float32Array<ArrayBuffer> {
    if (!this.curva) {
      const n = 1024;
      this.curva = new Float32Array(new ArrayBuffer(n * 4));
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 - 1;
        this.curva[i] = Math.tanh(2.6 * x);
      }
    }
    return this.curva;
  }

  private montarMotor(ac: BaseAudioContext, t: number): Motor {
    const mult = [1, 1.006, 0.5, 2];
    const tipos: OscillatorType[] = ["sawtooth", "sawtooth", "square", "sawtooth"];
    const vols = [0.5, 0.45, 0.4, 0.16];
    const mix = ac.createGain();
    const osc = mult.map((_, i) => {
      const o = ac.createOscillator();
      o.type = tipos[i];
      const g = ac.createGain();
      g.gain.value = vols[i];
      o.connect(g);
      g.connect(mix);
      return o;
    });
    const sh = ac.createWaveShaper();
    sh.curve = this.distorcao();
    sh.oversample = "2x";
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 2.5;
    // "Borbulhar" do escapamento: a amplitude pulsa na metade da frequência de explosão.
    const am = ac.createGain();
    am.gain.value = 0.62;
    const lfo = ac.createOscillator();
    lfo.type = "sine";
    const lfoG = ac.createGain();
    lfoG.gain.value = 0.36;
    lfo.connect(lfoG);
    lfoG.connect(am.gain);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    mix.connect(sh);
    sh.connect(lp);
    lp.connect(am);
    am.connect(g);
    g.connect(this.mestre!);

    const turbo = ac.createOscillator();
    turbo.type = "sine";
    const turboG = ac.createGain();
    turboG.gain.setValueAtTime(0.0001, t);
    turbo.connect(turboG);
    turboG.connect(this.mestre!);

    const m: Motor = { osc, mult, lfo, lp, turbo, turboG, g };
    this.giro(m, MARCHA_LENTA, t, true);
    [...osc, lfo, turbo].forEach((x) => x.start(t));
    return m;
  }

  /** Leva o motor a `hz` (frequência de explosão) até o instante `t`. */
  private giro(m: Motor, hz: number, t: number, ja = false) {
    const marcar = (p: AudioParam, v: number) => (ja ? p.setValueAtTime(v, t) : p.linearRampToValueAtTime(v, t));
    m.osc.forEach((o, i) => marcar(o.frequency, hz * m.mult[i]));
    marcar(m.lfo.frequency, hz / 2);
    marcar(m.lp.frequency, Math.min(5200, Math.max(320, hz * 9)));
    marcar(m.turbo.frequency, Math.min(7200, 1600 + hz * 24));
  }

  /** Interrompe o que estava programado a partir de `t`, segurando o valor que cada parâmetro teria ali. */
  private soltar(m: Motor, t: number) {
    const params = [...m.osc.map((o) => o.frequency), m.lfo.frequency, m.lp.frequency, m.turbo.frequency, m.g.gain, m.turboG.gain];
    params.forEach((p) => segurar(p, t));
  }

  /**
   * Liga o motor. Com partida: toque do botão, sistema elétrico subindo, arranque, o motor
   * pega com um pico de giro e faz uma acelerada antes de assentar na marcha lenta.
   */
  motor(comPartida: boolean) {
    const ac = this.audio();
    if (!ac || !this.mestre) return;
    this.parar(0);
    const t = ac.currentTime;

    if (!comPartida) {
      const m = this.montarMotor(ac, t);
      m.g.gain.exponentialRampToValueAtTime(0.16, t + 0.25);
      this.mot = m;
      return;
    }

    // 1. Botão de partida: clique e toque digital de dois tons.
    this.rajada(t, 0.03, "bandpass", 3200, 0.3, 1.5);
    this.tom(1318.5, 0, 0.5, "sine", 0.16);
    this.tom(1975.5, 0.09, 0.62, "sine", 0.12);

    // 2. Sistema elétrico (o motor híbrido) subindo de giro.
    const eletrico = (tipo: OscillatorType, de: number, ate: number, vol: number) => {
      const o = ac.createOscillator();
      o.type = tipo;
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 3200;
      const g = ac.createGain();
      o.frequency.setValueAtTime(de, t + 0.18);
      o.frequency.exponentialRampToValueAtTime(ate, t + 1.05);
      g.gain.setValueAtTime(0.0001, t + 0.18);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.95);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
      o.connect(f);
      f.connect(g);
      g.connect(this.mestre!);
      o.start(t + 0.18);
      o.stop(t + 1.3);
    };
    eletrico("triangle", 180, 1650, 0.16);
    eletrico("sine", 360, 3300, 0.05);

    // 3. Arranque curto.
    for (let i = 0; i < 4; i++) this.rajada(t + 0.72 + i * 0.075, 0.05, "bandpass", 820, 0.3, 2);

    // 4. O motor pega: baque grave, pico de giro e assenta.
    const pega = t + 1.05;
    this.rajada(pega, 0.18, "lowpass", 160, 0.4, 0.7);
    const m = this.montarMotor(ac, pega);
    m.osc.forEach((o, i) => o.frequency.setValueAtTime(30 * m.mult[i], pega));
    this.giro(m, 150, pega + 0.22);
    this.giro(m, MARCHA_LENTA + 8, pega + 0.9);
    m.g.gain.setValueAtTime(0.0001, pega);
    m.g.gain.exponentialRampToValueAtTime(0.28, pega + 0.05);
    m.g.gain.linearRampToValueAtTime(0.17, pega + 0.9);
    this.mot = m;

    // 5. Uma acelerada de quem acabou de ligar o carro.
    this.acelerar(pega + 1.05 - ac.currentTime, 1, true);
  }

  /**
   * Acelerada: o giro sobe rápido com o assobio do turbo, solta com o alívio de pressão e
   * alguns estalos no escapamento. `daqui` em segundos; `forca` de 0 a 1.
   */
  acelerar(daqui = 0, forca = 1, emSeguida = false) {
    const m = this.mot;
    const ac = this.ac;
    if (!m || !ac) return;
    const t = ac.currentTime + daqui;
    // Logo depois da partida a programação anterior já terminou: basta continuar dela.
    if (emSeguida) {
      this.giro(m, MARCHA_LENTA + 8, t);
      m.g.gain.setValueAtTime(0.17, t);
      m.turboG.gain.setValueAtTime(0.0001, t);
    } else this.soltar(m, t);
    const topo = 120 + 120 * forca;
    this.giro(m, topo, t + 0.34);
    this.giro(m, topo * 0.96, t + 0.46);
    this.giro(m, MARCHA_LENTA + 4, t + 1.35);
    m.g.gain.linearRampToValueAtTime(0.26 + 0.08 * forca, t + 0.3);
    m.g.gain.linearRampToValueAtTime(0.15, t + 1.4);
    m.turboG.gain.exponentialRampToValueAtTime(0.012 * forca + 0.002, t + 0.4);
    m.turboG.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);

    // Alívio de pressão do turbo ("psss") e estalos na desaceleração.
    const solta = t + 0.48;
    this.rajada(solta, 0.38, "highpass", 2400, 0.1 * forca + 0.02, 0.6);
    const estalos = Math.round(3 + 4 * forca);
    let quando = solta + 0.08;
    for (let i = 0; i < estalos; i++) {
      quando += 0.04 + Math.random() * 0.09;
      this.rajada(quando, 0.025, "bandpass", 1200 + Math.random() * 1600, 0.16 + Math.random() * 0.12, 1.4);
    }
  }

  sumir(seg: number) {
    const m = this.mot;
    if (!m || !this.ac) return;
    const t = this.ac.currentTime;
    segurar(m.g.gain, t);
    m.g.gain.exponentialRampToValueAtTime(0.0001, t + seg);
    this.parar(seg + 0.1);
  }

  /** O motor perde a rotação e apaga, o sistema elétrico desce e soa o toque de desligar. */
  desligar() {
    if (!this.mot) this.motor(false);
    const m = this.mot;
    const ac = this.ac;
    if (!m || !ac) return;
    const t = ac.currentTime + 0.25;
    this.soltar(m, t);
    this.giro(m, 16, t + 1.6);
    m.g.gain.linearRampToValueAtTime(0.2, t + 0.3);
    m.g.gain.linearRampToValueAtTime(0.06, t + 1.3);
    m.g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    this.parar(2.2);
    this.rajada(t + 1.75, 0.2, "lowpass", 140, 0.3, 0.7);
    this.tom(1500, 0.35, 1.2, "triangle", 0.1, 140);
    this.tom(1318.5, 1.9, 0.45, "sine", 0.14);
    this.tom(880, 2.02, 0.7, "sine", 0.12);
  }

  parar(seg: number) {
    const m = this.mot;
    if (!m || !this.ac) return;
    const t = this.ac.currentTime + seg;
    [...m.osc, m.lfo, m.turbo].forEach((x) => {
      try {
        x.stop(t);
      } catch {
        // já parado
      }
    });
    this.mot = null;
  }

  fechar() {
    this.parar(0);
    if (!this.offline) void (this.ac as AudioContext | null)?.close();
    this.ac = null;
  }
}
