import './worlds.css';
import { inject } from '@vercel/analytics';
import { binary, frost } from './film';
import { unlock } from '../lib/eggs';

if (import.meta.env.PROD && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) inject();
const root = document.documentElement;
const mountain = root.dataset.world === 'mountain';
const dest = mountain ? 'byte' : 'mountain';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dialog = document.createElement('dialog');
dialog.id = 'worlds';
dialog.setAttribute('aria-labelledby', 'world-title');
dialog.setAttribute('data-lenis-prevent', '');
dialog.innerHTML = `
<div class="pick-head"><h2 id="world-title">Switch world</h2><button aria-label="Close world selector">×</button></div>
<div class="choices">
  <button data-place="byte">
    <span class="mini byte"><img alt="" src="/machine/byte.webp"></span>
    <strong>Byte Machine</strong><small></small>
  </button>
  <button data-place="mountain">
    <span class="mini peak">
      <svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx="203" cy="81" r="38" fill="#ffdfab"/>
        <path fill="#a07665" d="M0 97 60 53 76 70 98 60 166 104 211 86 241 99 300 57V180H0Z"/>
        <path fill="#49332e" d="M0 154 49 116 64 120 126 33 144 58 151 57 208 127 227 111 300 142V180H0Z"/>
        <path fill="#bc9076" d="m126 33-9 47 5 12-27 49 62-21-16-41 53 38-43-60-7 1Z"/>
        <path fill="#fff1d6" d="M90 84 126 33 144 58 151 57 175 87 142 67 151 86 127 60 111 93 113 70Z"/>
        <path fill="#211918" d="M0 110 71 149 99 143 124 156 204 125 225 130 300 85V180H0Z"/>
        <path fill="#130f0d" d="M0 170 45 151 146 175 248 152 300 137V180H0Z"/>
      </svg>
    </span>
    <strong>Mountain Mode</strong><small></small>
  </button>
</div><div class="world-tip">Shift + W to switch directly</div>`;
const closeButton = dialog.querySelector('button')!;
closeButton.onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
function openPicker() {
  if (busy || document.querySelector('dialog[open]')) return;
  if (!dialog.isConnected) {
    document.body.append(dialog);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = '/' + dest;
    link.as = 'document';
    document.head.append(link);
  }
  dialog.showModal();
  dialog.querySelector<HTMLButtonElement>('[data-place]:enabled')?.focus();
}
for (const button of Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-place]'))) {
  button.disabled = button.dataset.place !== dest;
  button.querySelector('small')!.textContent = button.disabled ? 'Current world' : 'Enter  →';
  button.onclick = switchWorld;
}
document.addEventListener('click', (e) => {
  if ((e.target as Element).closest('[data-switch]')) openPicker();
});
addEventListener('world:switch', switchWorld);
let busy = false;
let skip: (() => void) | undefined;
addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Escape' && skip) {
      e.preventDefault();
      skip();
      return;
    }
    if (busy || e.repeat || e.altKey || e.ctrlKey || e.metaKey || !e.shiftKey || e.code !== 'KeyW') return;
    if (
      (e.target as Element)?.closest?.('input,textarea,[contenteditable]') ||
      document.querySelector('dialog[open]:not(#worlds),[aria-modal="true"]')
    )
      return;
    e.preventDefault();
    switchWorld();
  },
  true,
);

function remember() {
  try {
    localStorage.setItem('rp-world', dest);
  } catch {
    /* Explicit links still work. */
  }
}
function switchWorld() {
  if (busy) return;
  if (dialog.open) dialog.close();
  remember();
  if (reduced.matches || root.classList.contains('quiet')) {
    location.assign('/' + dest);
    return;
  }
  play(false);
}

// Use short filtered bursts only if sound was already enabled on the source page.
function cue(ice: boolean) {
  if (!document.querySelector('#sound[aria-pressed="true"],.sound-btn.on')) return;
  try {
    const audio = new AudioContext();
    const buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    for (let i = 0; i < 16; i++) {
      const source = audio.createBufferSource(),
        filter = audio.createBiquadFilter(),
        gain = audio.createGain();
      source.buffer = buffer;
      filter.type = 'bandpass';
      filter.frequency.value = ice ? 1300 + Math.random() * 4800 : 290 + i * 144;
      const start = audio.currentTime + i * 0.092,
        end = start + (ice ? 0.27 : 0.08);
      gain.gain.setValueAtTime(0.08 + i * 0.007, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start(start);
      source.stop(end);
    }
    setTimeout(() => void audio.close(), 1900);
  } catch {
    /* Visual transitions are independent of browser audio. */
  }
}
function play(arriving: boolean) {
  const ice = arriving ? mountain : !mountain;
  const overlay = document.createElement('dialog');
  overlay.id = 'crossing';
  overlay.setAttribute('aria-label', ice ? 'Entering Mountain Mode' : 'Entering Byte Machine');
  overlay.innerHTML = '<canvas aria-hidden="true"></canvas><button>Skip <kbd>Esc</kbd></button>';
  document.body.append(overlay);
  let raf = 0,
    stopped = false;
  function clean() {
    cancelAnimationFrame(raf);
    busy = false;
    skip = undefined;
    overlay.remove();
    delete root.dataset.arriving;
    delete root.dataset.departing;
    removeEventListener('pagehide', clean);
  }
  function finish(quick = false) {
    if (stopped) return;
    stopped = true;
    if (!arriving) {
      if (!quick)
        try {
          sessionStorage.setItem('rp-flight', JSON.stringify({ to: dest, at: Date.now() }));
        } catch {
          /* storage disabled */
        }
      location.assign('/' + dest);
      // Keep the last frame until the navigation commits. Recover from a cancelled load.
      setTimeout(clean, 5000);
    } else clean();
  }
  skip = () => finish(true);
  busy = true;
  addEventListener('pagehide', clean);
  overlay.oncancel = (e) => {
    e.preventDefault();
    finish(true);
  };
  overlay.querySelector('button')!.onclick = () => finish(true);
  try {
    overlay.showModal();
    if (!arriving) {
      root.dataset.departing = dest;
      cue(ice);
    }
    const canvas = overlay.querySelector('canvas')!;
    const scale = Math.min(1, Math.sqrt(820000 / (innerWidth * innerHeight)));
    const w = (canvas.width = Math.round(innerWidth * scale)),
      h = (canvas.height = Math.round(innerHeight * scale));
    const ctx = canvas.getContext('2d')!;
    const render = (ice ? frost : binary)(ctx, w, h);
    const duration = arriving ? 2260 : 1740;
    const start = performance.now();
    function loop(time: number) {
      if (stopped) return;
      const t = Math.min(1, (time - start) / duration);
      ctx.clearRect(0, 0, w, h);
      render((arriving ? 1 : 0) + t);
      if (t >= 1 || reduced.matches) finish(reduced.matches);
      else raf = requestAnimationFrame(loop);
    }
    loop(start);
    delete root.dataset.arriving;
  } catch {
    finish(true);
  }
}

if (root.dataset.arriving && !reduced.matches && !root.classList.contains('quiet')) play(true);
else delete root.dataset.arriving;

if (mountain && !location.pathname.startsWith('/projects/')) {
  try {
    if (
      localStorage.getItem('rp-world') === 'mountain' &&
      !JSON.parse(localStorage.getItem('rp-secrets') || '[]').includes('passage')
    )
      setTimeout(() => unlock('passage', 'Secret pass', 'You found the trail from Byte Machine.'), 2900);
  } catch {
    /* Optional badge. */
  }
}
