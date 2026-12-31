import { useEffect, useRef } from 'react';

type Flake = { x: number; y: number; r: number; vx: number; vy: number; o: number; ph: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; rot: number };

/* Full-screen canvas: drifting snow that swirls away from the cursor,
   plus a trail of tiny ice crystals left behind by the pointer. */
export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    let w = 0, h = 0, dpr = 1;
    let flakes: Flake[] = [];
    const sparks: Spark[] = [];
    const mouse = { x: -999, y: -999, px: -999, py: -999, vx: 0 };
    let wind = 0, t = 0, raf = 0, storm = 0;
    let extra: Flake[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(220, (w * h) / (reduce ? 22000 : 9000)));
      flakes = Array.from({ length: count }, () => newFlake(true));
    };
    const newFlake = (anywhere: boolean): Flake => {
      const r = Math.random() ** 2 * 2.6 + 0.6;
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -10, r, vx: 0, vy: 0.25 + r * 0.35, o: 0.35 + Math.random() * 0.6, ph: Math.random() * 6.28 };
    };
    const onMove = (e: PointerEvent) => {
      mouse.px = mouse.x; mouse.py = mouse.y;
      mouse.x = e.clientX; mouse.y = e.clientY;
      mouse.vx = mouse.x - mouse.px;
      if (fine && !reduce && sparks.length<180 && mouse.px > -900) {
        const dist = Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py);
        const n = Math.min(3, Math.ceil(dist / 10));
        for (let i = 0; i < n; i++) {
          sparks.push({ x: mouse.x + (Math.random() - 0.5) * 6, y: mouse.y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 0.6, vy: Math.random() * 0.6 + 0.2, life: 0, max: 40 + Math.random() * 30, r: 2 + Math.random() * 2.5, rot: Math.random() * 3 });
        }
      }
    };
    const onLeave = () => { mouse.x = mouse.y = -999; };
    // easter-egg effects
    const onBurst = () => {
      for (let i = 0; i < 320; i++) { const f = newFlake(false); f.y = -Math.random() * h * 0.8; f.vy *= 3; f.r *= 1.4; extra.push(f); }
    };
    const onBlizzard = () => { storm = 600; onBurst(); };
    const onPuff = () => {
      if (reduce || sparks.length > 180) return;
      const px = mouse.x > -900 ? mouse.x : w / 2, py = mouse.y > -900 ? mouse.y : h / 2;
      for (let i = 0; i < 36; i++) {
        const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 3;
        sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 50 + Math.random() * 30, r: 3 + Math.random() * 3, rot: Math.random() * 3 });
      }
    };

    const drawCrystal = (s: Spark, a: number) => {
      ctx.save();
      ctx.translate(s.x, s.y); ctx.rotate(s.rot + s.life * 0.03);
      ctx.strokeStyle = `rgba(200,236,255,${a})`; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const ang = (k * Math.PI) / 3;
        ctx.moveTo(Math.cos(ang) * -s.r, Math.sin(ang) * -s.r);
        ctx.lineTo(Math.cos(ang) * s.r, Math.sin(ang) * s.r);
      }
      if (s.r > 3.1) {
        for(let j=0;j<6;j++){
          ctx.rotate(Math.PI/3);
          ctx.moveTo(-s.r*.28,-s.r*.8);ctx.lineTo(0,-s.r*.5);ctx.lineTo(s.r*.28,-s.r*.8);
        }
      }
      ctx.stroke(); ctx.restore();
    };

    const tick = () => {
      if (reduce) return;
      if (document.documentElement.classList.contains('rp-lite')) { raf = requestAnimationFrame(tick); return; }
      t += 1;
      if (storm > 0) storm--;
      wind += ((Math.sin(t / 400) * 0.3 + mouse.vx * 0.002 + (storm > 0 ? 4.5 : 0)) - wind) * 0.02;
      mouse.vx *= 0.9;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        const dx = f.x - mouse.x, dy = f.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) {
          const d = Math.sqrt(d2) || 1, force = (1 - d / 130) * 1.6;
          f.vx += (dx / d) * force * 0.25; f.vy += (dy / d) * force * 0.12;
        }
        f.vx *= 0.94;
        f.vy += ((0.25 + f.r * 0.35) - f.vy) * 0.05;
        f.x += f.vx + wind + Math.sin(t / 60 + f.ph) * 0.25;
        f.y += f.vy;
        if (f.y > h + 10) Object.assign(f, newFlake(false));
        if (f.x > w + 10) f.x = -10; else if (f.x < -10) f.x = w + 10;
        ctx.beginPath(); ctx.fillStyle = `rgba(240,248,255,${f.o})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = extra.length - 1; i >= 0; i--) {
        const f = extra[i];
        f.x += wind * 1.4 + Math.sin(t / 40 + f.ph) * 0.4; f.y += f.vy;
        if (f.y > h + 10) { if (storm > 0) { f.y = -10; f.x = Math.random() * w; } else { extra.splice(i, 1); continue; } }
        if (f.x > w + 10) f.x = -10;
        ctx.beginPath(); ctx.fillStyle = `rgba(240,248,255,${f.o})`; ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life++; s.x += s.vx; s.y += s.vy;
        const a = 1 - s.life / s.max;
        if (a <= 0) { sparks.splice(i, 1); continue; }
        drawCrystal(s, a * 0.9);
      }
      raf = requestAnimationFrame(tick);
    };

    const pause = () => cancelAnimationFrame(raf);
    const resume = () => { pause(); raf = requestAnimationFrame(tick); };
    window.addEventListener('world:leave', pause);
    window.addEventListener('world:enter', resume);
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('snow:burst', onBurst);
    window.addEventListener('snow:blizzard', onBlizzard);
    window.addEventListener('snow:puff', onPuff);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('world:leave', pause);
      window.removeEventListener('world:enter', resume);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('snow:burst', onBurst);
      window.removeEventListener('snow:blizzard', onBlizzard);
      window.removeEventListener('snow:puff', onPuff);
    };
  }, []);

  return <canvas ref={ref} className="snow" aria-hidden />;
}
