import { useEffect, useRef } from 'react';
import { emit, unlock } from '../lib/eggs';
import { rumble } from '../lib/sound';

/* Scroll down very fast and the mountain lets go: a wall of snow sweeps across the screen,
   the page shakes, then the powder settles. Also triggered by the 'egg:avalanche' event
   (the terminal's `avalanche` command). */
const SPEED = 6000;   // touch flick speed in px per second, measured over the last ~250 ms
const COOLDOWN = 25000;

export default function Avalanche() {
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cv.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let running = false, last = -COOLDOWN, raf = 0;
    const samples: { t: number; y: number }[] = [];
    const born = performance.now();

    function go(source: 'scroll' | 'command') {
      const now = performance.now();
      if (running || now - last < COOLDOWN) return;
      last = now;
      const title = source === 'scroll' ? 'AVALANCHE! 🏔️' : 'You asked for it. 🏔️';
      if (reduce) { unlock('avalanche', title, 'You scrolled so fast the mountain let go. Slow down, climber.'); return; }
      running = true;
      rumble();
      document.documentElement.classList.add('quake');
      setTimeout(() => document.documentElement.classList.remove('quake'), 900);
      run(() => {
        running = false;
        emit('snow:burst');
        unlock('avalanche', title, 'You scrolled so fast the mountain let go. Slow down, climber.');
      });
    }

    function run(done: () => void) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = window.innerWidth, H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.display = 'block';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const puffs = Array.from({ length: Math.round(90 + W / 8) }, () => ({
        y: Math.random() * (H + 120) - 60, off: Math.random() * 260, r: 18 + Math.random() * 70,
        ph: Math.random() * 6.28, a: 0.55 + Math.random() * 0.4,
      }));
      const dust = Array.from({ length: 140 }, () => ({ y: Math.random() * H, lead: 20 + Math.random() * 160, r: 1 + Math.random() * 3, ph: Math.random() * 6.28 }));
      const SWEEP = 1.5, FADE = 0.9;
      const t0 = performance.now();

      const frame = (now: number) => {
        const t = (now - t0) / 1000;
        ctx.clearRect(0, 0, W, H);
        const p = Math.min(1, t / SWEEP);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const front = -W * 0.3 + e * W * 1.65;
        const fade = t > SWEEP ? Math.max(0, 1 - (t - SWEEP) / FADE) : 1;
        // the edge leans: the top of the slide is ahead of the bottom, like snow pouring downhill
        const edge = (y: number) => front + (H - y) * 0.25 + Math.sin(y * 0.018 + t * 6) * 22 + Math.sin(y * 0.047 - t * 9) * 12;

        ctx.globalAlpha = 0.94 * fade;
        const g = ctx.createLinearGradient(front - W, 0, front, 0);
        g.addColorStop(0, '#dfeaf6'); g.addColorStop(1, '#f7fbff');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-10, -10);
        for (let y = -10; y <= H + 10; y += 12) ctx.lineTo(edge(y), y);
        ctx.lineTo(-10, H + 10); ctx.closePath(); ctx.fill();

        for (const q of puffs) {
          const x = edge(q.y) - q.off * 0.6 + Math.sin(t * 5 + q.ph) * 10;
          ctx.globalAlpha = q.a * fade;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(x, q.y + Math.cos(t * 4 + q.ph) * 6, q.r * (0.8 + 0.25 * Math.sin(t * 3 + q.ph)), 0, 6.283); ctx.fill();
        }
        ctx.fillStyle = '#ffffff';
        for (const d of dust) {
          ctx.globalAlpha = 0.7 * fade;
          ctx.beginPath(); ctx.arc(edge(d.y) + d.lead + Math.sin(t * 7 + d.ph) * 14, d.y + t * 40, d.r, 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (t < SWEEP + FADE) raf = requestAnimationFrame(frame);
        else { ctx.clearRect(0, 0, W, H); canvas.style.display = 'none'; done(); }
      };
      raf = requestAnimationFrame(frame);
    }

    // Only real user input counts, never nav links or buttons. Smooth scrolling caps the page speed,
    // so for a mouse or trackpad we add up how hard the wheel was spun; for touch we use the flick speed.
    const wheel: { t: number; d: number }[] = [];
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - born < 2500 || e.deltaY <= 0) return;
      const d = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      wheel.push({ t: now, d });
      while (wheel.length && now - wheel[0].t > 450) wheel.shift();
      if (wheel.reduce((s, w) => s + w.d, 0) > 2600) { wheel.length = 0; go('scroll'); }
    };
    let touch = -1e9;
    const onTouch = () => { touch = performance.now(); };
    const onScroll = () => {
      const now = performance.now();
      if (now - born < 2500 || now - touch > 1200) { samples.length = 0; return; }
      samples.push({ t: now, y: window.scrollY });
      while (samples.length && now - samples[0].t > 260) samples.shift();
      if (samples.length < 4) return;
      const a = samples[0], b = samples[samples.length - 1];
      const dt = (b.t - a.t) / 1000;
      if (dt > 0.12 && (b.y - a.y) / dt > SPEED) go('scroll');
    };
    const onCmd = () => go('command');
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('egg:avalanche', onCmd);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('wheel', onWheel); window.removeEventListener('touchmove', onTouch); window.removeEventListener('egg:avalanche', onCmd); };
  }, []);

  return <canvas ref={cv} className="avalanche" aria-hidden />;
}
