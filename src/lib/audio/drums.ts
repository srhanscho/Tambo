"use client";
// Sintetizador de percusión caribe con Web Audio. Sin archivos de audio: todo se genera en el navegador.

export type Voice = "tambora" | "alegre" | "llamador" | "guache";
export const VOICES: Voice[] = ["tambora", "alegre", "llamador", "guache"];
export const VOICE_LABEL: Record<Voice, string> = {
  tambora: "Tambora",
  alegre: "Tambor alegre",
  llamador: "Llamador",
  guache: "Guache",
};

export type Pattern = {
  bpm: number;
  steps: number; // semicorcheas por compás
  bars: number;
  hits: Record<Voice, number[]>; // índices de paso con golpe
  melody?: (number | null)[]; // grados de la escala pentatónica por paso
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
// Salida de los golpes: el master, o el bus de la reproducción que se está programando.
let out: AudioNode | null = null;
// Cada reproducción va a su propio bus para poder callarla aunque sus notas ya estén programadas.
const buses = new Set<GainNode>();

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const ch = noise.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function membrane(t: number, f0: number, f1: number, decay: number, gain: number, noiseAmt = 0.3) {
  const c = audio()!;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f1, t + decay * 0.6);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + decay);
  osc.connect(g).connect((out ?? master)!);
  osc.start(t);
  osc.stop(t + decay + 0.05);
  if (noiseAmt > 0) {
    const n = c.createBufferSource();
    n.buffer = noise;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f0 * 4;
    const ng = c.createGain();
    ng.gain.setValueAtTime(gain * noiseAmt, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    n.connect(bp).connect(ng).connect((out ?? master)!);
    n.start(t);
    n.stop(t + 0.1);
  }
}

function shaker(t: number, gain: number) {
  const c = audio()!;
  const n = c.createBufferSource();
  n.buffer = noise;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 6500;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  n.connect(hp).connect(g).connect((out ?? master)!);
  n.start(t);
  n.stop(t + 0.1);
}

const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
function gaita(t: number, degree: number, dur: number) {
  const c = audio()!;
  const f = 392 * Math.pow(2, PENTA[degree % PENTA.length] / 12); // Sol, como una gaita hembra
  const osc = c.createOscillator();
  const vib = c.createOscillator();
  const vibG = c.createGain();
  const g = c.createGain();
  const lp = c.createBiquadFilter();
  osc.type = "triangle";
  osc.frequency.value = f;
  vib.frequency.value = 5.5;
  vibG.gain.value = 4;
  vib.connect(vibG).connect(osc.frequency);
  lp.type = "lowpass";
  lp.frequency.value = 2400;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.16, t + 0.03);
  g.gain.setValueAtTime(0.14, t + dur * 0.8);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(lp).connect(g).connect((out ?? master)!);
  osc.start(t);
  vib.start(t);
  osc.stop(t + dur + 0.05);
  vib.stop(t + dur + 0.05);
}

export function hit(voice: Voice, when = 0, accent = 1) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + when;
  switch (voice) {
    case "tambora":
      return membrane(t, 120, 55, 0.45, 0.9 * accent, 0.15);
    case "alegre":
      return membrane(t, 260, 190, 0.22, 0.6 * accent, 0.4);
    case "llamador":
      return membrane(t, 420, 330, 0.12, 0.45 * accent, 0.5);
    case "guache":
      return shaker(t, 0.18 * accent);
  }
}

/** Un golpe de donación: tambora + alegre, más fuerte si el aporte es mayor. */
export function donationHit(amountUsd = 25) {
  const a = Math.min(1.3, 0.6 + amountUsd / 200);
  hit("tambora", 0, a);
  hit("alegre", 0.02, a);
  hit("llamador", 0.18, a * 0.8);
}

let stopFlag = 0;
export function stopAll() {
  stopFlag++;
  if (!ctx) return;
  // Web Audio ya tiene programadas las notas que faltan: se apaga y se suelta el bus de cada reproducción.
  for (const bus of buses) {
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    setTimeout(() => bus.disconnect(), 150);
  }
  buses.clear();
}

/** Reproduce un patrón. onStep se llama en cada semicorchea (para animar). */
export function play(p: Pattern, onStep?: (step: number) => void): Promise<void> {
  const c = audio();
  if (!c) return Promise.resolve();
  const my = ++stopFlag;
  const stepDur = 60 / p.bpm / 4;
  const total = p.steps * p.bars;
  const t0 = 0.05;
  const bus = c.createGain();
  bus.connect(master!);
  buses.add(bus);
  out = bus;
  for (let i = 0; i < total; i++) {
    const s = i % p.steps;
    const when = t0 + i * stepDur;
    for (const v of VOICES) if (p.hits[v].includes(s)) hit(v, when, s % 4 === 0 ? 1 : 0.8);
    const deg = p.melody?.[i % p.melody.length];
    if (deg !== null && deg !== undefined) gaita(c.currentTime + when, deg, stepDur * 1.9);
  }
  out = null;
  setTimeout(() => {
    if (buses.delete(bus)) bus.disconnect();
  }, (t0 + total * stepDur + 1) * 1000);
  return new Promise((resolve) => {
    let i = 0;
    const start = performance.now() + t0 * 1000;
    const tick = () => {
      if (my !== stopFlag) return resolve();
      const elapsed = (performance.now() - start) / 1000;
      const idx = Math.floor(elapsed / stepDur);
      if (idx >= total) {
        onStep?.(-1);
        return resolve();
      }
      if (idx >= i) {
        onStep?.(idx % p.steps);
        i = idx + 1;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

export const CUMBIA: Pattern = {
  bpm: 96,
  steps: 16,
  bars: 2,
  hits: {
    tambora: [0, 8],
    alegre: [0, 3, 6, 8, 11, 14],
    llamador: [2, 6, 10, 14],
    guache: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15],
  },
};

export const MAPALE: Pattern = {
  bpm: 150,
  steps: 16,
  bars: 2,
  hits: {
    tambora: [0, 4, 8, 12],
    alegre: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15],
    llamador: [2, 6, 10, 14],
    guache: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  },
};

/** "La canción del proyecto": cumbia con melodía de gaita, cuando se completan todos los hitos. */
export const CANCION: Pattern = {
  ...CUMBIA,
  bars: 4,
  melody: [4, null, 3, null, 2, null, 3, 4, null, 4, null, 2, 1, null, 0, null, 2, null, 3, null, 4, null, 5, 4, null, 3, null, 2, 1, null, 2, null],
};

/** Ritmo de un hito liberado: cumbia para el 1 y el 3, mapalé para el 2. */
export const milestonePattern = (i: number) => (i === 1 ? MAPALE : CUMBIA);
