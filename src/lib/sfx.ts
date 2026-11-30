"use client";

// Piccoli suoni di gioco generati sul dispositivo (Web Audio): nessun file, nessuna rete.

let ctx: AudioContext | null = null;

function audio() {
  if (typeof window === "undefined") return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = "sine", volume = 0.12) {
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime + start);
  gain.gain.setValueAtTime(0, a.currentTime + start);
  gain.gain.linearRampToValueAtTime(volume, a.currentTime + start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(a.currentTime + start);
  osc.stop(a.currentTime + start + duration + 0.02);
}

/** Una nota musicale (per la pianola e le melodie). */
export function playNote(freq: number, duration = 0.45) {
  tone(freq, 0, duration, "triangle", 0.16);
  tone(freq * 2, 0, duration * 0.6, "sine", 0.04);
}

export const sfx = {
  tap: () => tone(520, 0, 0.06, "triangle", 0.06),
  good: () => { tone(660, 0, 0.12); tone(880, 0.09, 0.18); },
  miss: () => tone(220, 0, 0.16, "triangle", 0.07),
  pop: () => { tone(900, 0, 0.05, "square", 0.05); tone(300, 0.03, 0.08, "triangle", 0.08); },
  flip: () => tone(420, 0, 0.05, "triangle", 0.05),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25)),
};
