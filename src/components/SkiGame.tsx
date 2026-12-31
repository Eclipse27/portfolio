import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { unlock } from '../lib/eggs';

/* "Ski Run": steer down the mountain, dodge trees and rocks, grab snowflakes.
   Arrow keys / A-D, mouse or touch to steer. Space or tap to (re)start. */
type Ob = { x: number; y: number; kind: 'tree' | 'rock' | 'flake' | 'flag'; r: number; hit?: boolean };
const W = 640, H = 440;

export default function SkiGame({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [best, setBest] = useState(() => Number(localStorage.getItem('rp-ski-best') || 0));

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let state: 'ready' | 'run' | 'crash' = 'ready';
    let x = W / 2, vx = 0, target: number | null = null;
    let speed = 3, dist = 0, bonus = 0, t = 0, raf = 0, crashT = 0, unlocked = false;
    let obs: Ob[] = [];
    const keys = { l: false, r: false };
    const trail: { x: number; y: number }[] = [];
    const score = () => Math.floor(dist / 10) + bonus;
    let hi = Number(localStorage.getItem('rp-ski-best') || 0);
    let last = Number(localStorage.getItem('rp-ski-last') || 0);
    let newBest = false;

    const reset = () => {
      x = W / 2; vx = 0; speed = 3; dist = 0; bonus = 0; obs = []; trail.length = 0; target = null;
      for (let i = 0; i < 10; i++) spawn(H + i * 60);
    };
    const spawn = (y: number) => {
      const r = Math.random();
      const kind: Ob['kind'] = r < 0.6 ? 'tree' : r < 0.75 ? 'rock' : r < 0.95 ? 'flake' : 'flag';
      obs.push({ x: 20 + Math.random() * (W - 40), y, kind, r: kind === 'tree' ? 14 : kind === 'rock' ? 12 : 10 });
    };
    const start = () => { reset(); state = 'run'; };

    const tree = (o: Ob) => {
      ctx.fillStyle = '#5a3b2a'; ctx.fillRect(o.x - 3, o.y + 10, 6, 8);
      ctx.fillStyle = '#52453f';
      for (let k = 0; k < 3; k++) {
        const w = 18 - k * 4, yy = o.y + 10 - k * 9;
        ctx.beginPath(); ctx.moveTo(o.x - w, yy); ctx.lineTo(o.x + w, yy); ctx.lineTo(o.x, yy - 16); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#ffecd8';
      ctx.beginPath(); ctx.moveTo(o.x - 6, o.y - 12); ctx.lineTo(o.x + 6, o.y - 12); ctx.lineTo(o.x, o.y - 24); ctx.closePath(); ctx.fill();
    };
    const rock = (o: Ob) => {
      ctx.fillStyle = '#9f867b';
      ctx.beginPath(); ctx.moveTo(o.x - 14, o.y + 8); ctx.lineTo(o.x - 8, o.y - 6); ctx.lineTo(o.x + 4, o.y - 9); ctx.lineTo(o.x + 14, o.y + 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffecd8'; ctx.fillRect(o.x - 6, o.y - 7, 10, 3);
    };
    const flake = (o: Ob) => {
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t / 30); ctx.strokeStyle = '#9f867b'; ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.stroke(); }
      ctx.restore();
    };
    const flag = (o: Ob) => {
      ctx.strokeStyle = '#4a3e39'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.x, o.y + 10); ctx.lineTo(o.x, o.y - 14); ctx.stroke();
      ctx.fillStyle = '#f4a86e'; ctx.beginPath(); ctx.moveTo(o.x, o.y - 14); ctx.lineTo(o.x + 14, o.y - 9); ctx.lineTo(o.x, o.y - 4); ctx.fill();
    };
    const skier = (crashed: boolean) => {
      const y = 110, lean = Math.max(-1, Math.min(1, vx / 5));
      ctx.save(); ctx.translate(x, y);
      if (crashed) ctx.rotate(Math.sin(crashT / 3) * 0.4 + 1.2);
      ctx.strokeStyle = '#2f2724'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-7 + lean * 4, 12); ctx.lineTo(-7 - lean * 4, 26); ctx.moveTo(7 + lean * 4, 12); ctx.lineTo(7 - lean * 4, 26); ctx.stroke();
      ctx.fillStyle = '#403631'; ctx.fillRect(-7, -4, 14, 16);
      ctx.fillStyle = '#f08a3c'; ctx.fillRect(-8, -6, 16, 5);
      ctx.fillStyle = '#c68b62'; ctx.beginPath(); ctx.arc(0, -11, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.arc(0, -14, 7, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#aa9084'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-9, 2); ctx.lineTo(-13 - lean * 3, 22); ctx.moveTo(9, 2); ctx.lineTo(13 - lean * 3, 22); ctx.stroke();
      ctx.restore();
    };

    const loop = () => {
      t++;
      ctx.fillStyle = '#ffe7d4'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(167,141,129,0.12)'; ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) { const yy = ((i * 70 - dist * 0.5) % H + H) % H; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy + 20); ctx.stroke(); }

      if (state === 'run') {
        speed = Math.min(11, 3 + dist / 2500);
        if (keys.l) vx -= 0.7; if (keys.r) vx += 0.7;
        if (target !== null) vx += (target - x) * 0.02;
        vx *= 0.86; x = Math.max(12, Math.min(W - 12, x + vx));
        dist += speed;
        trail.push({ x, y: 136 }); if (trail.length > 60) trail.shift();
        for (const p of trail) p.y -= speed;
        for (const o of obs) o.y -= speed;
        obs = obs.filter((o) => o.y > -40);
        while (obs.length < 10 + Math.floor(dist / 4000)) spawn(H + 20 + Math.random() * 120);
        for (const o of obs) {
          if (o.hit) continue;
          const dx = o.x - x, dy = o.y - 118;
          if (Math.hypot(dx, dy) < o.r + 8) {
            if (o.kind === 'flake') { o.hit = true; bonus += 25; }
            else if (o.kind === 'flag') { o.hit = true; bonus += 50; }
            else { state = 'crash'; crashT = 0; }
          }
        }
        if (!unlocked && score() >= 500) { unlocked = true; unlock('skier', 'Pro skier ⛷️', 'You hit 500 on the slopes.'); }
      }
      if (state === 'crash') {
        crashT++;
        const s = score();
        if (crashT === 1) {
          last = s; localStorage.setItem('rp-ski-last', String(s));
          newBest = s > hi;
          if (newBest) { hi = s; localStorage.setItem('rp-ski-best', String(s)); setBest(s); }
        }
      }

      ctx.strokeStyle = 'rgba(122,103,94,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); trail.forEach((p, i) => (i ? ctx.lineTo(p.x - 5, p.y) : ctx.moveTo(p.x - 5, p.y))); ctx.stroke();
      ctx.beginPath(); trail.forEach((p, i) => (i ? ctx.lineTo(p.x + 5, p.y) : ctx.moveTo(p.x + 5, p.y))); ctx.stroke();
      for (const o of obs) {
        if (o.hit) continue;
        if (o.kind === 'tree') tree(o); else if (o.kind === 'rock') rock(o); else if (o.kind === 'flake') flake(o); else flag(o);
      }
      skier(state === 'crash');

      ctx.fillStyle = '#171213'; ctx.font = '600 16px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
      ctx.fillText(`${score()} pts`, 16, 28);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(23,18,19,0.6)';
      ctx.fillText(`🏆 best ${Math.max(hi, state === 'run' ? score() : 0)}`, W - 16, 28);
      ctx.textAlign = 'center';
      if (state !== 'run') {
        ctx.fillStyle = 'rgba(21,18,16,0.72)'; ctx.fillRect(0, H / 2 - 66, W, 140);
        ctx.fillStyle = '#fff8ec'; ctx.font = '700 30px "Bricolage Grotesque Variable", sans-serif';
        ctx.fillText(state === 'ready' ? 'Ski Run' : newBest ? 'New high score! 🏆' : 'Wipeout!', W / 2, H / 2 - 16);
        ctx.font = '500 15px "Inter Tight Variable", sans-serif';
        ctx.fillText(state === 'ready' ? 'Dodge trees and rocks, grab ❄ and flags. Press Space or tap to start.' : `You scored ${score()}. Press Space or tap to go again.`, W / 2, H / 2 + 16);
        ctx.font = '600 14px "JetBrains Mono", monospace'; ctx.fillStyle = '#ffd166';
        const info = state === 'ready'
          ? (hi ? `High score ${hi}${last ? ` · last run ${last}` : ''}` : 'No high score yet. Set one!')
          : newBest ? `Previous best beaten. New record: ${hi}` : `High score ${hi}`;
        ctx.fillText(info, W / 2, H / 2 + 48);
      }
      raf = requestAnimationFrame(loop);
    };

    const kd = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) { keys.l = true; target = null; }
      if (['ArrowRight', 'd', 'D'].includes(e.key)) { keys.r = true; target = null; }
      if (e.key === ' ') { e.preventDefault(); if (state !== 'run') start(); }
      if (e.key === 'Escape') onClose();
    };
    const ku = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) keys.l = false;
      if (['ArrowRight', 'd', 'D'].includes(e.key)) keys.r = false;
    };
    const toX = (clientX: number) => { const r = cv.getBoundingClientRect(); return ((clientX - r.left) / r.width) * W; };
    const pm = (e: PointerEvent) => { if (e.pointerType === 'mouse' || e.buttons) target = toX(e.clientX); };
    const pd = (e: PointerEvent) => { target = toX(e.clientX); if (state !== 'run') start(); };

    reset();
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    cv.addEventListener('pointermove', pm); cv.addEventListener('pointerdown', pd);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      cv.removeEventListener('pointermove', pm); cv.removeEventListener('pointerdown', pd);
    };
  }, [onClose]);

  return (
    <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="game-sheet" initial={{ y: 40, scale: 0.96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-bar">
          <span className="mono">ski-run · best {best}</span>
          <button className="modal-x" onClick={onClose} aria-label="Close game">✕</button>
        </div>
        <canvas ref={ref} className="game-canvas" style={{ aspectRatio: `${W} / ${H}` }} />
        <p className="game-help mono">← → or A / D to steer · mouse or touch works too · Esc to close</p>
      </motion.div>
    </motion.div>
  );
}
