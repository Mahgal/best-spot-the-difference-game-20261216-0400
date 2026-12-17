// WebAudio-synthesised sounds only — no audio files, no network.
let ctx = null;
let muted = false;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.16, delay = 0, glideTo = null) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
export const sfx = {
  find(streak) { // chime pitch rises with the streak
    const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, 0.28, 'sine', 0.18);
    tone(base * 1.5, 0.34, 'sine', 0.12, 0.06);
    tone(base * 2, 0.4, 'triangle', 0.08, 0.12);
  },
  wrong() { tone(150, 0.22, 'square', 0.07, 0, 95); },
  hint() { tone(1180, 0.3, 'sine', 0.08, 0, 1560); tone(1560, 0.36, 'sine', 0.06, 0.1); },
  tick() { tone(1250, 0.05, 'square', 0.025); },
  complete() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.42, 'triangle', 0.15, i * 0.11)); },
  timeUp() { [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, i * 0.16)); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
