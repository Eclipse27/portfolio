import SoundToggle from './SoundToggle';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useState } from 'react';
import { CAMPS, PROFILE } from '../data';

const initials = PROFILE.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

export default function Nav({ active }: { active: string }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(v > 30);
    setHidden(v > prev && v > 400 && !open);
  });
  const links = CAMPS.filter((c) => c.id !== 'home');

  return (
    <motion.header className={`nav${scrolled ? ' scrolled' : ''}`} animate={{ y: hidden ? -110 : 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
      <a href="#home" className="nav-logo" data-cursor="top" aria-label="RP, back to top">
        <svg viewBox="0 0 40 40" aria-hidden>
          <path d="M3 34 L16 12 L22 22 L27 15 L37 34 Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M16 12 L19.2 17.4 L16.6 16.6 L14 18.2 Z" fill="currentColor" />
        </svg>
        <span>{initials}</span>
      </a>
      <nav className="nav-links">
        {links.map((c) => (
          <a key={c.id} href={`#${c.id}`} className={c.id === active ? 'on' : ''}>
            {c.id === 'contact' ? 'Contact' : c.label}
            {c.id === active && <motion.span layoutId="nav-pill" className="nav-pill" />}
          </a>
        ))}
      </nav>
      <button className="world-toggle" data-switch="" aria-label="Switch world" title="Enter Byte Machine (Shift + W)" aria-keyshortcuts="Shift+W">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><rect x="2" y="4" width="20" height="14" rx="2" /><path d="M8 21h8M6 9l2 2-2 2m5 0h5" /></svg>
        <span>Switch world</span>
      </button>
      <SoundToggle />
      <a className="btn btn-ice nav-cta" href={`mailto:${PROFILE.email}`} data-cursor="say hi">Let’s talk</a>
      <button className={`nav-burger${open ? ' open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
        <span /><span />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="nav-sheet" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            {links.map((c, i) => (
              <motion.a key={c.id} href={`#${c.id}`} onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                <span className="mono">{String(c.alt)}m</span> {c.id === 'contact' ? 'Contact' : c.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
