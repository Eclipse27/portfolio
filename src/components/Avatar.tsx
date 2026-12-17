import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { unlock } from '../lib/eggs';

/* Avatar in a frosted round "summit window" with a rotating text ring.
   The portrait tilts toward the cursor in 3D and a soft light follows it. */
export default function Avatar({ ringText }: { ringText: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18 }), sy = useSpring(my, { stiffness: 90, damping: 18 });
  const rotateY = useTransform(sx, [-1, 1], [-10, 10]);
  const rotateX = useTransform(sy, [-1, 1], [8, -8]);
  const glare = useTransform([sx, sy] as never, ([x, y]: number[]) =>
    `radial-gradient(circle at ${50 + x * 35}% ${40 + y * 35}%, rgba(255,255,255,0.28), transparent 55%)`);

  const pokes = useRef<number[]>([]);
  const [anim, setAnim] = useState('');
  const poke = () => {
    const now = Date.now();
    pokes.current = [...pokes.current.filter((t) => now - t < 3000), now];
    if (pokes.current.length >= 5) {
      pokes.current = [];
      setAnim('spin');
      unlock('poke', 'Hey! That tickles 😄', 'Five pokes. Rajat did a backflip.');
    } else setAnim('wobble');
    setTimeout(() => setAnim(''), 900);
  };

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
      mx.set(Math.max(-1, Math.min(1, dx)));
      my.set(Math.max(-1, Math.min(1, dy)));
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [mx, my]);

  return (
    <motion.div ref={ref} className="avatar-wrap"
      initial={{ opacity: 0, scale: 0.85, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <svg className="avatar-ring" viewBox="0 0 200 200" aria-hidden>
        <defs><path id="ring-path" d="M100 100 m-88 0 a88 88 0 1 1 176 0 a88 88 0 1 1 -176 0" /></defs>
        <text><textPath href="#ring-path" startOffset="0" textLength="550" lengthAdjust="spacing">{ringText}</textPath></text>
      </svg>
      <div className={`avatar-float ${anim}`} onClick={poke}>
        <motion.div className="avatar-tilt" style={{ rotateX, rotateY }}>
          <div className="avatar-window">
            <img src="/avatar.webp" alt="Illustrated avatar of Rajat Pandey" width={900} height={900} draggable={false} />
            <motion.div className="avatar-glare" style={{ background: glare }} />
          </div>
          <div className="avatar-tag">
            <span className="dot" /> Open to opportunities
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
