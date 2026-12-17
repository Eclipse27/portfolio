import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { useState } from 'react';
import { CAMPS } from '../data';

/* Fixed altimeter on the left: a climber marker rises with scroll and the
   readout counts the altitude. Ticks jump to each section. */
export default function Altimeter({ active }: { active: string }) {
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const top = useTransform(p, [0, 1], ['100%', '0%']);
  const alt = useTransform(p, [0, 1], [CAMPS[0].alt, CAMPS[CAMPS.length - 1].alt]);
  const [readout, setReadout] = useState<number>(CAMPS[0].alt);
  useMotionValueEvent(alt, 'change', (v) => setReadout(Math.round(v / 10) * 10));
  const camp = CAMPS.find((c) => c.id === active) ?? CAMPS[0];

  return (
    <aside className="altimeter" aria-label="Section navigation">
      <div className="alt-readout">
        <span className="alt-num">{readout.toLocaleString('en-IN')}</span>
        <span className="alt-unit">m</span>
        <span className="alt-camp">{camp.label}</span>
      </div>
      <div className="alt-track">
        <motion.div className="alt-fill" style={{ height: useTransform(p, [0, 1], ['0%', '100%']) }} />
        {CAMPS.map((c, i) => (
          <a key={c.id} href={`#${c.id}`} className={`alt-tick${c.id === active ? ' on' : ''}`}
            style={{ bottom: `${(i / (CAMPS.length - 1)) * 100}%` }} data-cursor={c.label}>
            <span className="alt-tick-label">{c.label}</span>
          </a>
        ))}
        <motion.div className="alt-climber" style={{ top }}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <path d="M3 20 L10 8 L13 13 L16 9 L21 20 Z" fill="currentColor" />
            <path d="M10 8 L11.6 10.7 L10.4 10.4 L9.2 11.1 Z" fill="#fff" />
          </svg>
        </motion.div>
      </div>
    </aside>
  );
}
