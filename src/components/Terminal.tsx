import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CASES } from '../cases';
import { CAMPS, PROFILE, PROJECTS, SKILLS } from '../data';
import { emit, toast, unlock } from '../lib/eggs';
import { setSound, soundOn } from '../lib/sound';
import { describe, getWeather, joke } from '../lib/weather';

/* Press ~ (or `) anywhere for a small terminal. Everything on the site, as commands. */

type Line = { kind: 'in' | 'out' | 'err'; body: ReactNode; cwd?: string };

const SECTIONS: Record<string, string> = { home: 'home', about: 'about', journey: 'journey', skills: 'skills', projects: 'projects', resume: 'resume', summit: 'contact', contact: 'contact' };
const COMMANDS = ['why-hire-rajat','architecture nourishnet','architecture fraudlens','architecture energy','simulate interview','coffee','experience','sudo hire rajat','unlock secrets','void','byte', 'help', 'whoami', 'about', 'ls', 'open', 'resume', 'skills', 'contact', 'socials', 'cd', 'weather', 'date', 'snow', 'ski', 'avalanche', 'sound', 'secrets', 'echo', 'history', 'clear', 'exit'];

const A = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target={href.startsWith('/') ? '_top' : '_blank'} rel="noreferrer">{children}</a>;

export default function Terminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState('');
  const [cwd, setCwd] = useState('~');
  const hist = useRef<string[]>([]);
  const hi = useRef(-1);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable;
      if ((e.key === '`' || e.key === '~') && !typing) { e.preventDefault(); setOpen((v) => !v); }
      if (e.key === 'Escape') setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('egg:terminal', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('egg:terminal', onOpen); };
  }, []);

  useEffect(() => {
    if (!open) return;
    if (!lines.length) {
      setLines([{ kind: 'out', body: <>Welcome to <b>basecamp</b>, altitude {CAMPS[0].alt.toLocaleString('en-IN')} m. Type <b>help</b> to see what you can do.</> }]);
    }
    setTimeout(() => input.current?.focus(), 60);
  }, [open, lines.length]);

  useEffect(() => { body.current?.scrollTo({ top: body.current.scrollHeight }); }, [lines]);

  const print = (...b: Line[]) => setLines((l) => [...l, ...b]);
  const out = (b: ReactNode): Line => ({ kind: 'out', body: b });
  const err = (b: ReactNode): Line => ({ kind: 'err', body: b });

  function goTo(id: string) {
    setOpen(false);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 250);
  }

  function findProject(q: string) {
    const n = Number(q);
    if (n >= 1 && n <= PROJECTS.length) return PROJECTS[n - 1];
    return PROJECTS.find((p) => p.name.toLowerCase().replace(/[^a-z]/g, '').startsWith(q.toLowerCase().replace(/[^a-z]/g, '')));
  }

  async function run(raw: string) {
    const cmd = raw.trim();
    print({ kind: 'in', body: cmd, cwd });
    if (!cmd) return;
    hist.current = [cmd, ...hist.current].slice(0, 50); hi.current = -1;
    const [name, ...args] = cmd.split(/\s+/);
    const arg = args.join(' ');
    const explore = new Map([['why-hire-rajat','brief'],['sudo hire rajat','brief'],['architecture','map'],['architecture nourishnet','show-0'],['architecture fraudlens','show-1'],['architecture energy','show-2'],['simulate interview','interview'],['unlock secrets','kit'],['void','void']]).get(cmd.toLowerCase());
    if(explore){setOpen(false);emit('rp:open',explore);return}
    switch (name.toLowerCase()) {
      case 'coffee': return print(out('One hot coffee at base camp. Your fingers can type again.'));
      case 'experience': goTo('journey'); return;
      case 'help':
        return print(out(
          <div className="term-grid">
            {[
              ['whoami', 'who is this guy'], ['about', 'the short version'], ['ls', 'list sections · ls projects'],
              ['open <n|name>', 'open a project (case study if there is one)'], ['resume', 'open my resume'],
              ['skills', 'what I work with'], ['contact', 'email (copied for you)'], ['socials', 'GitHub, LinkedIn'],
              ['cd <section>', 'climb to a section · cd summit'], ['weather', 'live at base camp'], ['date', 'time in Chennai'],
              ['snow · ski · avalanche', 'you know you want to'], ['sound on|off', 'mountain wind'], ['secrets', 'how many have you found?'],
              ['byte', 'switch to Byte Machine'], ['why-hire-rajat · simulate interview', 'hiring overview and Q&A'], ['architecture nourishnet', 'explore the pipeline'], ['unlock secrets', 'both worlds and scores'],
              ['clear · exit', 'tidy up · close (Esc works too)'],
            ].map(([c, d]) => <div key={c}><b>{c}</b><span>{d}</span></div>)}
          </div>,
        ));
      case 'whoami':
        return print(out(<>{PROFILE.name} · {PROFILE.role} · {PROFILE.location}<br />Final-year CSE (Cloud Computing) at SRM, class of 2027. {PROFILE.tagline}</>));
      case 'about':
        return print(...PROFILE.about.map((p) => out(p)));
      case 'ls':
        if (/proj/i.test(arg)) {
          return print(out(<div className="term-list">{PROJECTS.map((p, i) => (
            <div key={p.name}><span className="term-dim">{String(i + 1).padStart(2, '0')}</span> {p.name}{CASES.some((c) => c.name === p.name) && <span className="term-ok"> [case study]</span>}</div>
          ))}</div>), out(<span className="term-dim">try: open 1</span>));
        }
        return print(out(<span>about/  journey/  skills/  <b>projects/</b>  resume.pdf  summit/</span>));
      case 'open': case 'cat': case 'view': {
        if (!arg) return print(err('open what? try: ls projects, then open 1'));
        if (/resume/i.test(arg)) { window.open(PROFILE.resumeUrl, '_blank'); return print(out('Opening resume.pdf…')); }
        const p = findProject(arg);
        if (!p) return print(err(`no project matching “${arg}”. try: ls projects`));
        const c = CASES.find((x) => x.name === p.name);
        const href = c ? `/projects/${c.slug}` : p.live || p.repo;
        if (!href) return print(err('that one has no link yet'));
        if (c) window.open(href,'_top'); else window.open(href, '_blank');
        return print(out(<>Opening {p.name} → <A href={href}>{href.replace('https://', '')}</A></>));
      }
      case 'resume':
        window.open(PROFILE.resumeUrl, '_blank');
        return print(out('Opening resume.pdf…'));
      case 'skills':
        return print(...SKILLS.map((g) => out(<><b>{g.group}</b> <span className="term-dim">·</span> {g.items.join(', ')}</>)));
      case 'contact': case 'email':
        navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
        return print(out(<><A href={`mailto:${PROFILE.email}`}>{PROFILE.email}</A> <span className="term-ok">(copied)</span></>));
      case 'socials':
        return print(out(<>GitHub   <A href={PROFILE.github}>{PROFILE.github.replace('https://', '')}</A></>), out(<>LinkedIn <A href={PROFILE.linkedin}>linkedin.com/in/…</A></>));
      case 'cd': {
        const t = arg.replace(/\/$/, '').toLowerCase();
        if (!t || t === '~' || t === '..' || t === '/') { setCwd('~'); goTo('home'); return; }
        const id = SECTIONS[t];
        if (!id) return print(err(`cd: no such camp: ${arg}`));
        setCwd(`~/${t}`); goTo(id); return;
      }
      case 'pwd':
        return print(out(`/mountains/${cwd.replace('~', 'basecamp')}`));
      case 'weather': {
        const w = await getWeather();
        if (!w) return print(err('the weather station is not answering. try again later.'));
        return print(out(<>Chennai right now: <b>{w.temp}°C</b>, {describe(w.code)}. {joke(w.temp)}</>));
      }
      case 'date':
        return print(out(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' }) + ' (IST)'));
      case 'snow':
        emit('snow:blizzard'); unlock('blizzard', 'Blizzard incoming ❄️', 'Hold on to your hat for a few seconds.');
        return print(out('Blizzard incoming…'));
      case 'ski':
        setOpen(false); emit('egg:ski'); return;
      case 'avalanche':
        setOpen(false); setTimeout(() => emit('egg:avalanche'), 300); return;
      case 'sound': {
        const v = arg === 'off' ? false : arg === 'on' ? true : !soundOn();
        setSound(v); return print(out(v ? 'Wind on. Clicks crunch like snow.' : 'Sound off.'));
      }
      case 'secrets':
        setOpen(false); emit('egg:panel'); return;
      case 'echo':
        return print(out(arg));
      case 'history':
        return print(...[...hist.current].reverse().map((h, i) => out(<><span className="term-dim">{String(i + 1).padStart(3, ' ')}</span>  {h}</>)));
      case 'byte':
        setOpen(false); emit('world:switch'); return;
      case 'clear':
        return setLines([]);
      case 'exit': case 'quit':
        return setOpen(false);
      case 'sudo':
        return print(err('Nice try. Climbing takes legs, not root.'));
      case 'rm':
        return print(err('rm: permission denied. The mountain stays.'));
      case 'vim': case 'nano': case 'emacs':
        return print(err(`${name}: let’s not start that debate up here.`));
      case 'hire': case 'hire-me':
        toast('Great choice 🧗', 'Opening an email to Rajat.');
        window.location.href = `mailto:${PROFILE.email}?subject=Let%27s%20talk`;
        return print(out('Opening your mail app…'));
      default:
        return print(err(<>command not found: {name}. Try <b>help</b>.</>));
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); run(value); setValue(''); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const h = hist.current; if (!h.length) return; hi.current = Math.min(h.length - 1, hi.current + 1); setValue(h[hi.current]); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi.current = Math.max(-1, hi.current - 1); setValue(hi.current < 0 ? '' : hist.current[hi.current]); }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const m = COMMANDS.filter((c) => c.startsWith(value.trim()));
      if (m.length === 1) setValue(m[0] + ' ');
      else if (m.length > 1) print({ kind: 'in', body: value, cwd }, out(m.join('   ')));
    } else if (e.key === 'Escape' || e.key === '`') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="term-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div className="term" role="dialog" aria-label="Terminal" onClick={(e) => { e.stopPropagation(); input.current?.focus(); }}
            initial={{ y: 30, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.97 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            <div className="term-bar">
              <button onClick={() => setOpen(false)} aria-label="Close terminal" /><i /><i />
              <span className="mono">rajat@basecamp: {cwd}</span>
            </div>
            <div className="term-body mono" ref={body} data-lenis-prevent>
              {lines.map((l, i) => (
                <div key={i} className={`term-line ${l.kind}`}>
                  {l.kind === 'in' && <span className="term-prompt">rajat@basecamp:{l.cwd}$ </span>}{l.body}
                </div>
              ))}
              <div className="term-line in term-input">
                <span className="term-prompt">rajat@basecamp:{cwd}$ </span>
                <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown}
                  spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label="Command" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
