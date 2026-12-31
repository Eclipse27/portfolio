import { useEffect, useRef, useState } from 'react';

/* Custom cursor: a crisp dot plus a trailing ice ring. The ring grows over
   links and buttons and shows a small label from data-cursor. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);
  const [down, setDown] = useState(false);
  const [enabled] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    const pos = { x: -100, y: -100 }, r = { x: -100, y: -100 };
    let raf = 0;
    const move = (e: PointerEvent) => {
      pos.x = e.clientX; pos.y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      const el = (e.target as HTMLElement).closest('a, button, [data-cursor]') as HTMLElement | null;
      setActive(!!el);
      setLabel(el?.dataset.cursor ?? '');
    };
    const loop = () => {
      r.x += (pos.x - r.x) * 0.18; r.y += (pos.y - r.y) * 0.18;
      if (ring.current) ring.current.style.transform = `translate(${r.x}px, ${r.y}px)`;
      raf = requestAnimationFrame(loop);
    };
    const dn = () => {
      setDown(true);
      window.dispatchEvent(new Event('snow:puff'));
    }, up = () => setDown(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', dn);
    window.addEventListener('pointerup', up);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', dn);
      window.removeEventListener('pointerup', up);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={ring} className={`cursor-ring${active ? ' is-active' : ''}${label ? ' has-label' : ''}${down ? ' is-down' : ''}`} aria-hidden>
        <svg viewBox="-24 -24 48 48" className="ice-ring" fill="none" stroke="currentColor">
          {[0,60,120,180,240,300].map(a => <path key={a} transform={`rotate(${a})`} d="M0 -5V-23M-4-18L0-14 4-18M-3-12L0-9 3-12M0-17L14.72-8.5" />)}
        </svg>
        <div className="cursor-ring-inner">{label && <span>{label}</span>}</div>
      </div>
      <div ref={dot} className={`cursor-dot${label ? " hide" : ""}`} aria-hidden><div /></div>
    </>
  );
}
