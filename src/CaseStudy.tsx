import Lenis from 'lenis';
import { useEffect, useMemo } from 'react';
import { CASES, type Case } from './cases';
import Cursor from './components/Cursor';
import Snow from './components/Snow';
import Toasts from './components/Toasts';
import { Reveal } from './components/Reveal';
import { PROFILE } from './data';
import { hash, ridgePath } from './lib/ridge';

const Arrow = () => (
  <svg className="arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

function Head({ n, title }: { n: number; title: string }) {
  return (
    <Reveal className="cs-head">
      <span className="mono">{String(n).padStart(2, '0')}</span>
      <h2>{title}</h2>
    </Reveal>
  );
}

function FlowDiagram({ flow }: { flow: Case['flow'] }) {
  return (
    <div className="cs-flow" role="img" aria-label="System architecture, top to bottom">
      {flow.map((row, i) => (
        <Reveal key={row.label} delay={i * 0.06} className="cs-flow-row">
          <span className="cs-flow-label mono">{row.label}</span>
          <div className="cs-flow-nodes">{row.nodes.map((n) => <span key={n}>{n}</span>)}</div>
          {i < flow.length - 1 && <span className="cs-flow-arrow" aria-hidden>↓</span>}
        </Reveal>
      ))}
    </div>
  );
}

export default function CaseStudy({ c }: { c: Case }) {
  const ridge = useMemo(() => ridgePath(hash(c.name), 1600, 220, 220, 170, 5), [c.name]);
  const others = CASES.filter((o) => o.slug !== c.slug);

  useEffect(() => {
    document.title = `${c.name} · Case study · ${PROFILE.name}`;
    window.scrollTo(0, 0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1.1 });
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, [c]);

  let n = 0;
  return (
    <>
      <div className="cs-sky" aria-hidden />
      <Snow />
      <Cursor />
      <Toasts />
      <header className="cs-nav container">
        <a href="/mountain" className="nav-logo" data-cursor="home">
          <svg viewBox="0 0 40 40" aria-hidden>
            <path d="M3 34 L16 12 L22 22 L27 15 L37 34 Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M16 12 L19.2 17.4 L16.6 16.6 L14 18.2 Z" fill="currentColor" />
          </svg>
          RP
        </a>
        <a href="/mountain#projects" className="cs-back">← All projects</a>
      </header>

      <main className="cs">
        <section className="cs-hero container">
          <Reveal><span className="cs-kicker mono">Case study · {c.kicker}</span></Reveal>
          <Reveal delay={0.05}><h1>{c.name}</h1></Reveal>
          <Reveal delay={0.1}><p className="cs-tagline">{c.tagline}</p></Reveal>
          <Reveal delay={0.15} className="cs-meta">
            {c.meta.map((m) => <div key={m.k}><span className="mono">{m.k}</span><strong>{m.v}</strong></div>)}
          </Reveal>
          <Reveal delay={0.2} className="cs-links">
            {c.links.map((l, i) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={`btn ${i === 0 ? 'btn-solid' : 'btn-ghost'}`} data-cursor="open">
                {l.label} <Arrow />
              </a>
            ))}
          </Reveal>
        </section>

        <div className="cs-ridge" aria-hidden>
          <svg viewBox="0 0 1600 220" preserveAspectRatio="none"><path d={ridge} fill="url(#csr)" /><defs><linearGradient id="csr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b78a73" /><stop offset="1" stopColor="#171213" /></linearGradient></defs></svg>
        </div>

        <section className="cs-stats container">
          {c.stats.map((s, i) => (
            <Reveal key={s.k} delay={i * 0.06} className="cs-stat"><strong>{s.v}</strong><span>{s.k}</span></Reveal>
          ))}
        </section>

        <section className="cs-sec container">
          <Head n={++n} title="The problem" />
          <div className="cs-prose">{c.problem.map((p, i) => <Reveal key={i}><p>{p}</p></Reveal>)}</div>
        </section>

        <section className="cs-sec container">
          <Head n={++n} title="The approach" />
          <div className="cs-prose"><Reveal><p>{c.approach}</p></Reveal></div>
          <FlowDiagram flow={c.flow} />
        </section>

        <section className="cs-sec container">
          <Head n={++n} title={c.meta.some((m) => m.k === 'Team') ? 'What we built' : 'What I built'} />
          <div className="cs-cards">
            {c.built.map((b, i) => (
              <Reveal key={b.title} delay={(i % 3) * 0.06} className="cs-card"><h3>{b.title}</h3><p>{b.text}</p></Reveal>
            ))}
          </div>
        </section>

        {c.shots && (
          <section className="cs-sec container">
            <Head n={++n} title="Screens" />
            <div className="cs-shots">
              {c.shots.map((s) => (
                <Reveal key={s.src} className="cs-shot">
                  <figure>
                    <div className="cs-shot-bar" aria-hidden><i /><i /><i /></div>
                    <img src={s.src} alt={s.caption} loading="lazy" width="1360" height="900" />
                    <figcaption>{s.caption}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <section className="cs-sec container">
          <Head n={++n} title="The hard parts" />
          <div className="cs-hard">
            {c.hard.map((h, i) => (
              <Reveal key={h.title} delay={i * 0.05} className="cs-hard-item">
                <span className="mono">{String.fromCharCode(65 + i)}</span>
                <div><h3>{h.title}</h3><p>{h.text}</p></div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="cs-sec container">
          <Head n={++n} title="Results" />
          <Reveal className="cs-results">
            <h3>{c.results.title}</h3>
            {c.results.rows && (
              <div className="cs-table-wrap">
                <table>
                  <thead><tr>{c.results.rows[0].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {c.results.rows.slice(1).map((r, i) => (
                      <tr key={i} className={i === 0 ? 'ours' : ''}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {c.results.text && <p>{c.results.text}</p>}
          </Reveal>
        </section>

        <section className="cs-sec container">
          <Head n={++n} title="Being honest about it" />
          <div className="cs-list">{c.honest.map((h, i) => <Reveal key={i} className="cs-li">{h}</Reveal>)}</div>
        </section>

        <section className="cs-sec container">
          <Head n={++n} title="Next climb" />
          <div className="cs-next">{c.next.map((x) => <Reveal key={x}><span>▲ {x}</span></Reveal>)}</div>
        </section>

        <footer className="cs-foot container">
          {others.map((o) => (
            <a key={o.slug} href={`/projects/${o.slug}`} className="cs-other" data-cursor="read">
              <span className="mono">Next case study</span>
              <strong>{o.name} <Arrow /></strong>
              <em>{o.tagline}</em>
            </a>
          ))}
          <div className="cs-foot-row">
            <a href="/mountain#projects">← Back to all projects</a>
            <a href="/mountain#contact">Get in touch</a>
          </div>
        </footer>
      </main>
    </>
  );
}
