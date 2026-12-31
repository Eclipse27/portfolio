import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useEffect, useMemo } from 'react';
import { useMotionValue } from 'framer-motion';
import { capsPath, ridgePath, seeded } from '../lib/ridge';

const W = 1600, H = 700;

const LAYERS = [
  { seed: 11, base: 430, amp: 300, peaks: 4, top: '#DCEBF7', bot: '#5D7DA6', caps: true, depth: 0.15, mx: 6 },
  { seed: 29, base: 520, amp: 260, peaks: 5, top: '#9DB8D6', bot: '#2E4A74', caps: true, depth: 0.3, mx: 12 },
  { seed: 47, base: 600, amp: 200, peaks: 6, top: '#3C5A86', bot: '#18294A', caps: false, depth: 0.5, mx: 20 },
  { seed: 83, base: 680, amp: 140, peaks: 7, top: '#1A2C4E', bot: '#0B1730', caps: false, depth: 0.75, mx: 30 },
];

// Break the smooth slopes into rock faces with a common light direction.
function facets(path: string, seed: number) {
  const random = seeded(seed + 27);
  const points = [...path.matchAll(/L([\d.]+) ([\d.]+)/g)];
  return points.slice(1).map(([,x,y],i) => {
    const [,u,v] = points[i];
    const side = +y > +v;
    const depth = 75 + random()*175;
    return <path key={i} fill={side ? '#0d2b52' : '#e2f6ff'} opacity={0.11 + random()*.2}
      d={`M${u} ${v}L${x} ${y}L${+x-38} ${+y+depth}l-20 -48 -14 17L${+u-12} ${+v+depth*.48}Z`} />;
  });
}

function Layer({ l, i, scroll, mouse }: { l: (typeof LAYERS)[number]; i: number; scroll: MotionValue<number>; mouse: MotionValue<number> }) {
  const d = useMemo(() => ridgePath(l.seed, W, H, l.base, l.amp, l.peaks), [l]);
  const caps = useMemo(() => (l.caps ? capsPath(l.seed, W, H, l.base, l.amp, l.peaks) : ''), [l]);
  const y = useTransform(scroll, [0, 800], [0, 800 * l.depth * 0.6]);
  const x = useTransform(mouse, [-1, 1], [-l.mx, l.mx]);
  return (
    <motion.svg className="ridge" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ y, x, zIndex: i }}
      initial={{ opacity: 0, translateY: 60 }} animate={{ opacity: 1, translateY: 0 }}
      transition={{ duration: 1.4, delay: 0.15 * i, ease: [0.22, 1, 0.36, 1] }}>
      <defs>
        <linearGradient id={`rg${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={l.top} />
          <stop offset="1" stopColor={l.bot} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#rg${i})`} />
      <clipPath id={`stone${i}`}><path d={d} /></clipPath>
      <g clipPath={`url(#stone${i})`}>{facets(d,l.seed)}</g>
      {caps && <path d={caps} fill="#f5faff" opacity={i === 0 ? 0.95 : 0.8} />}
    </motion.svg>
  );
}

export default function Mountains() {
  const { scrollY } = useScroll();
  const raw = useMotionValue(0);
  const mouse = useSpring(raw, { stiffness: 40, damping: 18 });
  useEffect(() => {
    const m = (e: PointerEvent) => raw.set((e.clientX / window.innerWidth) * 2 - 1);
    window.addEventListener('pointermove', m);
    return () => window.removeEventListener('pointermove', m);
  }, [raw]);
  return (
    <div className="range" aria-hidden>
      {LAYERS.map((l, i) => <Layer key={l.seed} l={l} i={i} scroll={scrollY} mouse={mouse} />)}
      <div className="range-mist" />
    </div>
  );
}
