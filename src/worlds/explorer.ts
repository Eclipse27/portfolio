import './explorer.css';
import { foundSecrets, unlock, SECRETS } from '../lib/eggs';
import { PROFILE, SKILLS, PROJECTS } from '../data';
import { PROJECT_BRIEFS as projects, INTERVIEW as qa } from '../cases';
import { startOrbit } from './orbit';

const mountain = document.documentElement.dataset.world === 'mountain';
const root = document.documentElement;
const read = (key: string) => {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
};
const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Browsing without storage. */
  }
};
const list = (key: string): string[] => {
  try {
    const l = JSON.parse(read(key));
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
};
const earned = () => list('rp27-awards');
const byteFinds = () => list('rp27-secrets');
const stars = () => foundSecrets();
const total = () => earned().length + byteFinds().length + stars().length + Number(connected());
const connected = () => read('rp-drive') === 'mounted';
const openSpace = () => connected() && stars().length >= 2 && earned().length + byteFinds().length >= 1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => reduced.matches || root.classList.contains('quiet') || root.classList.contains('rp-lite');
const points = (key: string) => Math.max(0, Math.floor(Number(read(key)) || 0));
const packet = () => points('packet-best'),
  ski = () => points('rp-ski-best');
function visitor() {
  try {
    return (sessionStorage.getItem('rp-guest') || '').replace(/[^\p{L}\p{M}\p{N} ._’-]/gu, '').slice(0, 24);
  } catch {
    return '';
  }
}
const flag = () =>
  read('rp-flag')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 3);
const btn = (id: string, label: string, cl = '') => `<button class="${cl}" data-rp="${id}">${label}</button>`;
const icon = `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" aria-hidden="true" shape-rendering="crispEdges">
<path fill="currentColor" d="M23 4h2v8h-2zM21 2h6v5h-6zM9 10h30v3h3v5h3v10h-4v5h-5v9h-3v3h-6v-4h-6v4h-6v-3h-3v-9H7v-5H3V18h3v-5h3z"/>
<path fill="#171515" d="M11 15h26v2h2v10h-2v2H11v-2H9V17h2zM16 35h16v4H16z"/>
<path class="rp-eyes" fill="var(--hot)" d="M15 18h4v7h-4zM29 18h4v7h-4z"/>
${mountain ? '<path fill="#70ddff" d="M10 16h28v3H10zM21 19h6v6h-6z"/><path fill="#fd7947" d="M8 30h32v5H8zM34 35h5v10h-5z"/><path fill="white" d="M34 39h5v2h-5z"/>' : '<path fill="#ffa33c" d="M25 36h6v2h-6z"/>'}</svg>`;
const buddy = document.createElement('button');
buddy.id = 'rp-buddy';
buddy.setAttribute('aria-label', 'Explore with Byte');
buddy.setAttribute('aria-haspopup', 'dialog');
buddy.dataset.rp = 'kit';
buddy.dataset.cursor = 'explore';
buddy.innerHTML = icon + '<span>Explore with Byte</span>';
const panel = document.createElement('dialog');
panel.id = 'rp-panel';
panel.setAttribute('aria-labelledby', 'rp-title');
panel.setAttribute('data-lenis-prevent', '');
let stop = () => {};
let active = window.frameElement?.id !== 'world-frame';
let view = '',
  project = 0,
  step = 0,
  question = 0,
  component = 0;
const tab = (n: number, label: string, current: number, action: string) =>
  `<button data-rp="${action}-${n}" aria-pressed="${n === current}">${label}</button>`;
const tabs = () =>
  '<div class="rp-row rp-tabs">' +
  projects.map((p, i) => tab(i, p.name, project, 'project')).join('') +
  '</div>';
const links = () =>
  `<div class="rp-row"><a class="rp-primary" href="/resume.pdf" target="_blank" rel="noopener">Résumé ↗</a><a href="mailto:${PROFILE.email}">Email Rajat</a><a href="${PROFILE.github}" target="_blank" rel="noopener">GitHub ↗</a><a href="${PROFILE.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a></div>`;
function brief() {
  const p = projects[project];
  return `<div class="rp-intro"><div><small>Chennai, India &nbsp; / &nbsp; Class of 2027</small><h2 id="rp-title">Rajat Pandey</h2><p>Final-year B.Tech CSE student at SRM, specialising in cloud computing. Available for internships and full-time software, backend and cloud roles across India.</p></div><img src="/avatar.webp" alt="" width="112" height="112"></div>
 ${links()}<h3>Selected work</h3>${tabs()}<div class="rp-result"><div><strong>${p.stat}</strong><small>${p.label}</small></div><p>${p.copy}</p></div>
 <p class="rp-stack">${PROJECTS[p.id].stack.join(' &nbsp; / &nbsp; ')}</p>
 <div class="rp-row">${btn('map', 'Explore architecture →', 'rp-primary')}${btn('interview', 'Interview Q&A')}<a href="${PROJECTS[p.id].repo}" target="_blank" rel="noopener">Source ↗</a></div>
 <details><summary>Technical skills</summary>${SKILLS.map((s) => `<p><b>${s.group}</b> &nbsp; ${s.items.join(' · ')}</p>`).join('')}</details>`;
}
function diagram() {
  const p = projects[project],
    node = p.map[step];
  return `<small>Engineering / System map</small><h2 id="rp-title">Architecture</h2>${tabs()}
 <div class="rp-map">${p.map.map((s, i) => tab(i, `<small>0${i + 1}</small>${s.label}`, step, 'node')).join('')}</div>
 <div class="rp-note"><small>${node.label}</small><h3>${node.nodes.join(' · ')}</h3><p>${p.info[step]}</p></div>
 <div class="rp-row">${btn('node-' + ((step + 1) % p.map.length), step === p.map.length - 1 ? 'Start over ↺' : 'Next layer →', 'rp-primary')}${btn('brief', 'Hiring overview')}<a href="${PROJECTS[p.id].repo}" target="_blank" rel="noopener">Source ↗</a></div>`;
}
function interview() {
  const q = qa[question];
  return `<small>Interview / ${question + 1} of ${qa.length}</small><h2 id="rp-title">Ask Rajat</h2><p>Choose a question to read a prepared answer from my project notes.</p>
 <div class="rp-qa">${qa.map(([label], i) => tab(i, label, question, 'ask')).join('')}</div>
 <div class="rp-note"><small>${projects[q[2]].name} / Rajat</small><p>${q[1]}</p></div><div class="rp-row">${btn('show-' + q[2], 'Trace the architecture →', 'rp-primary')}${btn('brief', 'Hiring overview')}</div>`;
}
const names = ['CPU', 'RAM', 'Network', 'GPU', 'Storage', 'Bus'];
function traces() {
  const buses = Array.from({ length: 7 }, (_, i) => {
    const x = i * 6;
    return `<path d="M0 ${44 + x}H91l75 75h42l48 48H421l41 41H640M${100 + x} 0V82l-21 21v197M${361 + x} 0V100l-50 50v151M${550 + x} 0V103l-40 40v159"/><circle cx="${275 + x}" cy="18" r="1.8"/>`;
  }).join('');
  return `<svg aria-hidden="true" viewBox="0 0 640 300" preserveAspectRatio="none" fill="none" stroke="#cc8738" opacity=".68">${buses}<path d="M17 0v215l42 42h110l40-40h170l72-72h190M0 136h152l50-50h290l43 43h106"/>${[
    [15, 15],
    [625, 15],
    [15, 285],
    [625, 285],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" stroke-width="3"/>`)
    .join('')}</svg>`;
}
function board() {
  return `<small>RP–27 / Hardware</small><h2 id="rp-title">Under the hood</h2><p>Hover over a chip or select it to see the skills it represents.</p>
 <div class="rp-board">${traces()}${SKILLS.map((_, i) => tab(i, `<span>${names[i]}</span><small>0${i + 1}</small>`, component, 'part')).join('')}</div>
 <div class="rp-note" aria-live="polite"><small id="rp-group">${SKILLS[component].group}</small><p id="rp-skills">${SKILLS[component].items.join(' · ')}</p></div>`;
}
function kit() {
  const b = byteFinds(),
    a = earned(),
    m = stars();
  return `<div class="rp-intro"><div><small>${visitor() || 'Visitor'} / This browser</small><h2 id="rp-title">Explore with Byte</h2></div>${icon}</div>
 <div class="rp-row">${btn('brief', 'I’m hiring', 'rp-primary')}${btn('board', 'Motherboard')}${btn('map', 'Architecture')}${btn('interview', 'Interview')}</div>
 <div class="rp-stats"><div><b>${packet()}</b>Packet Drop</div><div><b>${ski()}</b>Ski Run</div><div><b>${total()}</b>Discoveries</div></div>
 <div class="rp-note"><small>${connected() ? 'USB connected' : 'Cross-world quest'}</small><h3>${openSpace() ? 'The Void is open' : 'A signal from the ice'}</h3>
 <p>${!m.includes('drive') ? 'Find a frozen USB drive near the skills on the mountain.' : !connected() ? (mountain ? 'Bring the drive to Byte. Open this log to plug it in.' : 'Byte found the frozen drive in your pocket.') : openSpace() ? 'The drive holds four transmissions. Choose one to read my story.' : 'Find two Mountain secrets and one Byte badge or secret. Opening the Byte terminal earns a badge.'}</p>
 <div class="rp-row">${!mountain && m.includes('drive') && !connected() ? btn('plug', 'Plug in USB', 'rp-primary') : openSpace() ? btn('void', 'Enter The Void ↗', 'rp-primary') : mountain && !m.includes('drive') ? btn('find', 'Go to Skills') : btn('cross', mountain ? 'Switch to Byte' : 'Switch to Mountain')}${mountain ? btn('wish', 'Catch a star') + btn('flag', 'Summit flag') : btn('terminal', 'Open terminal')}</div></div>
 <details><summary>All discoveries · Byte ${a.length + b.length}/9 &nbsp; Mountain ${m.length}/${SECRETS.length}</summary>
 <h3>Byte Machine</h3><p>Press F2 on Byte’s homepage or type bios in its terminal.</p>${['hello', 'disk', 'root', 'bug', 'talent', 'complete', 'desktop', 'bin', 'brew'].map((id, i) => `<p>${[...b, ...a].includes(id) ? '✓' : '○'} ${['Open the terminal', 'Explore all eight projects', 'Find a hidden command', 'Catch ten packets', 'Open the résumé', 'Collect all five badges and three secrets', 'Boot RajatOS', 'Read a rejected idea', 'Order coffee'][i]}</p>`).join('')}
 <h3>Mountain</h3>${SECRETS.map((s) => `<p>${m.includes(s.id) ? '✓' : '○'} ${s.hint}</p>`).join('')}</details>
 <div class="rp-row">${btn('card', 'Download visitor card ↓')}${btn('lite', 'Performance mode · ' + (read('rp-lite') === '1' ? 'on' : 'off'))}</div>`;
}
function passport() {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 660;
  const g = c.getContext('2d')!;
  const hot = mountain ? '#a3deff' : '#ffb168';
  g.fillStyle = mountain ? '#081a33' : '#1e110b';
  g.fillRect(0, 0, 1200, 660);
  g.fillStyle = hot;
  g.strokeStyle = hot;
  g.lineWidth = 2;
  g.strokeRect(18, 18, 1164, 624);
  for (let i = 0; i < 230; i++) g.fillRect(((i * 203) % 1060) + 70, 70 + ((i * 73) % 360), 2, 2);
  for (let i = 0; i < 18; i++) {
    g.beginPath();
    for (let x = 32; x <= 1168; x += 4) {
      const h = (1 - Math.abs(x - 840) / 290) * 160;
      g.lineTo(x, 360 + i * 6 - Math.max(0, h) - Math.sin(x / 55 + i * 0.1) * 24 - Math.cos(x / 19) * 8);
    }
    g.globalAlpha = 0.26 + i * 0.034;
    g.stroke();
  }
  g.globalAlpha = 1;
  g.font = '26px monospace';
  g.fillText('RP–27   /   TWO WORLDS', 70, 90);
  g.fillText(new Date().toISOString().slice(0, 10), 950, 90);
  g.font = 'bold 74px sans-serif';
  g.fillStyle = '#fff';
  g.fillText(flag() || visitor() || 'Explorer', 67, 208, 790);
  g.fillStyle = hot;
  g.font = '26px monospace';
  g.fillText(openSpace() ? 'VOID ACCESS  /  GRANTED' : 'VISITOR PASS', 70, 263);
  ['PACKET DROP', 'SKI RUN', 'DISCOVERIES'].forEach((name, i) => {
    g.font = '24px monospace';
    g.fillText(name, 70 + i * 380, 530);
    g.font = 'bold 52px monospace';
    g.fillText(String([packet(), ski(), total()][i]), 70 + i * 380, 597);
  });
  const link = document.createElement('a');
  link.href = c.toDataURL();
  link.download = 'Rajat-Pandey-Visitor-Card.png';
  link.click();
}
function other() {
  if (view === 'bios')
    return `<small>RP–27 firmware / Read only</small><h2 id="rp-title">Byte BIOS</h2><pre>CPU      CAFFEINE / 27 MHz\nMEMORY   8 PROJECTS\nUSB      ${connected() ? 'ONLINE' : 'EMPTY'}\nBOOT     BYTE + MOUNTAIN\nSTATUS   IT WORKS ON MY MACHINE</pre><div class="rp-row">${btn('board', 'Inspect motherboard')}${btn('kit', 'Visitor log')}</div>`;
  if (view === 'wish')
    return `<small>Mountain / Meteor shower</small><h2 id="rp-title">Make a wish</h2><p>Keep it to yourself. Send a star over the ridge when you’re ready.</p><div class="rp-row">${btn('send', 'Send my star ↗', 'rp-primary')}</div>`;
  if (view === 'flag')
    return `<small>Mountain / Summit</small><h2 id="rp-title">Plant your flag</h2><p>Your initials stay in this browser and appear on your visitor card.</p><form id="rp-sign"><input aria-label="Initials" required maxlength="3" pattern="[A-Za-z0-9]{1,3}" value="${flag()}" placeholder="ABC"><button class="rp-primary">Plant flag</button></form>`;
  return kit();
}
function render(target: string, keep = false) {
  stop();
  stop = () => {};
  view = target;
  if (view === 'void' && !openSpace()) view = 'kit';
  const id = keep ? (document.activeElement as HTMLElement)?.dataset.rp : '';
  const last = panel.scrollTop;
  panel.dataset.page = view;
  panel.innerHTML = `<div class="rp-head">${btn(view === 'kit' ? 'brief' : 'kit', view === 'kit' ? 'Rajat Pandey' : '← Explorer')}<button data-rp="close" aria-label="Close panel">×</button></div><div class="rp-body"></div>`;
  const body = panel.querySelector<HTMLElement>('.rp-body')!;
  if (view === 'void') stop = startOrbit(body, calm());
  else
    body.innerHTML =
      view === 'brief'
        ? brief()
        : view === 'map'
          ? diagram()
          : view === 'board'
            ? board()
            : view === 'interview'
              ? interview()
              : other();
  if (!panel.open) panel.showModal();
  panel.scrollTop = keep ? last : 0;
  (id
    ? Array.from(panel.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.dataset.rp === id)
    : null
  )?.focus({ preventScroll: true });
  if (!keep) panel.querySelector<HTMLButtonElement>('[data-rp=close]')?.focus({ preventScroll: true });
}
function choose(i: number) {
  component = i;
  panel
    .querySelectorAll('[data-rp^=part-]')
    .forEach((el, n) => el.setAttribute('aria-pressed', String(n === i)));
  panel.querySelector('#rp-group')!.textContent = SKILLS[i].group;
  panel.querySelector('#rp-skills')!.textContent = SKILLS[i].items.join(' · ');
}
function refresh() {
  root.classList.toggle('rp-lite', read('rp-lite') === '1');
  buddy.classList.toggle('rp-ready', openSpace() || (!mountain && stars().includes('drive') && !connected()));
  const label = document.querySelector('#rp-initials');
  if (label) label.textContent = flag();
  const drive = document.querySelector('#rp-usb');
  if (drive) drive.setAttribute('aria-pressed', String(stars().includes('drive')));
}
function run(action: string) {
  const [key, arg] = action.split('-');
  const i = Number(arg);
  switch (key) {
    case 'close':
      panel.close();
      return;
    case 'part':
      choose(i);
      return;
    case 'project':
      project = i;
      step = 0;
      render(view, true);
      return;
    case 'node':
      step = i;
      render('map', true);
      return;
    case 'answer':
      question = i;
      render('interview');
      return;
    case 'ask':
      question = i;
      render('interview', true);
      return;
    case 'show':
      project = i;
      step = 0;
      render('map');
      return;
    case 'cross':
      panel.close();
      window.dispatchEvent(new Event('world:switch'));
      return;
    case 'terminal':
      panel.close();
      document.querySelector<HTMLElement>('#terminalKey')?.click();
      return;
    case 'card':
      passport();
      return;
    case 'plug':
      if (!mountain && stars().includes('drive')) save('rp-drive', 'mounted');
      refresh();
      render('kit');
      return;
    case 'find':
      panel.close();
      document.getElementById('skills')?.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth' });
      return;
    case 'drive':
      unlock('drive', 'Frozen USB', 'Plug it into Byte using the little robot.');
      refresh();
      render('kit');
      return;
    case 'send':
      panel.close();
      unlock('wish', 'Wish sent', 'Look above the ridge.');
      window.dispatchEvent(new Event('rp:meteor'));
      return;
    case 'lite':
      save('rp-lite', read('rp-lite') === '1' ? '0' : '1');
      refresh();
      render('kit', true);
      return;
    default:
      render(key);
  }
}
function boot() {
  if (window.frameElement?.id === 'world-frame' || calm() || sessionStorage.getItem('rp-boot')) return;
  sessionStorage.setItem('rp-boot', '1');
  const tag = document.createElement('div');
  tag.id = 'rp-boot';
  tag.innerHTML =
    icon +
    `<span>${mountain ? 'Base camp' : 'RP–27'} &nbsp; / &nbsp; ${mountain ? 'Ascending' : 'Booting'}<i></i></span>`;
  document.body.append(tag);
  setTimeout(() => tag.remove(), 1050);
}
export function initialize() {
  if (location.pathname.startsWith('/projects/')) return;
  Object.assign(window, { visitorStats: () => ({ packet: packet(), ski: ski(), total: total() }) });
  document.body.append(buddy, panel);
  refresh();
  try {
    boot();
  } catch {
    /* optional */
  }
  panel.onclose = () => {
    stop();
    view = '';
    refresh();
  };
  panel.addEventListener('pointerover', (e) => {
    const item = (e.target as Element).closest<HTMLElement>('[data-rp^=part-]');
    if (item) choose(Number(item.dataset.rp!.split('-')[1]));
  });
  panel.onsubmit = (e) => {
    e.preventDefault();
    const input = panel.querySelector('input')!;
    save('rp-flag', input.value.toUpperCase());
    panel.close();
    refresh();
    unlock('flag', 'Flag planted', flag() + ' reached the summit.');
    document.querySelector('.summit-peak')?.scrollIntoView({ block: 'center' });
  };
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-rp]');
    if (el) {
      if (el.closest('#awardsPanel')) el.closest('dialog')?.close();
      run(el.dataset.rp!);
    }
    if (e.target === panel) {
      const r = panel.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        panel.close();
    }
  });
  window.addEventListener('rp:open', (e) => run((e as CustomEvent<string>).detail));
  function arrival() {
    active = true;
    refresh();
    if (!mountain && stars().includes('drive') && !connected()) {
      const bubble = buddy.querySelector('span')!;
      bubble.textContent = 'USB found. Plug it in →';
      buddy.classList.add('rp-talk');
      setTimeout(() => {
        buddy.classList.remove('rp-talk');
        bubble.textContent = 'Explore with Byte';
      }, 6500);
    }
  }
  if (active) arrival();
  window.addEventListener('world:enter', arrival);
  window.addEventListener('world:leave', () => {
    active = false;
  });
  window.addEventListener('storage', refresh);
  window.addEventListener('egg:found', refresh);
  window.addEventListener('rp:refresh', refresh);
  window.addEventListener(
    'keydown',
    (e) => {
      if (panel.open) {
        if (e.key === 'Escape') {
          e.preventDefault();
          panel.close();
        }
        e.stopImmediatePropagation();
        return;
      }
      if (
        !mountain &&
        e.key === 'F2' &&
        !document.querySelector('dialog[open]') &&
        !(e.target as HTMLElement).closest?.('input,textarea')
      ) {
        e.preventDefault();
        render('bios');
      }
    },
    true,
  );
  let line = 0;
  const jokes = [
    'I put the cloud in a box.',
    'No bugs. Just side quests.',
    'My cache needs coffee.',
    'Ctrl + Z is my safety net.',
  ];
  if (!mountain)
    setInterval(() => {
      if (!active || calm() || document.hidden || document.querySelector('dialog[open]')) return;
      const bubble = buddy.querySelector('span')!;
      bubble.textContent = jokes[line++ % jokes.length];
      buddy.classList.add('rp-talk');
      setTimeout(() => {
        buddy.classList.remove('rp-talk');
        bubble.textContent = 'Explore with Byte';
      }, 3100);
    }, 37000);
}
