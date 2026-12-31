import { useEffect, useState } from 'react';
import { bell, crunch, onSoundChange, setSound, soundOn, soundWanted } from '../lib/sound';
import { toast } from '../lib/eggs';

/* Nav button for the ambient sound, plus the global hooks: a crunch on every click and a bell
   when a secret is found. Browsers only allow audio after a gesture, so a remembered "on"
   waits for the first click. */
export default function SoundToggle() {
  const [on, setOn] = useState(soundWanted);

  useEffect(() => {
    const off = onSoundChange(setOn);
    const first = (e: Event) => {
      if (document.querySelector('#other-world[open],#crossing[open]')) return;
      if (e.target instanceof Element && e.target.closest('.sound-btn,[data-switch]')) return;
      if (soundWanted() && !soundOn()) setSound(true);
    };
    const click = () => crunch();
    const found = () => bell();
    window.addEventListener('pointerdown', first);
    window.addEventListener('keydown', first);
    window.addEventListener('pointerdown', click);
    window.addEventListener('egg:found', found);
    const cmd = (e: Event) => setSound(Boolean((e as CustomEvent).detail));
    window.addEventListener('sound:set', cmd);
    return () => {
      off();
      window.removeEventListener('pointerdown', first);
      window.removeEventListener('keydown', first);
      window.removeEventListener('pointerdown', click);
      window.removeEventListener('egg:found', found);
      window.removeEventListener('sound:set', cmd);
    };
  }, []);

  const flip = () => {
    const v = !on;
    setSound(v);
    if (v) toast('Wind on 🌬️', 'Ambient mountain sound. Clicks crunch like snow.');
  };

  return (
    <button
      className={`sound-btn${on ? ' on' : ''}`}
      onClick={flip}
      aria-pressed={on}
      aria-label={on ? 'Turn ambient sound off' : 'Turn ambient sound on'}
      data-cursor={on ? 'mute' : 'sound'}
    >
      <span />
      <span />
      <span />
      <span />
    </button>
  );
}
