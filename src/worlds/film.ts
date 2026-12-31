import { seeded } from '../lib/ridge';

type Pen = CanvasRenderingContext2D;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
type Point = [number, number];

// Both documents use identical seeds and canvas dimensions so that the last
// frozen frame on the way out is the first intact sheet on the way in.
export function frost(ctx: Pen, w: number, h: number) {
  const rand = seeded(8439);
  const glass = document.createElement('canvas');
  glass.width = w;
  glass.height = h;
  const g = glass.getContext('2d')!;
  const cx = w / 2,
    cy = h / 2;
  const ice = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(cx, cy));
  ice.addColorStop(0, '#b9b3af');
  ice.addColorStop(0.6, '#e3dfda');
  ice.addColorStop(1, '#fffcf2');
  g.fillStyle = ice;
  g.fillRect(0, 0, w, h);
  const noise = new Float32Array(65536).map(() => rand() - 0.5);
  function grain(x: number, y: number) {
    const a = Math.floor(x),
      b = Math.floor(y);
    const dx = x - a,
      dy = y - b,
      i = a + b * 256;
    return (
      (noise[i & 65535] * (1 - dx) + noise[(i + 1) & 65535] * dx) * (1 - dy) +
      (noise[(i + 256) & 65535] * (1 - dx) + noise[(i + 257) & 65535] * dx) * dy
    );
  }
  const pixels = g.getImageData(0, 0, w, h);
  const arrival = new Float32Array(w * h);
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      const v =
        grain(x / 83, y / 83) +
        0.46 * grain(x / 31, y / 31) +
        0.24 * grain(x / 11, y / 11) +
        0.1 * grain(x / 4, y / 4);
      const d = Math.max(Math.abs(x / cx - 1), Math.abs(y / cy - 1));
      arrival[i] = clamp(0.11 + (1 - d) * 0.78 + v * 0.21 + noise[i & 65535] * 0.045);
      const a = 44 * v + noise[i & 65535] * 24;
      for (let k = 0; k < 3; k++) pixels.data[i * 4 + k] += a;
    }
  g.putImageData(pixels, 0, 0);
  // Frost grows along fern-like spines, with pairs of smaller barbs.
  function fern(x: number, y: number, angle: number, len: number, depth: number) {
    const dx = Math.cos(angle) * len,
      dy = Math.sin(angle) * len;
    g.moveTo(x, y);
    g.lineTo(x + dx, y + dy);
    if (!depth) return;
    for (let k = 1; k < 9; k++) {
      const t = k / 10;
      for (const side of [-1, 1])
        fern(x + t * dx, y + t * dy, angle + side * 1.04, len * (1 - t) * (0.22 + rand() * 0.35), depth - 1);
    }
  }
  for (let i = 0; i < 250; i++) {
    g.beginPath();
    const x = rand() * w,
      y = rand() * h;
    fern(x, y, (Math.round(rand() * 6) * Math.PI) / 3 + 0.04 * rand(), 20 + rand() * 150, i % 4 ? 1 : 2);
    g.lineWidth = rand() * 1.4 + 0.35;
    g.strokeStyle = i % 6 ? 'rgba(255,255,252,.48)' : 'rgba(93,85,79,.13)';
    g.stroke();
  }
  const paint = g.getImageData(0, 0, w, h);
  const frame = ctx.createImageData(w, h);
  const material = ctx.createPattern(glass, 'no-repeat')!;
  const pieces: { shape: Path2D; x: number; y: number; speed: number; spin: number; delay: number }[] = [];
  // Adjacent rings share every vertex. Smaller shards at the impact point.
  const count = 21,
    radius = Math.hypot(cx, cy);
  let inner: Point[] = Array.from({ length: count }, () => [cx, cy]);
  const rays = inner.map((_, i) => ((i + rand() * 0.7) * Math.PI * 2) / count);
  for (const r of [0.034, 0.09, 0.18, 0.32, 0.53, 0.81, 1.47]) {
    const outer: Point[] = rays.map((angle) => {
      const a = angle + (rand() - 0.5) * 0.075,
        distance = r * radius * (0.82 + rand() * 0.34);
      return [cx + Math.cos(a) * distance, cy + Math.sin(a) * distance];
    });
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      const shape = new Path2D();
      shape.moveTo(...inner[i]);
      shape.lineTo(...outer[i]);
      shape.lineTo(...outer[j]);
      shape.lineTo(...inner[j]);
      shape.closePath();
      const x = (inner[i][0] + outer[j][0]) / 2,
        y = (inner[i][1] + outer[j][1]) / 2;
      pieces.push({
        shape,
        x,
        y,
        spin: rand() * 6 - 3,
        speed: 0.35 + rand() * 1.15,
        delay: r * 0.12 + rand() * 0.06,
      });
    }
    inner = outer;
  }
  const cracks = document.createElement('canvas');
  cracks.width = w;
  cracks.height = h;
  const lines = cracks.getContext('2d')!;
  for (const { shape } of pieces) {
    lines.strokeStyle = '#392c2566';
    lines.lineWidth = 2.3;
    lines.stroke(shape);
    lines.save();
    lines.translate(1, 1);
    lines.strokeStyle = '#fff';
    lines.lineWidth = 1.2;
    lines.stroke(shape);
    lines.restore();
  }
  for (let i = 0; i < 90; i++) {
    let x = cx,
      y = cy;
    const a = rays[i % count],
      len = radius * (0.08 + rand() * 0.82);
    lines.beginPath();
    lines.moveTo(x, y);
    for (let j = 0; j < 22; j++) {
      const dir = a + (rand() - 0.5) * (j < 9 ? 0.24 : 1.15);
      x += (Math.cos(dir) * len) / 22;
      y += (Math.sin(dir) * len) / 22;
      lines.lineTo(x, y);
    }
    lines.strokeStyle = i % 3 ? '#fff9' : '#392c2570';
    lines.lineWidth = 0.45 + rand() * 0.87;
    lines.stroke();
  }
  return (t: number) => {
    if (t < 1) {
      const f = t * 1.22 - 0.02;
      for (let i = 0; i < arrival.length; i++) {
        const v = (f - arrival[i]) * 6,
          k = i * 4;
        frame.data[k + 3] = 255 * clamp(v);
        if (v <= 0) continue;
        const rim = 60 * clamp(1 - v);
        for (let c = 0; c < 3; c++) frame.data[k + c] = paint.data[k + c] + rim;
      }
      ctx.putImageData(frame, 0, 0);
      return;
    }
    const growth = clamp((t - 1.07) * 2.5);
    if (t <= 1.48) {
      ctx.drawImage(glass, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius * growth ** 0.73, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(cracks, 0, 0);
      ctx.restore();
      return;
    }
    ctx.fillStyle = material;
    ctx.strokeStyle = '#fffdf5';
    ctx.lineWidth = 1.5;
    for (const p of pieces) {
      const k = clamp((t - 1.48 - p.delay) * 2.85);
      if (k >= 1) continue;
      ctx.save();
      ctx.translate(
        p.x + (p.x - cx) * p.speed * k * 1.7,
        p.y + (p.y - cy) * k * p.speed + h * (1.65 * k * k - 0.22 * k),
      );
      ctx.rotate(p.spin * k);
      ctx.scale(Math.cos(k * p.spin * 1.6), 1 - 0.4 * k);
      ctx.translate(-p.x, -p.y);
      ctx.globalAlpha = clamp((1 - k) * 4);
      ctx.fill(p.shape);
      ctx.stroke(p.shape);
      ctx.restore();
    }
  };
}

export function binary(ctx: Pen, w: number, h: number) {
  const rand = seeded(307);
  const size = Math.max(12, Math.round(w / 89));
  const cells: { x: number; y: number; phase: number; threshold: number; bit: number }[] = [];
  for (let x = 0; x < w + size; x += size)
    for (let y = 0; y < h + size; y += size * 1.26)
      cells.push({
        x,
        y,
        phase: rand(),
        threshold: (0.47 * y) / h + (0.25 * x) / w + 0.28 * rand(),
        bit: rand() > 0.5 ? 1 : 0,
      });
  const snow = Array.from({ length: Math.min(130, Math.ceil((w * h) / 4500)) }, () => ({
    x: rand() * w,
    y: rand() * h,
    speed: rand() * 0.24 + 0.1,
    phase: rand(),
  }));
  const glyphs = ['#603616', '#a95923', '#ffab55', '#ffe2ac'].map((color) => {
    const sheet = document.createElement('canvas');
    sheet.width = size * 2;
    sheet.height = size * 1.3;
    const g = sheet.getContext('2d')!;
    g.font = 'bold ' + size + 'px monospace';
    g.fillStyle = color;
    g.fillText('0', 1, size);
    g.fillText('1', size + 1, size);
    return sheet;
  });
  return (t: number) => {
    const reveal = clamp((t - 1.56) * 2.28);
    const fill = clamp((t - 0.08) * 1.18);
    const step = Math.floor(t * 28);
    for (const c of cells) {
      if (c.threshold > fill || (reveal && Math.abs(c.y / h - 0.5) * 1.4 + c.phase * 0.27 < reveal)) continue;
      const intensity = (c.phase * 13 + t * 2.6 - (c.y / h) * 2) % 1;
      ctx.fillStyle = '#100c09';
      ctx.fillRect(c.x, c.y, size + 1, size * 1.26 + 1);
      const tile =
        glyphs[
          fill - c.threshold < 0.055
            ? 3
            : intensity > 0.95
              ? 3
              : intensity > 0.74
                ? 2
                : intensity > 0.34
                  ? 1
                  : 0
        ];
      const b = (c.bit + Math.floor(step * c.phase)) % 2;
      ctx.drawImage(tile, b * size, 0, size, tile.height, c.x, c.y, size, tile.height);
    }
    if (t < 0.9) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold ' + Math.max(size, 16) + 'px monospace';
      for (const f of snow) {
        const y = (f.y + h * t * f.speed) % h;
        const turned = t > 0.1 + f.phase * 0.39;
        ctx.fillStyle = turned ? '#ffb354' : '#fff2e2';
        ctx.globalAlpha = clamp(t * 9) * clamp((0.9 - t) * 4) * (0.45 + f.phase * 0.55);
        ctx.fillText(turned ? (f.phase < 0.5 ? '0' : '1') : '❄', f.x + Math.sin(f.y + t * 6) * 13, y);
      }
      ctx.restore();
    }
    if (t >= 0.9 && t <= 1.56) {
      const scale = Math.min(1, w / 540);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(scale, scale);
      ctx.fillStyle = '#100c09f7';
      ctx.fillRect(-210, -60, 420, 120);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd19c';
      ctx.font = 'bold 25px monospace';
      ctx.fillText('RP-27  /  BYTE MACHINE', 0, -9);
      ctx.fillStyle = '#55351d';
      ctx.fillRect(-166, 17, 332, 5);
      ctx.fillStyle = '#ffab55';
      ctx.fillRect(-166, 17, 332 * clamp((t - 0.9) / 0.6), 5);
      ctx.restore();
    }
    if (reveal > 0 && reveal < 1) {
      ctx.fillStyle = '#ffbd72';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff8e34';
      for (const s of [-1, 1]) ctx.fillRect(0, h / 2 + s * h * 0.52 * reveal, w, 2);
      ctx.shadowBlur = 0;
    }
  };
}
