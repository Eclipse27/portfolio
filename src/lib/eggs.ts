// Tiny event hub for easter eggs: toasts, secrets found, snow effects and the ski game.
export const SECRETS = [
  { id: 'drive', hint: 'Recover the USB drive frozen near the Skills section.' },
  { id: 'wish', hint: 'Send a shooting star over base camp.' },
  { id: 'flag', hint: 'Plant a flag at the summit.' },
  { id: 'passage', hint: 'Travel here from the other world.' },
  { id: 'yeti', hint: 'Something big and furry hides behind the mountains at base camp.' },
  { id: 'snowman', hint: 'Someone built a snowman near the skills.' },
  { id: 'mitten', hint: 'A climber dropped a mitten among the projects.' },
  { id: 'poke', hint: 'Rajat doesn’t like being poked. Try it a few times.' },
  { id: 'blizzard', hint: 'Type the word “snow” anywhere on the page.' },
  { id: 'konami', hint: '↑ ↑ ↓ ↓ ← → ← → B A' },
  { id: 'crevasse', hint: 'Help the stranded climbers across the crevasse in the About section.' },
  { id: 'avalanche', hint: 'Scroll down really, really fast.' },
  { id: 'skier', hint: 'Score 500 or more in the ski game.' },
] as const;
export type SecretId = (typeof SECRETS)[number]['id'];

const KEY = 'rp-secrets';
const read = (): SecretId[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
};

export function foundSecrets(): SecretId[] { return read(); }

export function emit(name: string, detail?: unknown) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function toast(title: string, text?: string) {
  emit('egg:toast', { title, text, id: Math.random() });
}

export function unlock(id: SecretId, title: string, text: string) {
  const list = read();
  const isNew = !list.includes(id);
  if (isNew) {
    list.push(id);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* Private browsing may block persistence. */ }
    emit('egg:found', list);
  }
  const n = list.length, total = SECRETS.length;
  toast(title, `${text}${isNew ? ` · Secret ${n}/${total}` : ''}`);
  if (isNew && n === total) {
    setTimeout(() => { toast('Summit of secrets 🏔️', 'You found every secret. Rajat owes you a hot chocolate.'); emit('snow:burst'); }, 1600);
  }
}
