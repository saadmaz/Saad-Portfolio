/**
 * A small side-view walking rig drawn on canvas. Units are figure units: feet at y = 0, about 300 tall,
 * facing right. The walk phase is driven by distance travelled, so planted feet never slide.
 */
import { HIP_Y, leg, lerp, STEP, type Leg, type Pt } from "./gait";

type Rgb = [number, number, number];

export const INK = "#111113";

const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const mid = (a: Pt, b: Pt, t: number): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

const paths = new Map<string, Path2D>();
function path(d: string) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  return p;
}

/** Draws outlined shapes, fading every colour towards the background for distant layers. */
export class Pen {
  private tones = new Map<string, string>();
  constructor(
    readonly c: CanvasRenderingContext2D,
    private fade = 0,
  ) {}

  tone(hex: string) {
    let t = this.tones.get(hex);
    if (!t) {
      const bg = rgb(INK);
      t = `rgb(${rgb(hex).map((v, i) => Math.round(lerp(v, bg[i], this.fade)))})`;
      this.tones.set(hex, t);
    }
    return t;
  }
  shape(color: string, d: string | Path2D, outline = 2.4) {
    const p = typeof d === "string" ? path(d) : d;
    this.c.fillStyle = this.tone(color);
    this.c.fill(p);
    if (outline) this.line(INK, p, outline);
  }
  line(color: string, d: string | Path2D, width = 2) {
    this.c.strokeStyle = this.tone(color);
    this.c.lineWidth = width;
    this.c.stroke(typeof d === "string" ? path(d) : d);
  }
  at(p: Pt, angle: number, draw: () => void) {
    this.c.save();
    this.c.translate(p.x, p.y);
    if (angle) this.c.rotate(angle);
    draw();
    this.c.restore();
  }
}

/** Two-bone limb outline: straight bones, softly rounded at the joint. */
function limb(a: Pt, k: Pt, b: Pt, wa: number, wk: number, wb: number) {
  const n = (p: Pt, q: Pt): Pt => {
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return { x: (q.y - p.y) / l, y: -(q.x - p.x) / l };
  };
  const n1 = n(a, k);
  const n2 = n(k, b);
  const nk = { x: (n1.x + n2.x) / 2, y: (n1.y + n2.y) / 2 };
  const off = (p: Pt, m: Pt, w: number): Pt => ({ x: p.x + m.x * w, y: p.y + m.y * w });
  const p = new Path2D();
  const [a1, k1, b1] = [off(a, n1, wa), off(k, nk, wk), off(b, n2, wb)];
  const [a2, k2, b2] = [off(a, n1, -wa), off(k, nk, -wk), off(b, n2, -wb)];
  const through = (from: Pt, joint: Pt, to: Pt) => {
    const s = mid(from, joint, 0.78);
    const e = mid(joint, to, 0.22);
    p.lineTo(s.x, s.y);
    p.quadraticCurveTo(joint.x, joint.y, e.x, e.y);
    p.lineTo(to.x, to.y);
  };
  p.moveTo(a1.x, a1.y);
  through(a1, k1, b1);
  p.lineTo(b2.x, b2.y);
  through(b2, k2, a2);
  // Rounded cap over the shoulder or hip.
  const cap = { x: a.x - (k.x - a.x) * 0.36, y: a.y - (k.y - a.y) * 0.36 };
  p.quadraticCurveTo(cap.x, cap.y, a1.x, a1.y);
  p.closePath();
  return p;
}

/** Arm pose in radians: 0 hangs down, positive swings forward. `swing` is how much of the walk it follows. */
export type ArmPose = { upper: number; bend: number; swing: number };

export const ARM = {
  swing: { upper: 0, bend: 0.35, swing: 0.52 },
  carry: { upper: -0.04, bend: 0.12, swing: 0.16 },
  hold: { upper: 0.12, bend: 1.45, swing: 0.05 },
  phone: { upper: 1.45, bend: 2.5, swing: 0.03 },
  strap: { upper: 0.1, bend: 2.05, swing: 0.04 },
  pull: { upper: -0.62, bend: 0.12, swing: 0.05 },
  tray: { upper: 0.55, bend: 1.55, swing: 0.03 },
} satisfies Record<string, ArmPose>;

export type Figure = {
  name: string;
  going: string;
  height?: number;
  build?: number;
  belly?: number;
  skin: string;
  top: string;
  sleeve?: string;
  /** Bare forearms. */
  shortSleeves?: boolean;
  bottom: string;
  legs?: "trousers" | "skirt" | "shorts";
  shoes: string;
  /** Long coat or tunic: how far below the hip the top reaches. */
  coat?: number;
  near: ArmPose;
  far: ArmPose;
  back?: (p: Pen, sway: number) => void;
  torso?: (p: Pen, sway: number) => void;
  head: (p: Pen, sway: number) => void;
  /** Held in the near / far hand; origin is the hand. */
  hand?: (p: Pen, sway: number) => void;
  farHand?: (p: Pen, sway: number) => void;
};

function drawArm(p: Pen, f: Figure, pose: ArmPose, sway: number, shoulder: Pt, held?: Figure["hand"]) {
  const a = pose.upper + sway * pose.swing;
  const b = a + pose.bend + Math.max(0, sway) * pose.swing * 0.5;
  const elbow = { x: shoulder.x + Math.sin(a) * 45, y: shoulder.y + Math.cos(a) * 45 };
  const hand = { x: elbow.x + Math.sin(b) * 41, y: elbow.y + Math.cos(b) * 41 };
  const cuff = mid(elbow, hand, 0.88);
  const sleeve = f.sleeve ?? f.top;
  if (held) p.at(hand, 0, () => held(p, sway));
  p.at(hand, -b, () => p.shape(f.skin, "M-6 -6C-8 2 -6 11 0 12C6 12 8 4 6 -6Z"));
  if (f.shortSleeves) {
    p.shape(f.skin, limb(shoulder, elbow, cuff, 8, 7, 5.5));
    p.shape(sleeve, limb(shoulder, mid(shoulder, elbow, 0.45), mid(shoulder, elbow, 0.8), 12, 11.5, 11));
  } else {
    p.shape(sleeve, limb(shoulder, elbow, cuff, 12, 9.5, 8));
  }
}

function drawLeg(p: Pen, f: Figure, l: Leg) {
  p.at(l.ankle, l.pitch, () => {
    p.shape(f.shoes, "M-10 -8L8 -8C12 -2 25 0 27 6L27 10L-12 10C-14 4 -12 -2 -10 -8Z");
    p.line(INK, "M-12 6L27 6", 1.6);
  });
  const w = f.build ?? 1;
  if (f.legs === "trousers" || !f.legs) {
    p.shape(f.bottom, limb(l.hip, l.knee, { x: l.ankle.x, y: l.ankle.y - 2 }, 17 * w, 13 * w, 11.5));
    return;
  }
  p.shape(f.skin, limb(l.hip, l.knee, { x: l.ankle.x, y: l.ankle.y - 4 }, 13 * w, 9.5 * w, 6.5));
  if (f.legs === "shorts")
    p.shape(f.bottom, limb(l.hip, mid(l.hip, l.knee, 0.5), mid(l.hip, l.knee, 0.98), 17 * w, 17 * w, 17));
}

/** Draws one figure with its feet on the origin. `phase` counts whole walk cycles. */
export function drawFigure(p: Pen, f: Figure, phase: number) {
  const c = p.c;
  c.lineJoin = "round";
  c.lineCap = "round";
  const bob = Math.cos(phase * Math.PI * 4 - 0.6) * 2.4;
  const sway = Math.sin(phase * Math.PI * 2 + 0.9);
  const w = f.build ?? 1;
  const hip = { x: 0, y: HIP_Y - bob };
  const near = leg(phase, { x: 1, y: hip.y });
  const far = leg(phase + 0.5, { x: -1, y: hip.y });

  c.save();
  const s = f.height ?? 1;
  c.scale(s, s);

  // The upper body leans into the walk; its own origin sits at the hip.
  const upper = (draw: () => void) => p.at(hip, 0.045, draw);

  upper(() => drawArm(p, f, f.far, near.ankle.x / STEP, { x: 5, y: -83 }, f.farHand));
  drawLeg(p, f, far);
  drawLeg(p, f, near);

  if (f.legs === "skirt") {
    // The hem follows whichever leg is furthest forward and back.
    const front = Math.max(near.knee.x, far.knee.x, 14) + 15;
    const rear = Math.min(near.ankle.x * 0.62, far.ankle.x * 0.62, -14) - 9;
    const hem = -56;
    const d = new Path2D();
    d.moveTo(-17 * w, hip.y - 6);
    d.quadraticCurveTo(-22 * w, hip.y + 30, rear, hem);
    d.quadraticCurveTo((front + rear) / 2, hem + 9, front, hem - 3);
    d.quadraticCurveTo(Math.max(22 * w, front - 6), hip.y + 34, 16 * w, hip.y - 6);
    d.closePath();
    p.shape(f.bottom, d);
  }

  upper(() => {
    f.back?.(p, sway);
    p.shape(f.skin, "M-9 -90L-8 -112L9 -112L10 -90Z");
    const belly = f.belly ?? 0;
    const hem = f.coat ?? 6;
    const kick = f.coat ? sway * 5 : 0;
    const flare = f.coat ? f.coat * 0.16 : 0;
    const d = new Path2D();
    d.moveTo(-9, -99);
    d.bezierCurveTo(-22 * w, -95, -24 * w, -72, -20 * w, -45);
    d.quadraticCurveTo(-17 * w, -10, -18 * w - flare + kick, hem);
    d.quadraticCurveTo(0, hem + 4, 18 * w + flare + kick, hem);
    d.quadraticCurveTo(18 * w + belly * 1.2, -18, 21 * w + belly * 0.7, -52);
    d.bezierCurveTo(23 * w, -78, 20 * w, -93, 11, -99);
    d.quadraticCurveTo(1, -94, -9, -99);
    d.closePath();
    p.shape(f.top, d);
    f.torso?.(p, sway);
    p.at({ x: 3, y: -122 }, -0.03, () => {
      // Profile: forehead, nose, lips, chin, jaw.
      p.shape(
        f.skin,
        "M-15 5C-21 -11 -14 -25 2 -25C14 -25 19 -17 18 -9L24 1C24 4 20 4 18 4L19 8L17 10L17 14C15 20 6 19 -1 13C-6 13 -12 12 -15 5Z",
      );
      p.line(INK, "M12 -6L12 -3", 3);
      p.line(INK, "M8 -12Q12 -15 16 -12", 2);
      p.line(INK, "M13 11L17 10", 1.6);
      f.head(p, sway);
      p.shape(f.skin, "M-6 -5C-1 -8 2 -2 -1 2C-3 5 -6 3 -6 -5Z", 1.8);
    });
    drawArm(p, f, f.near, far.ankle.x / STEP, { x: -2, y: -83 }, f.hand);
  });
  c.restore();
}
