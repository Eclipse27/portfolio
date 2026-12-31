import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import Alpine from './components/Alpine';
import Avatar from './components/Avatar';
import Climbers from './components/Climbers';
import CrevasseRig from './components/CrevasseRig';
import { Hidden } from './components/EasterEggs';
import { SECRETS, emit, foundSecrets } from './lib/eggs';
import Mountains from './components/Mountains';
import { Reveal, SectionHead, ease } from './components/Reveal';
import { ACHIEVEMENTS, CAMPS, JOURNEY, PROFILE, PROJECTS, SKILLS, type Project } from './data';
import { hash, ridgePath } from './lib/ridge';
import { caseForProject } from './cases';
import { describe, joke, useWeather } from './lib/weather';

const alt = (id: string) => CAMPS.find((c) => c.id === id)!.alt;

/* ---------------- Hero ---------------- */
export function Hero() {
  const weather = useWeather();
  const words = `Hi, I’m ${PROFILE.firstName}.`.split(' ');
  let n = 0;
  return (
    <section id="home" className="hero">
      <Mountains />
      <Alpine />
      <div className="hero-inner container">
        <div className="hero-copy">
          <motion.div className="hero-chip" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
            <span className="mono">BASE · {CAMPS[0].alt} m</span><span className="chip-sep" />{PROFILE.location}
            {weather && <span className="chip-weather" title={`Live in Chennai right now: ${describe(weather.code)}. ${joke(weather.temp)}`}>{weather.temp}°C</span>}
          </motion.div>
          <h1 className="hero-title" aria-label={`Hi, I’m ${PROFILE.firstName}.`}>
            {words.map((w, wi) => (
              <span className="word" key={wi}>
                {w.split('').map((ch) => {
                  const i = n++;
                  return (
                    <motion.span key={i} className={`ch${w.startsWith(PROFILE.firstName) ? ' accent' : ''}`} aria-hidden
                      initial={{ y: -60, opacity: 0, rotate: (i % 2 ? 1 : -1) * 12, filter: 'blur(8px)' }}
                      animate={{ y: 0, opacity: 1, rotate: 0, filter: 'blur(0px)' }}
                      transition={{ delay: 0.35 + i * 0.045, duration: 0.9, ease }}>{ch}</motion.span>
                  );
                })}
              </span>
            ))}
          </h1>
          <motion.p className="hero-role" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.8 }}>
            {PROFILE.role} <span className="hand">— {PROFILE.tagline}</span>
          </motion.p>
          <motion.p className="hero-intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: 0.8 }}>
            {PROFILE.intro}
          </motion.p>
          <motion.div className="hero-ctas" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.8 }}>
            <a href="#projects" className="btn btn-solid" data-cursor="climb">See my work <Arrow /></a>
            <a href="#contact" className="btn btn-ghost" data-cursor="hello">Say hello</a>
            <button className="rp-hire" data-rp="brief" data-cursor="hire">I’m hiring ↗</button>
            <Socials />
          </motion.div>
        </div>
        <Avatar ringText="ALWAYS BUILDING • LEARNING • EXPLORING • DEPLOYING • " />
      </div>
      <Hidden id="yeti" className="yeti" title="You found the Yeti! 🦶" text="He’s shy, but he likes you.">
        <svg viewBox="0 0 80 70" width="80" height="70">
          <g className="yeti-body">
            <path d="M14 70 C12 40 22 18 40 18 C58 18 68 40 66 70 Z" fill="#eef4fa" />
            <path d="M14 46 C6 42 4 34 8 30 C12 34 14 38 18 40 Z M66 46 C74 42 76 34 72 30 C68 34 66 38 62 40 Z" fill="#e2ecf5" />
            <path d="M26 30 C28 22 52 22 54 30 C54 40 26 40 26 30 Z" fill="#8fb3d6" />
            <circle cx="34" cy="30" r="2.6" fill="#0b1730" /><circle cx="46" cy="30" r="2.6" fill="#0b1730" />
            <path d="M35 36 Q40 39 45 36" stroke="#0b1730" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M24 20 l3 -6 l3 5 l3 -7 l3 6 l3 -6 l3 6 l3 -7 l3 6 l3 -5 l2 6" fill="#eef4fa" />
          </g>
          <path d="M0 70 C10 54 26 52 40 56 C54 52 70 54 80 70 Z" fill="#f5faff" />
        </svg>
      </Hidden>
      <motion.a href="#about" className="scroll-cue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} data-cursor="go">
        <span className="mono">Start the climb</span>
        <span className="cue-line"><span /></span>
      </motion.a>
    </section>
  );
}

export function Arrow() {
  return <svg className="arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function Socials() {
  return (
    <div className="socials">
      <a href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub" data-cursor="github">
        <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" /></svg>
      </a>
      <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" data-cursor="linkedin">
        <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>
      </a>
      <a href={`mailto:${PROFILE.email}`} aria-label="Email" data-cursor="email">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </a>
    </div>
  );
}

/* ---------------- About ---------------- */
export function About() {
  return (
    <section id="about" className="section container">
      <SectionHead alt={alt('about')} kicker="About" title={<>A little about <em>me</em></>} />
      <div className="about-grid">
        <div className="about-text">
          {PROFILE.about.map((p, i) => <Reveal key={i} delay={i * 0.1}><p>{p}</p></Reveal>)}
        </div>
        <Reveal delay={0.15}>
          <CrevasseRig>
          <div className="trail-sign">
            <div className="sign-top"><span className="mono">FIELD NOTES</span><span className="mono">N 12°49′ · E 80°02′</span></div>
            {PROFILE.quickFacts.map((f) => (
              <div className="sign-row" key={f.k}><span>{f.k}</span><strong>{f.v}</strong></div>
            ))}
            <div className="sign-foot">
              <svg viewBox="0 0 120 30" aria-hidden><path d="M0 28 L20 10 L32 20 L50 4 L70 22 L84 12 L104 26 L120 18" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </div>
          </div>
          </CrevasseRig>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Journey ---------------- */
export function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const len = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });
  return (
    <section id="journey" className="section container">
      <SectionHead alt={alt('journey')} kicker="Journey" title={<>The trail <em>so far</em></>} />
      <div className="trail" ref={ref}>
        <svg className="trail-path" viewBox="0 0 60 1000" preserveAspectRatio="none" aria-hidden>
          <path d="M30 0 C 55 120, 5 220, 30 340 S 55 560, 30 680 S 5 880, 30 1000" className="trail-bg" />
          <motion.path d="M30 0 C 55 120, 5 220, 30 340 S 55 560, 30 680 S 5 880, 30 1000" className="trail-fg" style={{ pathLength: len }} />
        </svg>
        {JOURNEY.map((j, i) => (
          <Reveal key={i} className="trail-item" delay={0.05}>
            <div className="trail-pin"><span /></div>
            <div className="trail-card">
              <div className="trail-meta"><span className="mono">{j.period}</span>{j.place && <span className="mono muted">{j.place}</span>}</div>
              <h3>{j.title} <span className="at">@ {j.org}</span></h3>
              <p>{j.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
      {ACHIEVEMENTS.length > 0 && (
        <div className="flags">
          <Reveal><h3 className="flags-title"><Flag /> Highlights</h3></Reveal>
          <div className="flags-grid">
            {ACHIEVEMENTS.map((a, i) => (
              <Reveal key={i} delay={i * 0.06} className="flag-card"><span className="flag-n mono">{String(i + 1).padStart(2, '0')}</span>{a}</Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function Flag() {
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M5 22V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path className="flag-cloth" d="M5 4h12l-3 4 3 4H5z" fill="currentColor" /></svg>;
}

/* ---------------- Skills ---------------- */
const GEAR_ICONS: Record<string, React.ReactNode> = {
  0: <path d="M8 6 3 12l5 6M16 6l5 6-5 6M14 4l-4 16" />,
  1: <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M3 9h18M8 21h8" /></>,
  2: <path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z" />,
  3: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  4: <><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></>,
  5: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />,
};

export function Skills() {
  return (
    <section id="skills" className="section container">
      <Hidden id="snowman" className="snowman" title="Snowman spotted ⛄" text="Rajat built him during a long compile.">
        <svg viewBox="0 0 40 56" width="40" height="56">
          <circle cx="20" cy="42" r="13" fill="#f5faff" /><circle cx="20" cy="22" r="9" fill="#f5faff" />
          <rect x="13" y="6" width="14" height="5" rx="1" fill="#1b2333" /><rect x="15" y="0" width="10" height="8" rx="1" fill="#1b2333" />
          <circle cx="17" cy="20" r="1.2" fill="#1b2333" /><circle cx="23" cy="20" r="1.2" fill="#1b2333" />
          <path d="M20 23 L27 24.5 L20 25.5 Z" fill="#f08a3c" />
          <path d="M12 30 C16 33 24 33 28 30 L28 33 C24 35 16 35 12 33 Z" fill="#e05d5d" />
          <circle cx="20" cy="40" r="1.3" fill="#1b2333" /><circle cx="20" cy="46" r="1.3" fill="#1b2333" />
          <path d="M8 36 L1 30 M32 36 L39 30" stroke="#6b4a33" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </Hidden>
      <SectionHead alt={alt('skills')} kicker="Skills" title={<>What I <em>work with</em></>} />
      <button id="rp-usb" data-rp="drive" data-cursor="pick up" aria-label="Recover frozen USB">
        <svg viewBox="0 0 46 26" width="48" aria-hidden="true"><path fill="#d8eeff" d="M2 6h18v14H2z"/><path fill="#517391" d="M6 8h4v3H6zm0 7h4v3H6z"/><path fill="#88c6ec" d="M14 2h25l5 5v13l-5 4H14z"/><path fill="none" stroke="white" strokeWidth="1.8" d="M29 5v16m-7-12 14 8m-14 0 14-8"/></svg>
        Frozen USB
      </button>
      <div className="gear-grid">
        {SKILLS.map((g, gi) => (
          <Reveal key={g.group} delay={gi * 0.08} className="gear-card">
            <div className="gear-head">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{GEAR_ICONS[gi % 6]}</svg>
              <h3>{g.group}</h3>
              <span className="mono muted">{String(g.items.length).padStart(2, '0')}</span>
            </div>
            <div className="chips">
              {g.items.map((s, i) => (
                <motion.span key={s} className="chip" initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.04, duration: 0.4 }}>{s}</motion.span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
      <Marquee items={SKILLS.flatMap((g) => g.items)} />
    </section>
  );
}

function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {row.map((s, i) => <span key={i}>{s}<svg viewBox="0 0 10 10" width="10" height="10"><path d="M5 0v10M0 5h10M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1" /></svg></span>)}
      </div>
    </div>
  );
}

/* ---------------- Projects ---------------- */
export function Projects() {
  const [filter, setFilter] = useState<'all' | 'resume' | 'github'>('all');
  const list = PROJECTS.filter((p) => filter === 'all' || p.source === filter);
  const tabs = [['all', 'All'], ['resume', 'Featured'], ['github', 'From GitHub']] as const;
  return (
    <section id="projects" className="section container">
      <Hidden id="mitten" className="mitten" title="Lost mitten returned 🧤" text="Some climber’s fingers thank you.">
        <svg viewBox="0 0 30 36" width="26" height="31">
          <path d="M8 34 L8 14 C8 6 22 4 23 13 L24 22 C27 18 30 20 28 24 L23 31 L22 34 Z" fill="#e05d5d" />
          <rect x="7" y="29" width="16" height="6" rx="1.5" fill="#f5faff" />
          <path d="M11 12 L20 12 M11 17 L21 17 M11 22 L21 22" stroke="#b84545" strokeWidth="1.2" />
        </svg>
      </Hidden>
      <SectionHead alt={alt('projects')} kicker="Projects" title={<>Things I’ve <em>built</em></>} />
      <Reveal className="tabs">
        {tabs.map(([k, l]) => (
          <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>
            {l}{filter === k && <motion.span layoutId="tab-pill" className="tab-pill" />}
          </button>
        ))}
      </Reveal>
      <motion.div layout className="peaks">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => <PeakCard key={p.name} p={p} i={i} />)}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function PeakCard({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const d = useMemo(() => ridgePath(hash(p.name), 400, 120, 120, 95, 3), [p.name]);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current!; const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  };
  const onLeave = () => { ref.current?.style.setProperty('--rx', '0deg'); ref.current?.style.setProperty('--ry', '0deg'); };
  return (
    <motion.article ref={ref} layout className="peak-card" onPointerMove={onMove} onPointerLeave={onLeave}
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease }}>
      <div className="peak-art">
        <svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden>
          <defs><linearGradient id={`pk${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8F3FB" /><stop offset="1" stopColor="#6E8FB8" /></linearGradient></defs>
          <path d={d} fill={`url(#pk${i})`} />
        </svg>
        <span className="peak-no mono">#{String(i + 1).padStart(2, '0')}</span>
        {p.source === 'github' && <span className="peak-src mono">GitHub</span>}
      </div>
      <div className="peak-body">
        <h3>{p.name}</h3>
        {p.highlight && <div className="peak-hl mono">▲ {p.highlight}</div>}
        <p>{p.summary}</p>
        <div className="peak-stack">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
        <div className="peak-links">
          {caseForProject(p.name) && <a href={`/projects/${caseForProject(p.name)!.slug}`} target="_top" className="peak-case" data-cursor="read">Case study <Arrow /></a>}
          {p.repo && <a href={p.repo} target="_blank" rel="noreferrer" data-cursor="code">Code <Arrow /></a>}
          {p.live && <a href={p.live} target="_blank" rel="noreferrer" data-cursor="visit">Live <Arrow /></a>}
        </div>
      </div>
      <div className="peak-frost" />
    </motion.article>
  );
}

/* ---------------- Resume ---------------- */
const LINES = ['Want to see my resume?', 'Here you go.'];

export function Resume() {
  const [stage, setStage] = useState<'idle' | 'typing' | 'ready'>('idle');
  const [typed, setTyped] = useState(['', '']);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (stage !== 'typing') return;
    let li = 0, ci = 0; let t: number;
    const step = () => {
      const line = LINES[li];
      ci++;
      const idx = li, text = line.slice(0, ci);
      setTyped((prev) => { const n = [...prev]; n[idx] = text; return n; });
      if (ci >= line.length) {
        li++; ci = 0;
        if (li >= LINES.length) { t = window.setTimeout(() => setStage('ready'), 250); return; }
        t = window.setTimeout(step, 450); return;
      }
      t = window.setTimeout(step, 38 + Math.random() * 40);
    };
    t = window.setTimeout(step, 250);
    return () => clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    document.body.style.overflow = open ? 'hidden' : '';
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  return (
    <section id="resume" className="section container">
      <SectionHead alt={alt('resume')} kicker="Resume" title={<>The full <em>picture</em></>} />
      <Reveal>
        <div className={`resume-card stage-${stage}`}>
          <svg className="resume-topo" viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden>
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse key={i} cx="470" cy="150" rx={30 + i * 34} ry={18 + i * 20} fill="none" stroke="currentColor" strokeWidth="1" />
            ))}
          </svg>
          {stage === 'idle' && (
            <button className="resume-start" onClick={() => setStage('typing')} data-cursor="open">
              <span className="resume-icon">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" /><path d="M9 4v14M15 6v14" /></svg>
              </span>
              <span><strong>Open my resume</strong><span className="muted">Education, experience and skills on one page.</span></span>
              <Arrow />
            </button>
          )}
          {stage !== 'idle' && (
            <div className="resume-type">
              {typed.map((t, i) => (t || (i === 0 && stage === 'typing')) ? (
                <p key={i} className={i === 1 ? 'big' : ''}>
                  {t}
                  {stage === 'typing' && (i === 1 ? typed[1] : !typed[1]) && <span className="caret" />}
                </p>
              ) : null)}
              <AnimatePresence>
                {stage === 'ready' && (
                  <motion.div className="resume-actions" initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease }}>
                    <button className="btn btn-solid" onClick={() => setOpen(true)} data-cursor="view">View resume <Arrow /></button>
                    <a className="btn btn-ghost" href={PROFILE.resumeUrl} download data-cursor="save">Download PDF</a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </Reveal>
      <AnimatePresence>
        {open && (
          <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div className="modal-sheet" initial={{ y: 60, scale: 0.96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.5, ease }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-bar">
                <span className="mono">resume.pdf</span>
                <div>
                  <a href={PROFILE.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-ghost sm">Open in new tab</a>
                  <button className="modal-x" onClick={() => setOpen(false)} aria-label="Close">✕</button>
                </div>
              </div>
              <iframe src={`${PROFILE.resumeUrl}#view=FitH`} title="Resume" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------------- Contact (Summit) ---------------- */
export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(PROFILE.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const flagY = useTransform(scrollYProgress, [0.3, 0.8], [60, 0]);
  return (
    <section id="contact" className="summit" ref={ref}>
      <div className="container summit-inner">
        <Reveal className="kicker center"><span className="mono">{alt('contact').toLocaleString('en-IN')} m</span><span className="kicker-line" />Summit</Reveal>
        <Reveal delay={0.1}><h2 className="summit-title">You made it to the top.<br /><em>Let’s talk.</em></h2></Reveal>
        <Reveal delay={0.2}><p className="summit-sub">Whether it’s an internship, a project or just a hello, my inbox is open.</p></Reveal>
        <Reveal delay={0.3} className="summit-actions">
          <a href={`mailto:${PROFILE.email}`} className="btn btn-solid lg" data-cursor="write">{PROFILE.email}</a>
          <button className="btn btn-ghost lg" onClick={copy} data-cursor="copy">{copied ? 'Copied ✓' : 'Copy email'}</button>
        </Reveal>
        <Reveal delay={0.4}><Socials /></Reveal>
        <Reveal delay={0.5}>
          <button className="ski-cta" onClick={() => emit('egg:ski')} data-cursor="play">
            <span>⛷️</span> Need a break? <strong>Ski back down</strong>
          </button>
        </Reveal>
      </div>
      <button id="rp-plant" data-rp="flag" data-cursor="claim">Plant your flag ⚑</button>
      <div className="summit-peak" aria-hidden>
        <motion.svg className="summit-flag" viewBox="0 0 40 60" style={{ y: flagY }}>
          <path d="M6 58V4" stroke="#F5FAFF" strokeWidth="2.5" strokeLinecap="round" />
          <path className="flag-cloth" d="M7 4h32l-5 9 5 9H7z" fill="#F4A86E" />
          <text id="rp-initials" x="21" y="16" textAnchor="middle" fontSize="10" fontWeight="800" fill="#371804" />
        </motion.svg>
        <Climbers />
        <svg viewBox="0 0 1600 300" preserveAspectRatio="none">
          <path d="M0 300 L0 230 L300 170 L560 210 L800 40 L1040 200 L1300 160 L1600 230 L1600 300 Z" fill="#F2F7FC" />
          <path d="M800 40 L1040 200 L1300 160 L1600 230 L1600 300 L820 300 Z" fill="#D5E3F1" />
        </svg>
      </div>
      <footer className="footer container">
        <span>© {Math.max(new Date().getFullYear(), 2027)} {PROFILE.name}</span>
        <span className="footer-links">
          <button onClick={() => emit('egg:terminal')} data-cursor="~">Terminal <kbd>~</kbd></button>
          <button onClick={() => emit('egg:panel')} data-cursor="psst">Secrets <SecretCount /></button>
          <span className="mono">Designed &amp; built by me · {CAMPS[CAMPS.length - 1].alt} m</span>
        </span>
      </footer>
    </section>
  );
}

function SecretCount() {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(foundSecrets().length);
    const on = (e: Event) => setN((e as CustomEvent<string[]>).detail.length);
    window.addEventListener('egg:found', on);
    return () => window.removeEventListener('egg:found', on);
  }, []);
  return <span className="mono">{n}/{SECRETS.length}</span>;
}
