import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { bell, crunch, thud } from '../lib/sound';
import { unlock } from '../lib/eggs';

/* "Ski Run": steer down the mountain, dodge trees and rocks, grab snowflakes.
   Arrow keys / A-D, mouse or touch to steer. Space or tap to jump, P to pause. */
type Ob = { x: number; y: number; kind: 'tree' | 'rock' | 'flake' | 'flag'; r: number; hit?: boolean };
const W = 640,
  H = 440;

export default function SkiGame({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pauseButton = useRef<HTMLButtonElement>(null);
  const [best, setBest] = useState(() => Number(localStorage.getItem('rp-ski-best') || 0));

  useEffect(() => {
    const cv = ref.current!,
      ctx = cv.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let state: 'ready' | 'run' | 'paused' | 'crash' = 'ready';
    const button = pauseButton.current!;
    let air = 0,
      cooldown = 0,
      flakes = 0,
      guard = false,
      popup = '',
      ttl = 0;
    const lift = () => Math.max(0, 50 * Math.sin((Math.PI * air) / 43));
    function notify(text: string) {
      popup = text;
      ttl = 50;
    }
    let x = W / 2,
      vx = 0,
      target: number | null = null;
    let speed = 3,
      dist = 0,
      bonus = 0,
      t = 0,
      raf = 0,
      crashT = 0,
      unlocked = false;
    let obs: Ob[] = [];
    const keys = { l: false, r: false };
    const trail: { x: number; y: number }[] = [];
    const score = () => Math.floor(dist / 10) + bonus;
    let hi = Number(localStorage.getItem('rp-ski-best') || 0);
    let last = Number(localStorage.getItem('rp-ski-last') || 0);
    let newBest = false;

    const reset = () => {
      x = W / 2;
      vx = 0;
      speed = 3;
      dist = 0;
      bonus = 0;
      obs = [];
      trail.length = 0;
      target = null;
      air = cooldown = flakes = ttl = 0;
      guard = false;
      obs.push({ x, y: 310, kind: 'flake', r: 14 }, { x, y: 540, kind: 'rock', r: 12 });
      for (let i = 0; i < 9; i++) spawn(625 + i * 65);
    };
    const spawn = (y: number) => {
      const r = Math.random();
      const kind: Ob['kind'] = r < 0.6 ? 'tree' : r < 0.75 ? 'rock' : r < 0.95 ? 'flake' : 'flag';
      obs.push({
        x: 20 + Math.random() * (W - 40),
        y,
        kind,
        r: kind === 'tree' ? 14 : kind === 'rock' ? 12 : 10,
      });
    };
    function pause() {
      if (state === 'run') {
        state = 'paused';
        keys.r = keys.l = false;
        target = null;
        button.textContent = 'Resume';
      } else if (state === 'paused') {
        state = 'run';
        button.textContent = 'Pause';
      }
    }
    function action() {
      if (state === 'paused') {
        pause();
        return;
      }
      if (state !== 'run') {
        reset();
        state = 'run';
        button.disabled = false;
        return;
      }
      if (cooldown === 0) {
        air = 43;
        cooldown = 59;
        crunch();
      }
    }
    const blur = () => {
      if (state === 'run') pause();
    };
    button.disabled = true;
    button.onclick = pause;
    window.addEventListener('blur', blur);

    const tree = (o: Ob) => {
      ctx.fillStyle = '#5a3b2a';
      ctx.fillRect(o.x - 3, o.y + 10, 6, 8);
      ctx.fillStyle = '#1f5c4a';
      for (let k = 0; k < 3; k++) {
        const w = 18 - k * 4,
          yy = o.y + 10 - k * 9;
        ctx.beginPath();
        ctx.moveTo(o.x - w, yy);
        ctx.lineTo(o.x + w, yy);
        ctx.lineTo(o.x, yy - 16);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#f5faff';
      ctx.beginPath();
      ctx.moveTo(o.x - 6, o.y - 12);
      ctx.lineTo(o.x + 6, o.y - 12);
      ctx.lineTo(o.x, o.y - 24);
      ctx.closePath();
      ctx.fill();
    };
    const rock = (o: Ob) => {
      ctx.fillStyle = '#7d8ea6';
      ctx.beginPath();
      ctx.moveTo(o.x - 14, o.y + 8);
      ctx.lineTo(o.x - 8, o.y - 6);
      ctx.lineTo(o.x + 4, o.y - 9);
      ctx.lineTo(o.x + 14, o.y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f5faff';
      ctx.fillRect(o.x - 6, o.y - 7, 10, 3);
    };
    const flake = (o: Ob) => {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(t / 30);
      ctx.strokeStyle = '#3b9bd9';
      ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(9, 0);
        ctx.stroke();
      }
      ctx.restore();
    };
    const flag = (o: Ob) => {
      ctx.strokeStyle = '#33415c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y + 10);
      ctx.lineTo(o.x, o.y - 14);
      ctx.stroke();
      ctx.fillStyle = '#f4a86e';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - 14);
      ctx.lineTo(o.x + 14, o.y - 9);
      ctx.lineTo(o.x, o.y - 4);
      ctx.fill();
    };
    const skier = (crashed: boolean) => {
      const y = 110,
        lean = Math.max(-1, Math.min(1, vx / 5));
      ctx.save();
      ctx.fillStyle = '#526d954a';
      ctx.beginPath();
      ctx.ellipse(x, y + 13, 14 + lift() * 0.1, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(x, y - lift());
      if (air) ctx.rotate(0.36 * Math.sin((air * Math.PI) / 21.5));
      if (guard) {
        ctx.fillStyle = '#71d4ff44';
        ctx.strokeStyle = '#1695db';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 2, 31, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
      if (crashed) ctx.rotate(Math.sin(crashT / 3) * 0.4 + 1.2);
      ctx.strokeStyle = '#1b2a44';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7 + lean * 4, 12);
      ctx.lineTo(-7 - lean * 4, 26);
      ctx.moveTo(7 + lean * 4, 12);
      ctx.lineTo(7 - lean * 4, 26);
      ctx.stroke();
      ctx.fillStyle = '#1f3a5f';
      ctx.fillRect(-7, -4, 14, 16);
      ctx.fillStyle = '#f08a3c';
      ctx.fillRect(-8, -6, 16, 5);
      ctx.fillStyle = '#c68b62';
      ctx.beginPath();
      ctx.arc(0, -11, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a1a12';
      ctx.beginPath();
      ctx.arc(0, -14, 7, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#8b98ab';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-9, 2);
      ctx.lineTo(-13 - lean * 3, 22);
      ctx.moveTo(9, 2);
      ctx.lineTo(13 - lean * 3, 22);
      ctx.stroke();
      ctx.restore();
    };

    const tick = () => {
      if (state === 'paused') return;
      t++;
      if (ttl) ttl--;
      if (state === 'run') {
        if (air > 0) {
          air--;
          if (air === 0) crunch();
        }
        if (cooldown) cooldown--;
        speed = Math.min(11, 3 + dist / 2500);
        if (keys.l) vx -= 0.7;
        if (keys.r) vx += 0.7;
        if (target !== null) vx += (target - x) * 0.02;
        vx *= 0.86;
        x = Math.max(12, Math.min(W - 12, x + vx));
        dist += speed;
        if (!air) trail.push({ x, y: 136 });
        while (trail.length && trail[0].y < -5) trail.shift();
        for (const p of trail) p.y -= speed;
        for (const o of obs) o.y -= speed;
        obs = obs.filter((o) => o.y > -40);
        // Keep some space between rows so jumps are always a choice.
        while (obs[obs.length - 1].y < H + 130) {
          spawn(obs[obs.length - 1].y + 65 + Math.random() * 45);
          if (speed > 5) {
            const row = obs[obs.length - 1];
            spawn(row.y);
            const second = obs[obs.length - 1];
            if (Math.abs(second.x - row.x) < 110) second.x = row.x < W / 2 ? row.x + 175 : row.x - 175;
          }
        }
        for (const o of obs) {
          if (o.hit) continue;
          const dx = o.x - x,
            dy = o.y - 118;
          if (Math.hypot(dx, dy) < o.r + 8) {
            const airborne = lift() > 12;
            if (o.kind === 'flake' || o.kind === 'flag') {
              o.hit = true;
              const pts = (o.kind === 'flag' ? 50 : 25) * (airborne ? 2 : 1);
              bonus += pts;
              notify((airborne ? 'AIR ×2  ' : '') + '+' + pts);
              if (o.kind === 'flake' && !guard && ++flakes === 3) {
                guard = true;
                flakes = 0;
                notify('ICE SHIELD');
                bell();
              } else crunch();
            } else if (airborne) {
              bonus += 35;
              notify('CLEAR +35');
              o.hit = true;
            } else if (guard) {
              guard = false;
              o.hit = true;
              notify('SHIELD BROKEN');
              thud();
            } else {
              state = 'crash';
              crashT = 0;
              button.disabled = true;
              thud();
              break;
            }
          }
        }
        if (!unlocked && score() >= 500) {
          unlocked = true;
          unlock('skier', 'Pro skier ⛷️', 'You hit 500 on the slopes.');
        }
      }
      if (state === 'crash') {
        crashT++;
        const s = score();
        if (crashT === 1) {
          last = s;
          localStorage.setItem('rp-ski-last', String(s));
          newBest = s > hi;
          if (newBest) {
            hi = s;
            localStorage.setItem('rp-ski-best', String(s));
            setBest(s);
          }
        }
      }
    };
    // Fixed physics ticks keep jumps consistent from 30 to 144 Hz.
    let previous = performance.now(),
      carry = 0;
    const loop = (now: number) => {
      carry += Math.min(100, now - previous);
      previous = now;
      while (carry >= 1000 / 60) {
        tick();
        carry -= 1000 / 60;
      }
      ctx.fillStyle = '#eef5fb';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(120,150,190,0.12)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const yy = (((i * 70 - dist * 0.5) % H) + H) % H;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(W, yy + 20);
        ctx.stroke();
      }

      ctx.fillStyle = '#b5d3eb70';
      for (let i = 0; i < 60; i++) ctx.fillRect((i * 183) % W, (((i * 271 - dist) % H) + H) % H, 5, 2);
      ctx.strokeStyle = 'rgba(80,110,150,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      trail.forEach((p, i) =>
        i && p.y - trail[i - 1].y < 14 ? ctx.lineTo(p.x - 5, p.y) : ctx.moveTo(p.x - 5, p.y),
      );
      ctx.stroke();
      ctx.beginPath();
      trail.forEach((p, i) =>
        i && p.y - trail[i - 1].y < 14 ? ctx.lineTo(p.x + 5, p.y) : ctx.moveTo(p.x + 5, p.y),
      );
      ctx.stroke();
      for (const o of obs) {
        if (o.hit) continue;
        if (o.kind === 'tree') tree(o);
        else if (o.kind === 'rock') rock(o);
        else if (o.kind === 'flake') flake(o);
        else flag(o);
      }
      skier(state === 'crash');

      ctx.fillStyle = '#0b1730';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${score()} pts`, 16, 28);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(11,23,48,0.6)';
      ctx.fillText(guard ? 'SHIELD ON' : 'SHIELD ' + flakes + '/3', W - 16, 28);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#175788';
      ctx.fillText(air ? 'AIR ×2' : cooldown ? 'LANDING' : 'JUMP READY', W / 2, 28);
      if (ttl) ctx.fillText(popup, Math.max(92, Math.min(W - 92, x)), 197 - (50 - ttl) * 0.5);
      if (state !== 'run') {
        ctx.fillStyle = 'rgba(8,18,38,0.72)';
        ctx.fillRect(0, H / 2 - 66, W, 140);
        ctx.fillStyle = '#eaf3fb';
        ctx.font = '700 30px "Bricolage Grotesque Variable", sans-serif';
        ctx.fillText(
          state === 'paused'
            ? 'Paused'
            : state === 'ready'
              ? 'Ski Run'
              : newBest
                ? 'New high score!'
                : 'Wipeout!',
          W / 2,
          H / 2 - 16,
        );
        ctx.font = '500 21px "Inter Tight Variable", sans-serif';
        ctx.fillText(
          state === 'paused'
            ? 'Tap or press P to resume'
            : state === 'ready'
              ? 'Tap or press Space to start. Airborne pickups score 2×.'
              : `You scored ${score()}. Press Space or tap to go again.`,
          W / 2,
          H / 2 + 16,
        );
        ctx.font = '600 18px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ffd166';
        const info =
          state === 'paused'
            ? '3 snowflakes earn a shield'
            : state === 'ready'
              ? hi
                ? `High score ${hi}${last ? ` · last run ${last}` : ''}`
                : 'Jump over trees and rocks for +35'
              : newBest
                ? `Previous best beaten. New record: ${hi}`
                : `High score ${hi}`;
        ctx.fillText(info, W / 2, H / 2 + 48);
      }
      raf = requestAnimationFrame(loop);
    };

    const kd = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) {
        keys.l = true;
        target = null;
      }
      if (['ArrowRight', 'd', 'D'].includes(e.key)) {
        keys.r = true;
        target = null;
      }
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat && e.key === ' ') action();
      if (!e.repeat && e.code === 'KeyP') pause();
      if (e.key === 'Escape') onClose();
    };
    const ku = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) keys.l = false;
      if (['ArrowRight', 'd', 'D'].includes(e.key)) keys.r = false;
    };
    const toX = (clientX: number) => {
      const r = cv.getBoundingClientRect();
      return ((clientX - r.left) / r.width) * W;
    };
    const pm = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || e.buttons) target = toX(e.clientX);
    };
    // A drag only steers. Short taps jump, including on a small screen.
    let touch: number | null = null;
    const pd = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId);
      touch = null;
      if (state !== 'run' || e.pointerType === 'mouse') action();
      else touch = e.clientX;
    };
    const up = (e: PointerEvent) => {
      if (touch !== null && Math.abs(e.clientX - touch) < 8 && state === 'run') action();
      touch = null;
    };
    cv.addEventListener('pointerup', up);

    reset();
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    cv.addEventListener('pointermove', pm);
    cv.addEventListener('pointerdown', pd);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('blur', blur);
      cv.removeEventListener('pointerup', up);
      button.onclick = null;
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      cv.removeEventListener('pointermove', pm);
      cv.removeEventListener('pointerdown', pd);
    };
  }, [onClose]);

  return (
    <motion.div
      className="modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="game-sheet"
        initial={{ y: 40, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-bar">
          <span className="mono">ski-run · best {best}</span>
          <button ref={pauseButton} className="ski-pause">
            Pause
          </button>
          <button className="modal-x" onClick={onClose} aria-label="Close game">
            ✕
          </button>
        </div>
        <canvas ref={ref} className="game-canvas" style={{ aspectRatio: `${W} / ${H}` }} />
        <p className="game-help mono">
          Drag or ← → to steer · Tap or Space to jump · 3 snowflakes earn a shield
        </p>
      </motion.div>
    </motion.div>
  );
}
