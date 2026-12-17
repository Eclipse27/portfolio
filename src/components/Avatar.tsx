import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import AvatarSvg from './AvatarSvg';

/* Avatar in a frosted round "summit window", with a rotating text ring.
   Eyes follow the cursor and blink every few seconds. */
export default function Avatar({ ringText }: { ringText: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 400);
      setLook({ x: (dx / d) * 4 * k, y: (dy / d) * 2.6 * k });
    };
    window.addEventListener('pointermove', move);
    let t: number;
    const schedule = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 140);
        schedule();
      }, 2600 + Math.random() * 3200);
    };
    schedule();
    return () => { window.removeEventListener('pointermove', move); clearTimeout(t); };
  }, []);

  const text = `${ringText} • `.repeat(2);
  return (
    <motion.div ref={ref} className="avatar-wrap"
      initial={{ opacity: 0, scale: 0.85, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <svg className="avatar-ring" viewBox="0 0 200 200" aria-hidden>
        <defs><path id="ring-path" d="M100 100 m-88 0 a88 88 0 1 1 176 0 a88 88 0 1 1 -176 0" /></defs>
        <text><textPath href="#ring-path" startOffset="0" textLength="550" lengthAdjust="spacing">{text}</textPath></text>
      </svg>
      <div className="avatar-window">
        <div className="avatar-backdrop">
          <svg viewBox="0 0 300 300" preserveAspectRatio="none">
            <path d="M0 210 L60 120 L95 160 L150 70 L205 150 L240 110 L300 190 L300 300 L0 300 Z" fill="#AFC8E2" />
            <path d="M150 70 L172 102 L160 98 L150 110 L140 96 L130 100 Z M60 120 L74 141 L62 138 L54 146 L50 135 Z" fill="#F5FAFF" />
            <path d="M0 250 L80 190 L130 230 L200 180 L300 240 L300 300 L0 300 Z" fill="#7E9CC2" />
          </svg>
        </div>
        <AvatarSvg className="avatar-svg" look={look} blink={blink} />
      </div>
      <div className="avatar-tag" data-cursor="hi!">
        <span className="dot" /> Open to opportunities
      </div>
    </motion.div>
  );
}
