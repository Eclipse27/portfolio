// Ambient sound, made entirely with the Web Audio API (no audio files to download).
// Wind is filtered noise with slow gusts; clicks make a soft snow crunch; secrets ring a small bell;
// the avalanche is a low rumble. On after the first gesture, and the choice is remembered.

const KEY = 'rp-sound';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let windNodes: AudioNode[] = [];
let on = false;
const listeners = new Set<(v: boolean) => void>();

export function soundWanted() {
  try {
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}
let active = window.frameElement?.id !== 'world-frame';
window.addEventListener('world:leave', () => {
  active = false;
  void ctx?.suspend();
});
window.addEventListener('world:enter', () => {
  active = true;
  setSound(soundWanted());
});
export const soundOn = () => on && ctx?.state === 'running';
export function onSoundChange(fn: (v: boolean) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function ensure() {
  if (ctx) return ctx;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = noise.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    b = 0.985 * b + 0.015 * w;
    d[i] = w * 0.35 + b * 3.5;
  } // pinkish
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (on && active) ctx.resume();
  });
  return ctx;
}

function src(loop = false) {
  const s = ctx!.createBufferSource();
  s.buffer = noise;
  s.loop = loop;
  if (loop) s.loopStart = 0;
  s.loopEnd = noise!.duration;
  return s;
}

// Three independent layers of air. A soft ridge whistle moves across
// the stereo field above low valley gusts, at different rates.
function startWind() {
  const c = ctx!;
  function layer(freq: number, q: number, rate: number, level: number, offset: number) {
    const s = src(true),
      air = c.createBiquadFilter(),
      volume = c.createGain();
    air.type = 'bandpass';
    air.Q.value = q;
    air.frequency.value = freq;
    volume.gain.value = level;
    const pan = c.createStereoPanner();
    function drift(param: AudioParam, hz: number, depth: number) {
      const wave = c.createOscillator(),
        scale = c.createGain();
      wave.frequency.value = hz;
      scale.gain.value = depth;
      wave.connect(scale).connect(param);
      wave.start();
      windNodes.push(wave);
    }
    drift(air.frequency, rate, freq * 0.28);
    drift(volume.gain, rate * 0.64, level * 0.65);
    drift(pan.pan, rate * 0.48, 0.66);
    s.connect(air).connect(volume).connect(pan).connect(master!);
    s.playbackRate.value = 1 - offset * 0.08;
    s.start(0, offset);
    windNodes.push(s);
  }
  layer(210, 0.8, 0.067, 0.26, 0);
  layer(730, 6, 0.11, 0.28, 1.3);
  layer(3200, 1.6, 0.042, 0.055, 2.2);
}

export function setSound(v: boolean) {
  try {
    localStorage.setItem(KEY, v ? '1' : '0');
  } catch {
    /* session only */
  }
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
  const c = ctx,
    t = c.currentTime;
  const s = src();
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1400 + Math.random() * 1600;
  bp.Q.value = 1.4;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.32, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  s.connect(bp).connect(g).connect(master!);
  s.start(t, Math.random() * 3, 0.15);
}

export function bell() {
  if (!on || !ctx) return;
  const c = ctx,
    t = c.currentTime;
  [880, 1318.5, 1760].forEach((f, i) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t + i * 0.09);
    g.gain.linearRampToValueAtTime(0.12, t + i * 0.09 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.09 + 1.4);
    o.connect(g).connect(master!);
    o.start(t + i * 0.09);
    o.stop(t + i * 0.09 + 1.5);
  });
}

export function rumble(seconds = 2.6) {
  if (!on || !ctx) return;
  const c = ctx,
    t = c.currentTime;
  const s = src();
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 220;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1.4, t + 0.35);
  g.gain.setTargetAtTime(0, t + seconds * 0.6, seconds * 0.25);
  s.connect(lp).connect(g).connect(master!);
  s.start(t, 0, seconds + 1);
}

export function thud() {
  if (!on || !ctx) return;
  const c = ctx,
    t = c.currentTime;
  const o = c.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.4);
  const g = c.createGain();
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + 0.55);
}
