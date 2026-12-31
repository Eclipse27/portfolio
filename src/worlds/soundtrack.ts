// One continuous sound bed. Time the short transients to the actual reveal,
// including on slow connections where the opaque frame may last longer.
export function crossingSound(ice: boolean) {
  const c = new AudioContext();
  void c.resume();
  const bus = c.createGain();
  bus.gain.value = 0.52;
  bus.connect(c.destination);
  const noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const start = c.currentTime;
  const bed = c.createBufferSource(),
    sweep = c.createBiquadFilter(),
    air = c.createGain();
  bed.buffer = noise;
  bed.loop = true;
  sweep.type = 'bandpass';
  sweep.Q.value = ice ? 1.4 : 3.5;
  sweep.frequency.setValueAtTime(ice ? 600 : 130, start);
  sweep.frequency.exponentialRampToValueAtTime(ice ? 3600 : 2100, start + 1.85);
  air.gain.setValueAtTime(0, start);
  air.gain.linearRampToValueAtTime(ice ? 0.26 : 0.36, start + 0.32);
  bed.connect(sweep).connect(air).connect(bus);
  bed.start();
  function hit(when: number, freq: number, duration: number, level: number, ring = false) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(level, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    g.connect(bus);
    if (ring) {
      const osc = c.createOscillator();
      osc.type = ice ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, when);
      osc.frequency.exponentialRampToValueAtTime(freq * (ice ? 0.95 : 0.53), when + duration);
      osc.connect(g);
      osc.start(when);
      osc.stop(when + duration);
    } else {
      const s = c.createBufferSource(),
        bp = c.createBiquadFilter();
      s.buffer = noise;
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = ice ? 1 : 3;
      s.connect(bp).connect(g);
      s.start(when, Math.random(), duration);
    }
  }
  for (let i = 0; i < 52; i++) {
    const t = i / 52;
    hit(
      start + 1.76 * t,
      ice ? 850 + Math.random() * 5200 : 160 + t * t * 1700,
      ice ? 0.04 + Math.random() * 0.16 : 0.055,
      0.09 + t * 0.08,
      !ice || i % 9 === 0,
    );
  }
  let cracked = false,
    broken = false,
    off = false;
  function frame(t: number) {
    if (off) return;
    const now = c.currentTime;
    if (t >= 1 && !cracked) {
      cracked = true;
      sweep.frequency.cancelScheduledValues(now);
      sweep.frequency.setTargetAtTime(ice ? 1350 : 360, now, 0.54);
      hit(now, ice ? 195 : 92, 0.8, 0.48);
      for (let i = 0; i < 25; i++) {
        hit(
          now + i * 0.04,
          ice ? 400 + Math.random() * 3700 : 2300 - i * 74,
          0.08 + Math.random() * 0.19,
          ice ? 0.36 : 0.1,
          !ice,
        );
      }
    }
    if (t >= 1.48 && !broken) {
      broken = true;
      hit(now, ice ? 490 : 170, 0.65, 0.82);
      hit(now, ice ? 3400 : 3700, 0.55, 0.37);
      for (let i = 0; i < 46; i++)
        hit(
          now + Math.random() * 0.9,
          ice ? 1300 + Math.random() * 5100 : 140 + Math.random() * 460,
          0.12 + Math.random() * 0.42,
          0.06,
          i % 3 === 0,
        );
      sweep.frequency.setTargetAtTime(ice ? 600 : 105, now, 0.4);
    }
  }
  function end() {
    if (off) return;
    off = true;
    bus.gain.setTargetAtTime(0, c.currentTime, 0.04);
    setTimeout(() => void c.close(), 200);
  }
  return { frame, end };
}
