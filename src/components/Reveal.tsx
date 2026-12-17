import { motion, type HTMLMotionProps } from 'framer-motion';

export const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({ delay = 0, y = 28, ...rest }: HTMLMotionProps<'div'> & { delay?: number; y?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y, filter: 'blur(6px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8, delay, ease }} {...rest} />
  );
}

export function SectionHead({ alt, kicker, title }: { alt: number; kicker: string; title: React.ReactNode }) {
  return (
    <Reveal className="section-head">
      <div className="kicker"><span className="mono">{alt.toLocaleString('en-IN')} m</span><span className="kicker-line" />{kicker}</div>
      <h2>{title}</h2>
    </Reveal>
  );
}
