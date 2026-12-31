import { useEffect } from 'react';

export default function Alpine() {
  useEffect(() => {
    window.dispatchEvent(new Event('rp:refresh'));
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const calm = () => media.matches || document.documentElement.classList.contains('rp-lite');
    let lastX = -1,
      lastY = -1,
      left = false;
    const footprint = (e: PointerEvent) => {
      if (calm() || e.pointerType !== 'mouse' || Math.hypot(e.clientX - lastX, e.clientY - lastY) < 38)
        return;
      const r = document.querySelector('.hero')!.getBoundingClientRect();
      const nearSummit = document.querySelector('.summit-peak')!.getBoundingClientRect().top;
      if ((e.clientY < r.bottom - 128 || e.clientY > r.bottom) && e.clientY < nearSummit + 80) return;
      const direction = Math.atan2(e.clientY - lastY, e.clientX - lastX);
      left = !left;
      lastX = e.clientX;
      lastY = e.clientY;
      const foot = document.createElement('i');
      foot.className = 'rp-foot';
      foot.style.cssText = `top:${e.pageY}px;left:${e.pageX}px;transform:rotate(${direction + 1.57}rad) translateX(${left ? 7 : -7}px)`;
      document.body.append(foot);
      setTimeout(() => foot.remove(), 2000);
    };
    const meteor = () => {
      if (calm()) return;
      const trail = document.createElement('div');
      trail.className = 'rp-meteor';
      document.body.append(trail);
      setTimeout(() => trail.remove(), 1800);
    };
    const light = () => {
      if (calm()) return;
      const sky = document.createElement('div');
      sky.className = 'rp-storm';
      sky.innerHTML =
        '<svg viewBox="0 0 500 340" fill="none" stroke="white"><path d="M310 0l-64 102 26-12-70 84 16-6-63 101M252 94l-32 21 2 17-45 14M211 174l22 20-6 14 24 27"/></svg>';
      document.body.append(sky);
      setTimeout(() => sky.remove(), 2800);
    };
    const timer = setInterval(() => {
      if (
        !calm() &&
        !document.hidden &&
        !document.querySelector('dialog[open],.term,.modal') &&
        window.scrollY < innerHeight * 2
      )
        window.dispatchEvent(new Event('snow:blizzard'));
    }, 95000);
    window.addEventListener('pointermove', footprint);
    window.addEventListener('rp:meteor', meteor);
    window.addEventListener('snow:blizzard', light);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pointermove', footprint);
      window.removeEventListener('rp:meteor', meteor);
      window.removeEventListener('snow:blizzard', light);
    };
  }, []);
  return (
    <>
      <button className="rp-star" data-rp="wish" aria-label="Catch a shooting star" data-cursor="wish">
        ✦
      </button>
      <div className="rp-lift" aria-hidden="true">
        <svg className="rp-car" viewBox="0 0 50 60">
          <path d="M19 2h12M25 2v12l5 5" stroke="#182338" strokeWidth="4" fill="none" />
          <rect x="6" y="18" width="38" height="32" rx="9" fill="#e07244" />
          <path d="M6 25h38v15H6z" fill="#142540" />
          <path d="M10 27h7v8h-7zm11 0h7v8h-7zm11 0h7v8h-7z" fill="#ffdf9d" />
          <rect x="9" y="17" width="32" height="4" rx="2" fill="white" />
        </svg>
      </div>
    </>
  );
}
