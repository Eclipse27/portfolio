import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

type T = { id: number; title: string; text?: string };

export default function Toasts() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const t = (e as CustomEvent<T>).detail;
      setItems((list) => [...list.slice(-2), t]);
      setTimeout(() => setItems((list) => list.filter((x) => x.id !== t.id)), 4200);
    };
    window.addEventListener('egg:toast', on);
    return () => window.removeEventListener('egg:toast', on);
  }, []);
  return (
    <div className="toasts" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div key={t.id} className="toast" layout
            initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <span className="toast-flake">❄</span>
            <div><strong>{t.title}</strong>{t.text && <span>{t.text}</span>}</div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
