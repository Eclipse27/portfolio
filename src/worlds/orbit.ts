import { seeded } from '../lib/ridge';
import { TRANSMISSIONS as messages } from '../data';
export function startOrbit(body: HTMLElement, calm: boolean) {
  body.innerHTML = `<canvas aria-hidden="true"></canvas><div class="rp-space"><small>RP–27 &nbsp; / &nbsp; Hidden world</small><h2 id="rp-title">The Void</h2><div class="rp-transmit" aria-live="polite"></div><div class="rp-row">${messages.map(([label], i) => `<button data-orbit="${i}">0${i + 1} ${label}</button>`).join('')}</div></div>`;
  const canvas = body.querySelector('canvas')!,
    ctx = canvas.getContext('2d')!;
  const seed = seeded(45272);
  const stars = Array.from({ length: 680 }, () => [seed(), seed(), seed(), seed()]);
  const dust = Array.from({ length: calm ? 6200 : 8400 }, () => [
    0.64 + seed() ** 2 * 1.18,
    seed() * 2 * Math.PI,
    seed(),
    seed() - 0.5,
  ]);
  let to = 0,
    tilt = 0,
    frame = 0,
    last = -50,
    mouse = 0;
  function tune(i: number) {
    to = i;
    const [, title, text] = messages[i];
    body.querySelector('.rp-transmit')!.innerHTML =
      `<small>Transmission 0${i + 1} / 04</small><h3>${title}</h3><p>${text}</p>`;
    body.querySelectorAll('[data-orbit]').forEach((b, n) => b.setAttribute('aria-pressed', String(i === n)));
    if (calm) draw(0);
  }
  body.querySelectorAll<HTMLButtonElement>('[data-orbit]').forEach((b, i) => (b.onclick = () => tune(i)));
  canvas.onpointermove = (e) => {
    mouse = (e.offsetX / canvas.clientWidth - 0.5) * 0.28;
  };
  function draw(now: number) {
    if (!calm) frame = requestAnimationFrame(draw);
    if (now - last < 33 && !calm) return;
    last = now;
    const ratio = Math.min(1.5, devicePixelRatio),
      w = Math.round(canvas.clientWidth * ratio),
      h = Math.round(canvas.clientHeight * ratio);
    if (w === 0 || h === 0) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const r = Math.min(w * 0.24, h * 0.255);
    ctx.fillStyle = '#030303';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (const [x, y, s, z] of stars) {
      ctx.globalAlpha = 0.13 + s * 0.6;
      ctx.fillRect((x * w + now * 0.001 * z) % w, y * h, 0.7 + s * 1.55, 0.7 + s * 1.55);
    }
    ctx.save();
    ctx.translate(w * 0.5, h * 0.49);
    tilt = calm ? to : tilt + (to - tilt) * 0.045;
    ctx.rotate(-0.26 + tilt * 0.17 + mouse);
    const halo = ctx.createRadialGradient(0, 0, 0.49 * r, 0, 0, 1.58 * r);
    halo.addColorStop(0, '#ffffff');
    halo.addColorStop(0.05, '#888');
    halo.addColorStop(0.17, '#343434');
    halo.addColorStop(1, '#1110');
    ctx.globalAlpha = 1;
    ctx.fillStyle = halo;
    ctx.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
    ctx.fillStyle = '#fff';
    for (const side of [-1, 1]) {
      if (side === 1) {
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.515, 0, 2 * Math.PI);
        ctx.fillStyle = '#010101';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.7;
        ctx.stroke();
        ctx.fillStyle = '#fff';
      }
      for (const [radius, a, b, z] of dust) {
        const theta = a + (now * 0.00024) / Math.pow(radius, 1.5);
        const y = Math.sin(theta);
        if (y * side < 0) continue;
        const x = Math.cos(theta) * radius;
        const curve = side < 0 ? (-0.48 * Math.sqrt(Math.max(0, 1 - (x * x) / 0.58))) / radius : 0.04;
        const size = (b * 0.012 + 0.003) * r;
        ctx.globalAlpha = Math.min(
          1,
          (0.24 + b * 0.88) * Math.min(1, 0.7 / radius + 0.25) * (0.81 - x * 0.13),
        );
        ctx.fillRect(x * r, (y * radius * 0.18 + curve + z * 0.076) * r, size, size * 0.8);
      }
    }
    // Light bending around the near edge of the disk.
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#eee';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (0.52 + i * 0.007), r * (0.52 + i * 0.007), 0, 0.35, 2.95);
      ctx.stroke();
      ctx.globalAlpha *= 0.72;
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  tune(0);
  const observer = new ResizeObserver(() => {
    if (calm) draw(0);
  });
  observer.observe(canvas);
  if (!calm) frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}
