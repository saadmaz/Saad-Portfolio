export interface Point {
  x: number;
  y: number;
}

/**
 * SVG path for the experience road: enters from the top above the first stop,
 * S-curves through each stop's centre, and leaves at the bottom under the last.
 */
export function roadPath(points: Point[], height: number): string {
  if (points.length === 0) return "";
  const [first] = points;
  const last = points[points.length - 1];
  let d = `M ${first.x} 0 L ${first.x} ${first.y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const mid = (b.y - a.y) / 2;
    d += ` C ${a.x} ${a.y + mid} ${b.x} ${b.y - mid} ${b.x} ${b.y}`;
  }
  return `${d} L ${last.x} ${height}`;
}

/**
 * Height of the homepage wave at `x`. Between two points the curve is a cubic whose handles both sit
 * halfway across, so it leaves and arrives level.
 */
export function waveY(points: Point[], x: number): number {
  const i = points.findIndex((p) => p.x >= x);
  if (i === 0) return points[0].y;
  if (i < 0) return points[points.length - 1].y;
  const a = points[i - 1];
  const b = points[i];
  const across = (x - a.x) / (b.x - a.x);
  let lo = 0;
  let hi = 1;
  for (let n = 0; n < 24; n++) {
    const t = (lo + hi) / 2;
    if (1.5 * t * (1 - t) + t ** 3 < across) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  return a.y + (b.y - a.y) * (3 * t * t - 2 * t ** 3);
}
