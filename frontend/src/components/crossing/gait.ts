/** The walk cycle itself: pure maths, no drawing. */
export type Pt = { x: number; y: number };

export const HIP_Y = -149;
const BONE = 74;
export const STEP = 46;
const STANCE = 0.6;
/** Distance covered by one full cycle (two steps). */
export const CYCLE = (2 * STEP) / STANCE;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Leg = { hip: Pt; knee: Pt; ankle: Pt; pitch: number };

export function leg(phase: number, hip: Pt): Leg {
  const t = ((phase % 1) + 1) % 1;
  let x: number;
  let lift: number;
  let pitch: number;
  if (t < STANCE) {
    const s = t / STANCE;
    x = lerp(STEP, -STEP, s);
    const heel = Math.max(0, (s - 0.6) / 0.4);
    lift = heel * heel * 17;
    pitch = s < 0.16 ? -0.32 * (1 - s / 0.16) : heel * 0.62;
  } else {
    const s = (t - STANCE) / (1 - STANCE);
    const e = s * s * (3 - 2 * s);
    x = lerp(-STEP, STEP, e);
    lift = 17 * (1 - s) + Math.sin(Math.PI * s) * 20;
    pitch = lerp(0.62, -0.32, e);
  }
  const ankle = { x, y: -11 - lift };
  const dx = ankle.x - hip.x;
  const dy = ankle.y - hip.y;
  const d = Math.min(Math.hypot(dx, dy), BONE * 2 - 0.5);
  const a = Math.atan2(dx, dy) + Math.acos(d / 2 / BONE);
  const knee = { x: hip.x + Math.sin(a) * BONE, y: hip.y + Math.cos(a) * BONE };
  return { hip, knee, ankle, pitch };
}
