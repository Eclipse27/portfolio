import './worlds.css';
import { initialize } from './explorer';
import { inject } from '@vercel/analytics';
import { binary, frost } from './film';
import { crossingSound } from './soundtrack';
import { unlock } from '../lib/eggs';

initialize();
const root = document.documentElement;
const home = root.dataset.world === 'mountain' ? 'mountain' : 'byte';
const other = home === 'mountain' ? 'byte' : 'mountain';
const embedded = window.frameElement?.id === 'world-frame';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const title = document.title;
const icon = document.querySelector<HTMLLinkElement>('link[rel=icon]');
const originalIcon = icon?.href;
const theme = document.querySelector('meta[name=theme-color]');
const color = theme?.getAttribute('content') ?? '';
let busy = false;
let skip: (() => void) | undefined;
let viewer: HTMLDialogElement | null = null;
let frame: HTMLIFrameElement | null = null;

if (import.meta.env.PROD && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) inject();
document.addEventListener('click', (e) => {
  if ((e.target as Element).closest('[data-switch]')) switchWorld();
});
addEventListener('world:switch', switchWorld);
addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Escape' && skip) {
      e.preventDefault();
      e.stopImmediatePropagation();
      skip();
      return;
    }
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !e.shiftKey || e.code !== 'KeyW') return;
    if (
      (e.target as Element)?.closest?.('input,textarea,[contenteditable]') ||
      document.querySelector('dialog[open]:not(#other-world),[aria-modal="true"],.modal,.term')
    )
      return;
    e.preventDefault();
    switchWorld();
  },
  true,
);

function switchWorld() {
  if (embedded) {
    window.parent.dispatchEvent(new Event('world:switch'));
    return;
  }
  if (busy || location.pathname.startsWith('/projects/')) return;
  const returning = !!viewer;
  const dest = returning ? home : other;
  const source = frame?.contentWindow ?? window;
  const doc = source.document;
  const ice = dest === 'mountain';
  const enabled = doc.querySelector('#sound,.sound-btn')?.getAttribute('aria-pressed') === 'true';
  const quiet =
    reduced.matches || root.classList.contains('rp-lite') || doc.documentElement.classList.contains('quiet');
  busy = true;
  try {
    localStorage.setItem('rp-world', dest);
  } catch {
    /* Direct URLs still work. */
  }
  if (quiet) {
    location.assign('/' + dest);
    return;
  }
  // The original document owns a single audio clock and canvas. Only the
  // alternate world needs an isolated viewport. A reverse trip reuses home.
  let loaded = returning,
    swapped = false,
    done = false,
    raf = 0;
  let sound: ReturnType<typeof crossingSound> | undefined;
  const cover = document.createElement('dialog');
  cover.id = 'crossing';
  cover.setAttribute('aria-label', ice ? 'Entering Mountain Mode' : 'Entering Byte Machine');
  cover.innerHTML = '<canvas aria-hidden="true"></canvas><button>Skip <kbd>Esc</kbd></button>';
  function clean() {
    cancelAnimationFrame(raf);
    sound?.end();
    cover.remove();
    busy = false;
    skip = undefined;
    delete doc.documentElement.dataset.departing;
    removeEventListener('pagehide', clean);
  }
  function swap() {
    if (swapped) return;
    swapped = true;
    history.pushState({ world: dest }, '', '/' + dest);
    if (icon && originalIcon) {
      icon.href = returning ? originalIcon : ice ? '/favicon.svg?v=rp4' : '/machine/icon.png';
      icon.type = ice ? 'image/svg+xml' : 'image/png';
    }
    if (returning) {
      viewer?.close();
      viewer?.remove();
      viewer = null;
      frame = null;
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.title = title;
      theme?.setAttribute('content', color);
    } else {
      viewer!.style.visibility = 'visible';
      document.title = frame!.contentDocument!.title;
      theme?.setAttribute('content', ice ? '#07101f' : '#0e0c0b');
    }
  }
  function finish() {
    if (done) return;
    done = true;
    if (!loaded) {
      clean();
      location.assign('/' + dest);
      return;
    }
    swap();
    clean();
    const active = frame?.contentWindow ?? window;
    active.document.querySelector<HTMLElement>('[data-switch]')?.focus({ preventScroll: true });
    active.focus();
    active.dispatchEvent(new Event('world:enter'));
    if (ice && !frame) passage();
  }
  skip = finish;
  addEventListener('pagehide', clean);
  try {
    if (enabled)
      try {
        sound = crossingSound(ice);
      } catch {
        /* visuals can play silently */
      }
    source.dispatchEvent(new Event('world:leave'));
    if (!returning) {
      viewer = document.createElement('dialog');
      viewer.id = 'other-world';
      viewer.style.visibility = 'hidden';
      viewer.setAttribute('aria-label', ice ? 'Mountain Mode' : 'Byte Machine');
      viewer.oncancel = (e) => e.preventDefault();
      frame = document.createElement('iframe');
      frame.id = 'world-frame';
      frame.title = ice ? 'Mountain Mode' : 'Byte Machine';
      frame.allow = 'autoplay; clipboard-write';
      frame.src = '/' + dest;
      frame.onload = () => {
        loaded = !!frame?.contentDocument?.querySelector('[data-switch]');
      };
      viewer.append(frame);
      document.body.append(viewer);
      viewer.showModal();
    }
    document.body.append(cover);
    cover.showModal();
    cover.oncancel = (e) => {
      e.preventDefault();
      finish();
    };
    cover.querySelector('button')!.onclick = finish;
    doc.documentElement.dataset.departing = dest;
    const canvas = cover.querySelector('canvas')!;
    const scale = Math.min(1, Math.sqrt(940000 / (innerWidth * innerHeight)));
    const w = (canvas.width = Math.round(innerWidth * scale)),
      h = (canvas.height = Math.round(innerHeight * scale));
    const ctx = canvas.getContext('2d')!;
    const render = (ice ? frost : binary)(ctx, w, h);
    const start = performance.now();
    let reveal = 0;
    function loop(now: number) {
      if (done) return;
      const elapsed = now - start;
      // Lazy assets and analytics must not hold the reveal on a slow network.
      if (
        !loaded &&
        elapsed >= 1740 &&
        frame?.contentDocument?.querySelector('[data-switch]') &&
        frame.contentDocument.readyState !== 'loading'
      )
        loaded = true;
      if (elapsed >= 1740 && loaded && !swapped) {
        swap();
        reveal = now;
      }
      if (elapsed > 7500 && !loaded) {
        finish();
        return;
      }
      const t = swapped ? 1 + Math.min(1, (now - reveal) / 2260) : Math.min(1, elapsed / 1740);
      ctx.clearRect(0, 0, w, h);
      render(t);
      sound?.frame(t);
      if (t >= 2 || reduced.matches) finish();
      else raf = requestAnimationFrame(loop);
    }
    loop(start);
  } catch {
    clean();
    location.assign('/' + dest);
  }
}

function passage() {
  try {
    if (!JSON.parse(localStorage.getItem('rp-secrets') || '[]').includes('passage'))
      unlock('passage', 'Secret pass', 'You found the trail from Byte Machine.');
  } catch {
    /* Optional badge. */
  }
}
if (embedded) {
  if (home === 'mountain') addEventListener('world:enter', passage, { once: true });
  addEventListener('hashchange', () =>
    parent.history.replaceState({ world: home }, '', location.pathname + location.hash),
  );
} else {
  document.addEventListener('visibilitychange', () => {
    if (busy || location.pathname.startsWith('/projects/')) return;
    const mountain = (viewer ? other : home) === 'mountain';
    document.title = document.hidden
      ? mountain
        ? 'Base camp is waiting · RP'
        : 'Byte is napping · RP'
      : frame?.contentDocument?.title || title;
  });
  addEventListener('pageshow', (event) => {
    // A restored back-forward cache entry can contain an interrupted transition.
    if (
      event.persisted &&
      (viewer?.style.visibility === 'hidden' || (viewer && location.pathname !== '/' + other))
    )
      location.reload();
  });
  addEventListener('popstate', () => {
    const route = location.pathname.split('/')[1] || 'byte';
    if (route !== (viewer ? other : home) && !location.pathname.startsWith('/projects/')) {
      try {
        localStorage.setItem('rp-world', route);
      } catch {
        /* no storage */
      }
      location.reload();
    }
  });
}
