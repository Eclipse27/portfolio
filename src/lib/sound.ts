// Ambient sound, made entirely with the Web Audio API (no audio files to download).
// Wind is filtered noise with slow gusts; clicks make a soft snow crunch; secrets ring a small bell;
// the avalanche is a low rumble. Off by default, and the choice is remembered.

const KEY = 'rp-sound';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let windNodes: AudioNode[] = [];
let on = false;
const listeners = new Set<(v: boolean) => void>();

export const soundWanted = () => localStorage.getItem(KEY) === '1';
export const soundOn = () => on;
export function onSoundChange(fn: (v: boolean) => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = noise.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.985 * b + 0.015 * w; d[i] = w * 0.35 + b * 3.5; } // pinkish
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
  return ctx;
}

function src(loop = false) {
  const s = ctx!.createBufferSource();
  s.buffer = noise; s.loop = loop;
  if (loop) s.loopStart = 0; s.loopEnd = noise!.duration;
  return s;
}

function startWind() {
  const c = ctx!;
  const s = src(true);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.7;
  const g = c.createGain(); g.gain.value = 0.22;
  // slow gusts: two LFOs on the filter and the volume
  const lfo1 = c.createOscillator(); lfo1.frequency.value = 0.07; const d1 = c.createGain(); d1.gain.value = 260;
  const lfo2 = c.createOscillator(); lfo2.frequency.value = 0.11; const d2 = c.createGain(); d2.gain.value = 0.1;
  lfo1.connect(d1).connect(bp.frequency); lfo2.connect(d2).connect(g.gain);
  const low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 160;
  const lg = c.createGain(); lg.gain.value = 0.25;
  s.connect(bp).connect(g).connect(master!);
  s.connect(low).connect(lg).connect(master!);
  s.start(); lfo1.start(); lfo2.start();
  windNodes = [s, lfo1, lfo2];
}

export function setSound(v: boolean) {
  localStorage.setItem(KEY, v ? '1' : '0');
  if (v) {
    const c = ensure();
    c.resume();
    if (!windNodes.length) startWind();
    master!.gain.cancelScheduledValues(c.currentTime);
    master!.gain.setTargetAtTime(0.5, c.currentTime, 0.8);
  } else if (ctx && master) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  }
  on = v;
  listeners.forEach((fn) => fn(v));
}

/* One-shot effects. They do nothing while sound is off. */
export function crunch() {
  if (!on || !ctx) return;
  const c = ctx, t = c.currentTime;
  const s = src(); const bp = c.createBiquadFilter(); bp.type = 'bandpass';
  bp.frequency.value = 1400 + Math.random() * 1600; bp.Q.value = 1.4;
  const g = c.createGain(); g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.5, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  s.connect(bp).connect(g).connect(master!); s.start(t, Math.random() * 3, 0.15);
}

export function bell() {
  if (!on || !ctx) return;
  const c = ctx, t = c.currentTime;
  [880, 1318.5, 1760].forEach((f, i) => {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const g = c.createGain(); g.gain.setValueAtTime(0, t + i * 0.09);
    g.gain.linearRampToValueAtTime(0.12, t + i * 0.09 + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.09 + 1.4);
    o.connect(g).connect(master!); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 1.5);
  });
}

export function rumble(seconds = 2.6) {
  if (!on || !ctx) return;
  const c = ctx, t = c.currentTime;
  const s = src(); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
  const g = c.createGain(); g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1.4, t + 0.35); g.gain.setTargetAtTime(0, t + seconds * 0.6, seconds * 0.25);
  s.connect(lp).connect(g).connect(master!); s.start(t, 0, seconds + 1);
}

export function thud() {
  if (!on || !ctx) return;
  const c = ctx, t = c.currentTime;
  const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.4);
  const g = c.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  o.connect(g).connect(master!); o.start(t); o.stop(t + 0.55);
}
