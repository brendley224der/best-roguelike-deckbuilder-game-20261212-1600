// Tiny WebAudio synth: card snaps, hits, coins, victory. No audio files.
let ctx = null;
let muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.12, 260),
  hit: () => { tone(160, 0.16, 'sawtooth', 0.18, -90); tone(90, 0.2, 'square', 0.1, -40); },
  block: () => tone(320, 0.14, 'triangle', 0.16, -60),
  hurt: () => tone(220, 0.22, 'sawtooth', 0.16, -130),
  coin: () => { tone(1180, 0.09, 'sine', 0.14); tone(1560, 0.14, 'sine', 0.14, 0, 0.07); },
  heal: () => { tone(520, 0.18, 'sine', 0.13, 180); tone(780, 0.22, 'sine', 0.11, 120, 0.1); },
  power: () => { tone(392, 0.2, 'triangle', 0.15); tone(587, 0.24, 'triangle', 0.15, 0, 0.1); },
  die: () => tone(300, 0.4, 'sawtooth', 0.14, -240),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.16, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.15, 0, i * 0.16)),
  turn: () => tone(440, 0.1, 'triangle', 0.1, 80),
};
