import Lenis from 'lenis';
import { useEffect, useState } from 'react';
import Altimeter from './components/Altimeter';
import Avalanche from './components/Avalanche';
import Terminal from './components/Terminal';
import Cursor from './components/Cursor';
import EasterEggs from './components/EasterEggs';
import Toasts from './components/Toasts';
import Nav from './components/Nav';
import Sky from './components/Sky';
import Snow from './components/Snow';
import { CAMPS } from './data';
import { About, Contact, Hero, Journey, Projects, Resume, Skills } from './sections';

export default function App() {
  const [active, setActive] = useState<string>('home');

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.15, anchors: { offset: -20 } });
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);

  // React mounts after the browser's first fragment lookup on a cold deep link.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!CAMPS.some(c => c.id === id)) return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled && location.hash === '#' + id) {
        document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const els = CAMPS.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Sky />
      <Snow />
      <Cursor />
      <Nav active={active} />
      <Altimeter active={active} />
      <EasterEggs />
      <Avalanche />
      <Terminal />
      <Toasts />
      <main>
        <Hero />
        <About />
        <Journey />
        <Skills />
        <Projects />
        <Resume />
        <Contact />
      </main>
    </>
  );
}
