import { toast } from '../lib/eggs';

/* Tiny climbers walking up both slopes of the summit peak, plus one at the top waving.
   Coordinates follow the summit SVG (1600×300 viewBox, stretched to full width, 300px tall). */
type C = { x0: number; y0: number; x1: number; y1: number; dur: number; delay: number; flip?: boolean; helmet: string; jacket: string };

// left slope: (560,210) -> (800,40); right slope: (1040,200) -> (800,40)
const L = (t: number) => ({ x: 560 + 240 * t, y: 210 - 170 * t });
const R = (t: number) => ({ x: 1040 - 240 * t, y: 200 - 160 * t });

const make = (f: typeof L, delay: number, dur: number, helmet: string, jacket: string, flip = false): C => {
  const a = f(0.06), b = f(0.9);
  return { x0: a.x, y0: a.y, x1: b.x, y1: b.y, dur, delay, flip, helmet, jacket };
};

const CLIMBERS: C[] = [
  make(L, 0, 22, '#f4a86e', '#2b4c78'),
  make(L, -2.2, 22, '#ffd166', '#a23e48'),
  make(L, -4.4, 22, '#7cf5c8', '#3d5a80'),
  make(L, -13, 22, '#ff8fab', '#2a9d8f'),
  make(R, -6, 26, '#ffd166', '#264653', true),
  make(R, -19, 26, '#f4a86e', '#6d597a', true),
];

const pct = (x: number) => `${(x / 1600) * 100}%`;

function Figure({ helmet, jacket, wave }: { helmet: string; jacket: string; wave?: boolean }) {
  return (
    <svg viewBox="0 0 20 30" width="20" height="30" aria-hidden>
      <g className="legs">
        <path className="leg l1" d="M9 19 L7 28" stroke="#1b2333" strokeWidth="2.4" strokeLinecap="round" />
        <path className="leg l2" d="M11 19 L13 28" stroke="#1b2333" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <rect x="4" y="10" width="5" height="8" rx="1.5" fill="#55606e" />
      <rect x="7" y="10" width="7" height="10" rx="2" fill={jacket} />
      <circle cx="11" cy="7" r="3.2" fill="#d8a07a" />
      <path d="M7.6 6.6 a3.4 3.4 0 0 1 6.8 0 z" fill={helmet} />
      {wave
        ? <path className="arm-wave" d="M13 12 L17 5" stroke={jacket} strokeWidth="2.2" strokeLinecap="round" />
        : <><path d="M13 12 L17 15" stroke={jacket} strokeWidth="2.2" strokeLinecap="round" /><path d="M17 15 L18 8 L20 9" stroke="#c9d4e2" strokeWidth="1.2" fill="none" /></>}
    </svg>
  );
}

export default function Climbers() {
  return (
    <div className="climbers" aria-hidden>
      {CLIMBERS.map((c, i) => (
        <div key={i} className="climber" onClick={() => toast(['“Almost there!”', '“Who packed the snacks?”', '“Don’t look down.”', '“Base camp was warmer…”', '“One more step!”', '“Nice view, right?”'][i])}
          style={{ '--x0': pct(c.x0), '--y0': `${c.y0}px`, '--x1': pct(c.x1), '--y1': `${c.y1}px`, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` } as React.CSSProperties}>
          <div className="climber-body" style={{ transform: `translate(-50%, -100%) scaleX(${c.flip ? -1 : 1}) rotate(-8deg)` }}>
            <Figure helmet={c.helmet} jacket={c.jacket} />
          </div>
        </div>
      ))}
      <div className="climber summit-waver" style={{ left: pct(818), top: '42px' }}
        onClick={() => toast('“You made it! 👋”', 'Thanks for climbing all the way up.')}>
        <div className="climber-body" style={{ transform: 'translate(-50%, -100%)' }}>
          <Figure helmet="#f4a86e" jacket="#1f3a5f" wave />
        </div>
      </div>
    </div>
  );
}
