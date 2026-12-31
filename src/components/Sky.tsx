import { motion, useScroll, useTransform } from 'framer-motion';
import { useMemo } from 'react';

/* Fixed sky behind everything: night + aurora at the base, sunrise at the summit. */
export default function Sky() {
  const { scrollYProgress: p } = useScroll();
  const top = useTransform(p, [0, 0.45, 0.8, 1], ['#0e0c0e', '#181217', '#29191e', '#54312b']);
  const mid = useTransform(p, [0, 0.45, 0.8, 1], ['#2d1e20', '#332120', '#61352c', '#bd6943']);
  const bottom = useTransform(p, [0, 0.45, 0.8, 1], ['#bc7752', '#593933', '#ba6250', '#ffd898']);
  const bg = useTransform([top, mid, bottom] as never, ([t, m, b]: string[]) => `linear-gradient(180deg, ${t} 0%, ${m} 55%, ${b} 100%)`);
  const auroraOpacity = useTransform(p, [0, 0.35, 0.65], [0.9, 0.55, 0]);
  const starsOpacity = useTransform(p, [0, 0.6, 0.9], [1, 0.7, 0]);
  const sunY = useTransform(p, [0.75, 1], ['40vh', '0vh']);
  const sunOpacity = useTransform(p, [0.72, 0.9], [0, 1]);

  const stars = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        x: (i * 73.13) % 100,
        y: ((i * 41.7) % 70),
        s: (i % 7 === 0 ? 2 : 1) * (0.6 + ((i * 13) % 10) / 20),
        d: (i % 9) * 0.6,
      })),
    [],
  );

  return (
    <motion.div className="sky" style={{ background: bg }} aria-hidden>
      <motion.div className="crescent" style={{ opacity: starsOpacity }} />
      <motion.div className="stars" style={{ opacity: starsOpacity }}>
        {stars.map((st, i) => (
          <span key={i} style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, animationDelay: `${st.d}s` }} />
        ))}
      </motion.div>
      <motion.div className="aurora" style={{ opacity: auroraOpacity }}>
        <div className="aurora-band a1" />
        <div className="aurora-band a2" />
        <div className="aurora-band a3" />
      </motion.div>
      <motion.div className="sun" style={{ y: sunY, opacity: sunOpacity }} />
    </motion.div>
  );
}
