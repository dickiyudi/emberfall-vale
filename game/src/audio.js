// Emberfall Vale — synthesised WebAudio: wind, chimes, hoofbeats, beacon bells.
// No audio files, no network: every sound is generated.

let ctx = null;
let muted = false;
let musicTimer = 0;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  pickup()  { tone(880, 0.18, 'sine', 0.07); tone(1320, 0.22, 'sine', 0.05, null, 0.07); },
  petal()   { tone(1174, 0.3, 'triangle', 0.06); tone(1568, 0.35, 'triangle', 0.04, null, 0.09); },
  chest()   { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, null, i * 0.09)); },
  talk()    { tone(660, 0.12, 'triangle', 0.05); },
  hurt()    { tone(220, 0.25, 'sawtooth', 0.05, 140); },
  pulse()   { tone(392, 0.5, 'sine', 0.09, 784); },
  hoof()    { tone(90, 0.09, 'sine', 0.05, 60); },
  step()    { tone(140, 0.06, 'sine', 0.02, 100); },
  beacon()  { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 1.1, 'sine', 0.08, null, i * 0.13)); },
  win()     { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.7, 'triangle', 0.08, null, i * 0.16)); },
};

// Gentle pentatonic plucks over a soft pad, sparse enough to stay calm.
const SCALE = [262, 294, 330, 392, 440, 523, 587];
export function updateMusic(dt, rng) {
  if (!ctx || muted) return;
  musicTimer -= dt;
  if (musicTimer <= 0) {
    musicTimer = 1.6 + rng() * 2.4;
    const f = SCALE[Math.floor(rng() * SCALE.length)];
    tone(f, 1.8, 'triangle', 0.028);
    if (rng() < 0.4) tone(f / 2, 2.6, 'sine', 0.02);
  }
}
