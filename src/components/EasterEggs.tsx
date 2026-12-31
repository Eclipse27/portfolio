import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState, lazy, Suspense } from 'react';
import { SECRETS, emit, foundSecrets, toast, unlock } from '../lib/eggs';
const SkiGame = lazy(() => import('./SkiGame'));

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/* Global keyboard secrets, the console greeting, the ski game and the secrets panel. */
export default function EasterEggs() {
  const [game, setGame] = useState(false);
  const [panel, setPanel] = useState(false);
  const [found, setFound] = useState<string[]>([]);
  const closeGame = useCallback(() => setGame(false), []);

  useEffect(() => {
    setFound(foundSecrets());
    console.log(
      '%c\n        /\\\n       /  \\    /\\\n      /    \\  /  \\\n     /  /\\  \\/    \\\n    /__/  \\__\\_____\\\n',
      'color:#ffc285;font-family:monospace;font-size:12px',
    );
    console.log('%cHey, fellow developer 👋  Psst: press ~ for a terminal, type "snow" or "ski" on the page, or try the Konami code.', 'color:#ffba6c;font-size:13px');

    let seq: string[] = [], buf = '';
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      seq = [...seq, k].slice(-KONAMI.length);
      if (seq.join() === KONAMI.join()) {
        seq = [];
        document.documentElement.classList.add('quake');
        setTimeout(() => document.documentElement.classList.remove('quake'), 900);
        emit('snow:burst');
        unlock('konami', 'Cheat code accepted 🎮', 'The whole mountain shook. Old-school move.');
      }
      if (e.key.length === 1) {
        buf = (buf + e.key.toLowerCase()).slice(-12);
        if (buf.endsWith('snow')) { buf = ''; emit('snow:blizzard'); unlock('blizzard', 'Blizzard incoming ❄️', 'Hold on to your hat for a few seconds.'); }
        if (buf.endsWith('ski')) { buf = ''; setGame(true); }
      }
    };
    const onFound = (e: Event) => setFound((e as CustomEvent<string[]>).detail);
    const onSki = () => setGame(true);
    const onPanel = () => setPanel((v) => !v);
    window.addEventListener('keydown', onKey);
    window.addEventListener('egg:found', onFound);
    window.addEventListener('egg:ski', onSki);
    window.addEventListener('egg:panel', onPanel);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('egg:found', onFound);
      window.removeEventListener('egg:ski', onSki);
      window.removeEventListener('egg:panel', onPanel);
    };
  }, []);

  useEffect(() => { document.body.style.overflow = game ? 'hidden' : ''; }, [game]);

  return (
    <>
      <Suspense fallback={null}><AnimatePresence>{game && <SkiGame onClose={closeGame} />}</AnimatePresence></Suspense>
      <AnimatePresence>
        {panel && (
          <motion.div className="secrets" data-lenis-prevent="" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            <div className="secrets-head">
              <strong>Secrets</strong>
              <span className="mono">{found.length}/{SECRETS.length}</span>
              <button className="modal-x" onClick={() => setPanel(false)} aria-label="Close">✕</button>
            </div>
            <div className="secrets-bar"><span style={{ width: `${(found.length / SECRETS.length) * 100}%` }} /></div>
            <ul>
              {SECRETS.map((s) => (
                <li key={s.id} className={found.includes(s.id) ? 'done' : ''}>
                  <span className="tick">{found.includes(s.id) ? '✓' : '?'}</span>{s.hint}
                </li>
              ))}
            </ul>
            <button className="btn btn-ghost sm" onClick={() => { setPanel(false); setGame(true); }}>Play Ski Run</button>
            <button className="secrets-reset" onClick={() => { setPanel(false); emit('rp:open','kit'); }}>Both worlds</button>
            {found.length > 0 && (
              <button className="secrets-reset" onClick={() => { localStorage.removeItem('rp-secrets'); localStorage.removeItem('rp-drive'); localStorage.removeItem('rp-flag'); emit('rp:refresh'); setFound([]); toast('Secrets reset', 'Happy hunting, again.'); }}>reset</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* Small clickable hidden things placed inside sections. */
export function Hidden({ id, className, title, text, children }: { id: 'yeti' | 'snowman' | 'mitten'; className: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <button className={`hidden-thing ${className}`} aria-label="A hidden secret"
      onClick={() => { unlock(id, title, text); emit('snow:puff'); }}>
      {children}
    </button>
  );
}
