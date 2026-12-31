import { useEffect, useRef, useState, type ReactNode } from 'react';
import { toast, unlock } from '../lib/eggs';
import { thud } from '../lib/sound';

/* The Field Notes card hangs from a rope that runs over a pulley to a ladder.
   Lift (press and hold) the card and the rope slackens, so the ladder drops across
   the crevasse and the stranded climbers walk over. Let go too early and the ladder
   swings back up: anyone on it falls, and the card turns an ominous red. */

const VW = 520, VH = 150;            // scene viewBox; its bottom edge is the card's top edge
const LEDGE = 78;                     // rock surface height
const GAP_L = 150, GAP_R = 370;       // crevasse edges
const HINGE = { x: GAP_R, y: LEDGE }; // ladder hinge on the right rock
const LADDER = 232;
const UP = 52;                        // resting ladder angle, degrees
const PULLEY = { x: 500, y: 20 };
const LIFT = 26;                      // how far the card rises (px) when held
const SPEED = 72;                     // walking speed, scene units per second

const START = [112, 78, 44];          // front climber first
const GOAL = [466, 436, 406];
const LOOK = [
  { helmet: '#f4a86e', jacket: '#2b4c78' },
  { helmet: '#ffd166', jacket: '#a23e48' },
  { helmet: '#7cf5c8', jacket: '#3d5a80' },
];

type State = 'wait' | 'walk' | 'across' | 'fall' | 'gone';
type Guy = { x: number; y: number; vy: number; rot: number; op: number; s: State };
const fresh = (): Guy[] => START.map((x) => ({ x, y: LEDGE, vy: 0, rot: 0, op: 1, s: 'wait' }));

function Climber({ g, look, walking }: { g: Guy; look: (typeof LOOK)[number]; walking: boolean }) {
  return (
    <g transform={`translate(${g.x} ${g.y}) rotate(${g.rot})`} opacity={g.op} className={`rig-guy${walking ? ' walking' : ''}`}>
      <g transform="translate(-10 -28)">
        <path className="leg l1" d="M9 19 L7 28" stroke="#1b2333" strokeWidth="2.4" strokeLinecap="round" />
        <path className="leg l2" d="M11 19 L13 28" stroke="#1b2333" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="4" y="10" width="5" height="8" rx="1.5" fill="#55606e" />
        <rect x="7" y="10" width="7" height="10" rx="2" fill={look.jacket} />
        <circle cx="11" cy="7" r="3.2" fill="#d8a07a" />
        <path d="M7.6 6.6 a3.4 3.4 0 0 1 6.8 0 z" fill={look.helmet} />
        <path d="M13 12 L17 15" stroke={look.jacket} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M17 15 L18 8 L20 9" stroke="#c9d4e2" strokeWidth="1.2" fill="none" />
      </g>
    </g>
  );
}

export default function CrevasseRig({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const sim = useRef({ lift: 0, holding: false, guys: fresh(), outcome: '' as '' | 'doom' | 'safe', resetAt: 0, scale: 1 });
  const [, setFrame] = useState(0);
  const [outcome, setOutcome] = useState<'' | 'doom' | 'safe'>('');

  useEffect(() => {
    const el = wrap.current!;
    let raf = 0, last = 0, visible = false;
    const ro = new ResizeObserver(() => { sim.current.scale = VW / el.getBoundingClientRect().width; });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(el);

    function settle(o: '' | 'doom' | 'safe') { sim.current.outcome = o; setOutcome(o); }

    function tick(now: number) {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const S = sim.current;
      S.lift += ((S.holding ? LIFT : 0) - S.lift) * Math.min(1, dt * 9);
      const angle = UP * (1 - S.lift / LIFT);
      const down = angle < 2.5;

      S.guys.forEach((g, i) => {
        if (g.s === 'fall') {
          g.vy += 900 * dt; g.y += g.vy * dt; g.rot += 260 * dt * (i % 2 ? -1 : 1);
          if (g.y > VH + 20) g.op = Math.max(0, g.op - dt * 3);
          if (g.op === 0) g.s = 'gone';
          return;
        }
        const onLadder = g.x > GAP_L - 4 && g.x < GAP_R + 4;
        if (g.s === 'walk' && onLadder && !down) { g.s = 'fall'; g.vy = -60; return; }
        if (g.s === 'wait' && down && S.outcome !== 'doom') g.s = 'walk';
        if (g.s === 'walk') {
          if (!down && !onLadder) { g.s = 'wait'; return; }
          const ahead = i > 0 ? S.guys[i - 1] : null;
          const limit = ahead && ahead.s !== 'gone' && ahead.s !== 'fall' ? ahead.x - 30 : GOAL[i];
          g.x = Math.min(g.x + SPEED * dt, limit, GOAL[i]);
          if (g.x >= GOAL[i]) g.s = 'across';
        }
        g.y = LEDGE;
      });

      if (!S.outcome && S.guys.some((g) => g.s === 'fall')) {
        settle('doom');
        thud();
        toast('The crevasse claims another…', 'You let go too early. The climbers will try again.');
        S.resetAt = now + 3400;
      }
      if (!S.outcome && S.guys.every((g) => g.s === 'across')) {
        settle('safe');
        unlock('crevasse', 'Bridge keeper 🪜', 'All three climbers made it across the crevasse.');
        S.resetAt = now + 7000;
      }
      if (S.outcome && now > S.resetAt && !S.holding) {
        S.guys = fresh(); settle('');
      }

      setFrame((f) => (f + 1) % 1e6);
      raf = visible ? requestAnimationFrame(tick) : 0;
    }

    const release = () => { sim.current.holding = false; };
    window.addEventListener('blur', release);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('blur', release); };
  }, []);

  const S = sim.current;
  const angle = UP * (1 - S.lift / LIFT);
  const rad = (angle * Math.PI) / 180;
  const tip = { x: HINGE.x - LADDER * Math.cos(rad), y: HINGE.y - LADDER * Math.sin(rad) };
  const liftU = S.lift * S.scale;
  const cardTop = VH - liftU;
  const sag = 4 + liftU * 0.9;
  const waiting = S.guys[0].s === 'wait' && !S.outcome;

  const hold = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    S.holding = true;
  };
  const drop = () => { S.holding = false; };

  return (
    <div className={`rig ${outcome}`} ref={wrap}>
      <svg className="rig-scene" viewBox={`0 0 ${VW} ${VH}`} aria-hidden>
        <defs>
          <linearGradient id="rigRock" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5D7DA6" /><stop offset="1" stopColor="#18294A" />
          </linearGradient>
          <linearGradient id="rigGap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0B1730" stopOpacity="0" /><stop offset="1" stopColor="#050913" />
          </linearGradient>
        </defs>
        <rect x={GAP_L} y={LEDGE} width={GAP_R - GAP_L} height={VH - LEDGE} fill="url(#rigGap)" />
        {/* falling climbers drop behind the rocks */}
        {S.guys.map((g, i) => (g.s === 'fall' || g.s === 'gone') && <Climber key={i} g={g} look={LOOK[i]} walking={false} />)}
        {/* rocks */}
        <path d={`M0 ${VH} L0 96 L14 84 L30 ${LEDGE} L${GAP_L} ${LEDGE} L${GAP_L + 6} 104 L${GAP_L - 4} 114 L${GAP_L + 4} ${VH} Z`} fill="url(#rigRock)" />
        <path d={`M8 88 L30 ${LEDGE - 6} L${GAP_L - 2} ${LEDGE - 5} L${GAP_L + 2} ${LEDGE + 4} L${GAP_L - 30} ${LEDGE + 2} L90 ${LEDGE + 7} L52 ${LEDGE + 3} L24 ${LEDGE + 9} Z`} fill="#F5FAFF" opacity="0.92" />
        <path d={`M${VW} ${VH} L${VW} 92 L${VW - 18} 82 L${VW - 40} ${LEDGE} L${GAP_R} ${LEDGE} L${GAP_R - 7} 110 L${GAP_R + 3} 116 L${GAP_R - 4} ${VH} Z`} fill="url(#rigRock)" />
        <path d={`M${GAP_R - 2} ${LEDGE + 4} L${GAP_R + 2} ${LEDGE - 5} L${VW - 40} ${LEDGE - 6} L${VW - 12} 86 L${VW - 46} ${LEDGE + 8} L${GAP_R + 60} ${LEDGE + 3} L${GAP_R + 26} ${LEDGE + 8} Z`} fill="#F5FAFF" opacity="0.92" />
        {/* pulley post */}
        <path d={`M${PULLEY.x} ${PULLEY.y} L${PULLEY.x} ${LEDGE}`} stroke="#8a6a4a" strokeWidth="4" strokeLinecap="round" />
        {/* ropes: ladder tip -> pulley -> card; left tether to the card */}
        <path d={`M${tip.x} ${tip.y} L${PULLEY.x} ${PULLEY.y} L${VW - 24} ${cardTop}`} stroke="#d9c7a3" strokeWidth="1.6" fill="none" />
        <path d={`M40 ${LEDGE + 10} Q 44 ${(LEDGE + 10 + cardTop) / 2 + sag} 40 ${cardTop}`} stroke="#d9c7a3" strokeWidth="1.6" fill="none" />
        <circle cx={PULLEY.x} cy={PULLEY.y} r="6" fill="#2a3a55" stroke="#c9d4e2" strokeWidth="1.5" />
        {/* ladder */}
        <g transform={`translate(${HINGE.x} ${HINGE.y}) rotate(${angle})`}>
          <path d={`M0 -4 L${-LADDER} -4 M0 3 L${-LADDER} 3`} stroke="#b07a46" strokeWidth="3" strokeLinecap="round" />
          {Array.from({ length: 15 }, (_, k) => <path key={k} d={`M${-8 - k * 15.5} -4 L${-8 - k * 15.5} 3`} stroke="#d89a5c" strokeWidth="2" />)}
        </g>
        <circle cx={HINGE.x} cy={HINGE.y} r="3.5" fill="#c9d4e2" />
        {/* climbers on solid ground or the ladder */}
        {S.guys.map((g, i) => g.s !== 'fall' && g.s !== 'gone' && <Climber key={i} g={g} look={LOOK[i]} walking={g.s === 'walk'} />)}
        {waiting && (
          <g className="rig-help" transform={`translate(${S.guys[0].x + 6} ${LEDGE - 44})`}>
            <rect x="-4" y="-13" width="44" height="18" rx="9" fill="#F5FAFF" />
            <text x="18" y="0" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1730">help?</text>
          </g>
        )}
      </svg>
      <div className="rig-card" data-cursor={S.holding ? 'Hold…' : 'Lift'} role="button" tabIndex={0}
        aria-describedby="rig-note"
        style={{ transform: `translateY(${-S.lift}px)` }}
        onPointerDown={hold} onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); S.holding = true; } }}
        onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') S.holding = false; }}
        onContextMenu={(e) => e.preventDefault()}>
        {children}
      </div>
      <p className="rig-note mono" id="rig-note">
        {outcome === 'doom' ? '☠ The crevasse is hungry. Try again…'
          : outcome === 'safe' ? '✓ Everyone made it across. Well held.'
          : '⚠ Hold this card until every climber has crossed. Let go early and something ominous happens…'}
      </p>
    </div>
  );
}
