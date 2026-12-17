// Seeded mountain-ridge generator used for the hero range and project-card peaks.
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

export function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Jagged ridge path filled to the bottom of a width×height box. */
export function ridgePath(seed: number, width: number, height: number, baseY: number, amp: number, peaks: number) {
  const rnd = seeded(seed);
  const pts: [number, number][] = [];
  const step = width / (peaks * 2);
  for (let i = 0; i <= peaks * 2; i++) {
    const x = i * step + (i > 0 && i < peaks * 2 ? (rnd() - 0.5) * step * 0.6 : 0);
    const isPeak = i % 2 === 1;
    const y = isPeak ? baseY - amp * (0.45 + rnd() * 0.55) : baseY - amp * rnd() * 0.25;
    pts.push([x, y]);
    // small shoulders between main points for a natural, jagged look
    if (i < peaks * 2) {
      const sx = x + step * (0.35 + rnd() * 0.3);
      pts.push([sx, y + (isPeak ? amp * (0.12 + rnd() * 0.2) : -amp * rnd() * 0.18)]);
    }
  }
  return `M0 ${height} L${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} L${width} ${height} Z`;
}

/** Thin snow caps: small polygons hugging each local maximum. */
export function capsPath(seed: number, width: number, height: number, baseY: number, amp: number, peaks: number) {
  const d = ridgePath(seed, width, height, baseY, amp, peaks);
  const nums = d.replace(/[MLZ]/g, ' ').trim().split(/\s+/).map(Number);
  const pts: [number, number][] = [];
  for (let i = 0; i < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
  let out = '';
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [x0, y0] = pts[i - 1], [x1, y1] = pts[i + 1];
    if (y < y0 && y < y1 && y < baseY - amp * 0.5) {
      const depth = Math.min(y0 - y, y1 - y) * 0.38;
      const lx = x + ((x0 - x) * depth) / (y0 - y), rx = x + ((x1 - x) * depth) / (y1 - y);
      const ly = y + depth, ry = y + depth;
      out += `M${x.toFixed(1)} ${y.toFixed(1)} L${rx.toFixed(1)} ${ry.toFixed(1)} L${(x + (rx - x) * 0.4).toFixed(1)} ${(ry - depth * 0.25).toFixed(1)} L${(x + (lx - x) * 0.2).toFixed(1)} ${(ly + depth * 0.1).toFixed(1)} L${(x + (lx - x) * 0.6).toFixed(1)} ${(ly - depth * 0.3).toFixed(1)} L${lx.toFixed(1)} ${ly.toFixed(1)} Z `;
    }
  }
  return out;
}
