"use client";

/**
 * Programmatic SFX — no asset files, all generated via Web Audio API +
 * SpeechSynthesis. Safe to import anywhere on the client; each function is a
 * no-op on the server or if the browser blocks audio.
 */

type Ctx = AudioContext;

let ctx: Ctx | null = null;
function ac(): Ctx | null {
  if (typeof window === "undefined") return null;
  if (ctx && ctx.state !== "closed") return ctx;
  const W = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  const Ctor = W.AudioContext ?? W.webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  return ctx;
}

function ensureRunning(c: Ctx) {
  if (c.state === "suspended") {
    void c.resume();
  }
}

function tone(opts: {
  freq: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  startAt?: number;
  glideTo?: number;
}) {
  const c = ac();
  if (!c) return;
  ensureRunning(c);
  const start = c.currentTime + (opts.startAt ?? 0);
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = opts.type ?? "sine";
  o.frequency.setValueAtTime(opts.freq, start);
  if (opts.glideTo) {
    o.frequency.exponentialRampToValueAtTime(
      Math.max(40, opts.glideTo),
      start + opts.duration,
    );
  }
  const peak = opts.gain ?? 0.18;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, start + opts.duration);
  o.connect(g).connect(c.destination);
  o.start(start);
  o.stop(start + opts.duration + 0.05);
}

/** A 3-stage red-alert klaxon. ~1s. */
export function playKlaxon() {
  const c = ac();
  if (!c) return;
  ensureRunning(c);
  for (let i = 0; i < 3; i++) {
    const t0 = i * 0.34;
    tone({ freq: 880, duration: 0.18, type: "square", gain: 0.22, startAt: t0 });
    tone({
      freq: 440,
      duration: 0.18,
      type: "square",
      gain: 0.22,
      startAt: t0 + 0.16,
    });
  }
}

/** Bright two-note "ka-ching" cash-register chime. */
export function playKaching() {
  tone({ freq: 880, duration: 0.18, type: "triangle", gain: 0.22 });
  tone({
    freq: 1320,
    duration: 0.32,
    type: "triangle",
    gain: 0.22,
    startAt: 0.06,
  });
}

/** Tiny one-shot UI chime. ~250ms. */
export function playChime() {
  tone({ freq: 1175, duration: 0.18, type: "sine", gain: 0.14 });
  tone({
    freq: 1568,
    duration: 0.22,
    type: "sine",
    gain: 0.12,
    startAt: 0.07,
  });
}

/** Low descending growl-ish noise blast. */
export function playGrowl() {
  tone({
    freq: 220,
    glideTo: 70,
    duration: 0.6,
    type: "sawtooth",
    gain: 0.22,
  });
  tone({
    freq: 110,
    glideTo: 50,
    duration: 0.6,
    type: "square",
    gain: 0.18,
    startAt: 0.05,
  });
}

/** Camera-shutter-ish click. */
export function playShutter() {
  tone({ freq: 1800, duration: 0.04, type: "square", gain: 0.18 });
  tone({
    freq: 320,
    duration: 0.08,
    type: "square",
    gain: 0.14,
    startAt: 0.05,
  });
}

/** Soft mysterious "ding" for hidden modals. */
export function playSecret() {
  tone({ freq: 988, duration: 0.4, type: "sine", gain: 0.14 });
  tone({
    freq: 1318,
    duration: 0.55,
    type: "sine",
    gain: 0.12,
    startAt: 0.12,
  });
}

/**
 * SpeechSynthesis-driven shouty quote. Not all browsers ship a British male
 * voice but we try to pick something gravelly. Falls back gracefully.
 */
export function speak(
  text: string,
  opts: { rate?: number; pitch?: number; volume?: number; voiceHint?: string } = {},
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = opts.rate ?? 1.0;
    u.pitch = opts.pitch ?? 1.0;
    u.volume = opts.volume ?? 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length && opts.voiceHint) {
      const hint = opts.voiceHint.toLowerCase();
      const match =
        voices.find((v) => v.name.toLowerCase().includes(hint)) ??
        voices.find((v) => v.lang.toLowerCase().includes(hint));
      if (match) u.voice = match;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    /* no-op */
  }
}
