// audio.js — tiny WebAudio blips. No asset files, works offline.
// Respects a per-profile mute flag read lazily so toggling takes effect at once.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  // Browsers suspend audio until a user gesture; resume opportunistically.
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.15, delay = 0) {
  const c = ac();
  if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const audio = {
  setMuted(v) { muted = !!v; },
  isMuted() { return muted; },
  // Bright rising two-note chirp for a correct answer.
  correct() { tone(660, 0.12, 'triangle'); tone(880, 0.16, 'triangle', 0.15, 0.09); },
  // Soft low buzz for wrong — never harsh, we don't punish kids.
  wrong() { tone(200, 0.18, 'sawtooth', 0.08); },
  // Little tap for taps/selections.
  tap() { tone(520, 0.05, 'square', 0.06); },
  // Coin ping.
  coin() { tone(990, 0.07, 'square', 0.1); tone(1320, 0.09, 'square', 0.1, 0.05); },
  // Fanfare for level-up / new sticker.
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, i * 0.1));
  },
};
