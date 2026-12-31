import { seeded } from '../lib/ridge';

type Pen = CanvasRenderingContext2D;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
type Point = [number, number];

// A single seeded sheet grows, fractures and falls without regenerating between worlds.
export function frost(ctx: Pen, w: number, h: number) {
  const rand = seeded(Math.floor(Math.random() * 2147483646) + 1);
  const glass = document.createElement('canvas');
  glass.width = w;
  glass.height = h;
  const g = glass.getContext('2d')!;
  const cx = w / 2,
    cy = h / 2;
  const ice = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(cx, cy));
  ice.addColorStop(0, '#426b91');
  ice.addColorStop(0.6, '#9cd5f5');
  ice.addColorStop(1, '#f2fcff');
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
      const fold = Math.abs(grain((x + v * 26) / 57, (y + v * 35) / 80));
      const vein = 1 / (1 + fold * fold * 6000);
      const a = 75 * v + noise[i & 65535] * 22 + 37 * vein + 22 * Math.sin(x * 0.012 + y * 0.015 + v * 3);
      pixels.data[i * 4] += Math.max(0, v) * 32;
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
      const t = (k + rand() * 0.49) / 10;
      for (const side of [-1, 1])
        fern(
          x + t * dx,
          y + t * dy,
          angle + side * (0.62 + rand() * 0.44),
          len * (1 - t) * (0.22 + rand() * 0.35),
          depth - 1,
        );
    }
  }
  for (let i = 0; i < 345; i++) {
    g.beginPath();
    const x = rand() * w,
      y = rand() * h;
    fern(x, y, Math.atan2(cy - y, cx - x) + (rand() - 0.5) * 2.9, 10 + rand() ** 2 * 165, i % 4 ? 1 : 2);
    g.lineWidth = rand() * 1.4 + 0.35;
    g.strokeStyle = i % 6 ? 'rgba(239,253,255,.52)' : 'rgba(6,68,120,.19)';
    g.stroke();
  }
  for (let i = 0; i < Math.round((w * h) / 190); i++) {
    const x = rand() * w,
      y = rand() * h,
      r = 0.3 + rand() ** 6 * 2.6;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.strokeStyle = '#eaffff7a';
    g.lineWidth = 0.6;
    g.stroke();
    g.fillStyle = '#ffffff90';
    g.fillRect(x - 0.4, y - r, 0.9, 0.9);
  }
  const paint = g.getImageData(0, 0, w, h);
  const frame = ctx.createImageData(w, h);
  const material = ctx.createPattern(glass, 'no-repeat')!;
  const pieces: { shape: Path2D; x: number; y: number; speed: number; spin: number; delay: number }[] = [];
  // Clip a separate cell for each ice fragment. Density increases toward
  // the impact so that the centre splinters and the perimeter peels off in slabs.
  const radius = Math.hypot(cx, cy);
  const seeds: Point[] = Array.from({ length: 148 }, (_, i) => {
    if (i < 52) return [rand() * w, rand() * h];
    const a = rand() * 2 * Math.PI,
      r = rand() ** 2 * 0.87;
    return [cx + cx * Math.cos(a) * r, cy + cy * Math.sin(a) * r];
  });
  for (const seed of seeds) {
    const [x, y] = seed;
    let polygon: Point[] = [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ];
    for (const neighbor of seeds) {
      if (seed === neighbor) continue;
      const [nx, ny] = neighbor;
      const signed = ([u, v]: Point) => (u - (nx + x) / 2) * (nx - x) + (v - (ny + y) / 2) * (ny - y);
      const next: Point[] = [];
      for (let i = 0; i < polygon.length; i++) {
        const a = polygon[i],
          b = polygon[(i + 1) % polygon.length];
        const d = signed(a),
          e = signed(b);
        if (d <= 0) next.push(a);
        if (d <= 0 !== e <= 0)
          next.push([a[0] + ((b[0] - a[0]) * d) / (d - e), a[1] + ((b[1] - a[1]) * d) / (d - e)]);
      }
      polygon = next;
    }
    const shape = new Path2D();
    polygon.forEach(([u, v], i) => (i ? shape.lineTo(u, v) : shape.moveTo(u, v)));
    shape.closePath();
    pieces.push({
      shape,
      x,
      y,
      spin: rand() * 6 - 3,
      speed: 0.34 + rand() * 1.17,
      delay: (Math.hypot(x - cx, y - cy) / radius) * 0.135 + rand() * 0.048,
    });
  }
  const rays = Array.from({ length: 14 }, (_, i) => ((i + rand() * 0.86) * Math.PI) / 7);
  const cracks = document.createElement('canvas');
  cracks.width = w;
  cracks.height = h;
  const lines = cracks.getContext('2d')!;
  for (const { shape } of pieces) {
    lines.strokeStyle = '#153f6b77';
    lines.lineWidth = 1.45;
    lines.stroke(shape);
    lines.save();
    lines.translate(1, 1);
    lines.strokeStyle = '#fff';
    lines.lineWidth = 0.75;
    lines.stroke(shape);
    lines.restore();
  }
  for (let i = 0; i < 90; i++) {
    let x = cx,
      y = cy;
    const a = rays[i % rays.length],
      len = radius * (0.08 + rand() * 0.82);
    lines.beginPath();
    lines.moveTo(x, y);
    for (let j = 0; j < 22; j++) {
      const dir = a + (rand() - 0.5) * (j < 9 ? 0.24 : 1.15);
      x += (Math.cos(dir) * len) / 22;
      y += (Math.sin(dir) * len) / 22;
      lines.lineTo(x, y);
    }
    lines.strokeStyle = i % 3 ? '#fff9' : '#082f52c4';
    lines.lineWidth = 0.7 + rand() * 1.3;
    lines.stroke();
  }
  return (t: number) => {
    if (t < 1) {
      const f = t * 1.17 - 0.003;
      for (let i = 0; i < arrival.length; i++) {
        const v = (f - arrival[i]) * 6,
          k = i * 4;
        frame.data[k + 3] = 255 * clamp(v);
        if (v <= 0) continue;
        const rim = 115 * clamp(1 - v);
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
      ctx.save();
      ctx.fillStyle = p.spin > 0 ? '#eafdff' : '#215485';
      ctx.globalAlpha *= Math.abs(Math.sin(k * p.spin * 3.2)) * 0.55;
      ctx.fill(p.shape);
      ctx.restore();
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
