import { CYCLE } from "./gait";
import { drawFigure, Pen, type Figure } from "./rig";
import { PEOPLE } from "./people";

type Layer = {
  /** Figure height and ground line, as a share of the stage height. */
  size: number;
  ground: number;
  fade: number;
  dir: 1 | -1;
  /** Gap between people, in figure heights. */
  gap: number;
  /** Walk cycles per second. */
  pace: number;
  /** Cached drawings per walk cycle, and how sharp they are. Distant layers need fewer and softer. */
  frames: number;
  density: number;
};

// Back to front.
const LAYERS: Layer[] = [
  { size: 0.56, ground: 0.84, fade: 0.8, dir: 1, gap: 0.36, pace: 0.62, frames: 12, density: 0.75 },
  { size: 0.68, ground: 0.91, fade: 0.56, dir: -1, gap: 0.5, pace: 0.7, frames: 16, density: 1 },
  { size: 0.82, ground: 0.975, fade: 0, dir: 1, gap: 0.68, pace: 0.78, frames: 20, density: 1.5 },
];
const FIGURE_HEIGHT = 320;
/** Sprite cell in figure units; the feet sit at (CELL.w / 2, CELL.ground). */
const CELL = { w: 250, h: 366, ground: 352 };
/** Time per animation frame that may go to drawing new sprites; the rest reuse the nearest pose. */
const BUILD_MS = 4;

/** One person's walk cycle, drawn once per pose and then copied. */
class Sprite {
  private c: CanvasRenderingContext2D;
  private pen: Pen;
  private ready: boolean[];
  constructor(
    private figure: Figure,
    private frames: number,
    private scale: number,
    fade: number,
  ) {
    this.c = document.createElement("canvas").getContext("2d")!;
    this.c.canvas.width = this.cellW * frames;
    this.c.canvas.height = Math.ceil(CELL.h * scale);
    this.pen = new Pen(this.c, fade);
    this.ready = Array(frames).fill(false);
  }
  private get cellW() {
    return Math.ceil(CELL.w * this.scale);
  }

  draw(to: CanvasRenderingContext2D, phase: number, mayBuild: boolean) {
    let i = Math.floor((((phase % 1) + 1) % 1) * this.frames);
    if (!this.ready[i]) {
      const near = this.nearest(i);
      if (mayBuild || near < 0) this.build(i);
      else i = near;
    }
    const w = this.cellW;
    const h = this.c.canvas.height;
    to.drawImage(this.c.canvas, i * w, 0, w, h, -CELL.w / 2, -CELL.ground, w / this.scale, h / this.scale);
  }
  private nearest(i: number) {
    for (let d = 1; d <= this.frames / 2; d++) {
      const before = (i - d + this.frames) % this.frames;
      const after = (i + d) % this.frames;
      if (this.ready[before]) return before;
      if (this.ready[after]) return after;
    }
    return -1;
  }
  private build(i: number) {
    const { c, scale: s } = this;
    c.save();
    c.beginPath();
    c.rect(i * this.cellW, 0, this.cellW, c.canvas.height);
    c.clip();
    c.setTransform(s, 0, 0, s, i * this.cellW + (CELL.w / 2) * s, CELL.ground * s);
    drawFigure(this.pen, this.figure, i / this.frames);
    c.restore();
    this.ready[i] = true;
  }
}

type Walker = { figure: Figure; layer: number; x: number; dist: number; speed: number };
export type Stopped = { name: string; going: string; x: number; y: number };

/** Repeatable pseudo-random numbers, so the crowd looks the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Runs the crowd on two canvases: walkers behind the portrait, and a blurred passer-by in front of it. */
export class Crowd {
  private back: CanvasRenderingContext2D;
  private front: CanvasRenderingContext2D;
  private buffer: CanvasRenderingContext2D;
  private frontPen: Pen;
  private sprites = new Map<string, Sprite>();
  private walkers: Walker[] = [];
  private w = 0;
  private h = 0;
  private dpr = 1;
  private frame = 0;
  private last = 0;
  private pointer: { x: number; y: number } | null = null;
  private stopped: Walker | null = null;
  private passer = { x: 0, dist: 0, wait: 2.5, index: 0 };

  constructor(
    back: HTMLCanvasElement,
    front: HTMLCanvasElement,
    private onStop: (s: Stopped | null) => void,
  ) {
    this.back = back.getContext("2d")!;
    this.front = front.getContext("2d")!;
    this.buffer = document.createElement("canvas").getContext("2d")!;
    this.frontPen = new Pen(this.buffer, 0.3);
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    const changed = w !== this.w || h !== this.h;
    if (h !== this.h) this.sprites.clear();
    this.w = w;
    this.h = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.back.canvas.width = Math.round(w * this.dpr);
    this.back.canvas.height = Math.round(h * this.dpr);
    // The front canvas is deliberately tiny: stretching it back up is most of the blur.
    for (const c of [this.front.canvas, this.buffer.canvas]) {
      c.width = Math.round(w * 0.2);
      c.height = Math.round(h * 0.2);
    }
    if (changed) this.populate();
    this.draw();
  }

  private scale(layer: number) {
    return (this.h * LAYERS[layer].size) / FIGURE_HEIGHT;
  }
  private margin(layer: number) {
    return 130 * this.scale(layer);
  }

  private populate() {
    const rand = seeded(20);
    this.stop(null);
    this.walkers = LAYERS.flatMap((l, layer) => {
      const span = this.w + this.margin(layer) * 2;
      const count = Math.max(3, Math.floor(span / (this.h * l.size * l.gap)));
      const step = span / count;
      return Array.from({ length: count }, (_, i) => ({
        // Offsetting each layer keeps the same person from showing up twice side by side.
        figure: PEOPLE[(i * 4 + layer * 6) % PEOPLE.length],
        layer,
        x: -this.margin(layer) + step * (i + 0.5 + (rand() - 0.5) * 0.3),
        dist: rand() * CYCLE,
        speed: 1,
      }));
    });
    this.passer.x = -this.h;
  }

  point(p: { x: number; y: number } | null) {
    this.pointer = p;
  }

  start() {
    if (this.frame) return;
    this.last = performance.now();
    const tick = (now: number) => {
      this.frame = requestAnimationFrame(tick);
      const dt = Math.min((now - this.last) / 1000, 0.05);
      this.last = now;
      this.step(dt);
      this.draw();
    };
    this.frame = requestAnimationFrame(tick);
  }
  pause() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private box(w: Walker) {
    const s = this.scale(w.layer) * (w.figure.height ?? 1);
    const ground = this.h * LAYERS[w.layer].ground;
    return { x: w.x, half: 42 * s, top: ground - 315 * s, ground };
  }

  /** The front-most person under the pointer; within a row, whoever has already stopped keeps priority. */
  private under(p: { x: number; y: number }) {
    const hit = (w: Walker) => {
      const b = this.box(w);
      return Math.abs(p.x - b.x) < b.half && p.y > b.top && p.y < b.ground;
    };
    // Nearest row first, never the faint one at the back.
    for (let layer = LAYERS.length - 1; layer > 0; layer--) {
      if (this.stopped?.layer === layer && hit(this.stopped)) return this.stopped;
      const found = this.walkers.find((w) => w.layer === layer && hit(w));
      if (found) return found;
    }
    return null;
  }

  private stop(w: Walker | null) {
    if (w === this.stopped) return;
    this.stopped = w;
    if (!w) return this.onStop(null);
    const b = this.box(w);
    this.onStop({ name: w.figure.name, going: w.figure.going, x: b.x, y: b.top });
  }

  private step(dt: number) {
    this.stop(this.pointer ? this.under(this.pointer) : null);
    for (const w of this.walkers) {
      const l = LAYERS[w.layer];
      const s = this.scale(w.layer);
      if (w === this.stopped) w.speed = 0;
      else w.speed += (1 - w.speed) * Math.min(1, dt * 5);
      const units = CYCLE * l.pace * w.speed * dt;
      w.dist += units / (w.figure.height ?? 1);
      w.x += units * s * l.dir;
      const m = this.margin(w.layer);
      const span = this.w + m * 2;
      if (l.dir > 0 && w.x > this.w + m) w.x -= span;
      if (l.dir < 0 && w.x < -m) w.x += span;
    }

    const p = this.passer;
    if (p.wait > 0) {
      p.wait -= dt;
      if (p.wait <= 0) p.x = this.w + this.h * 0.5;
      return;
    }
    const units = CYCLE * 1.5 * dt;
    p.dist += units;
    p.x -= units * ((this.h * 1.15) / FIGURE_HEIGHT) * 1.3;
    if (p.x < -this.h * 0.5) {
      p.wait = 7;
      p.index = (p.index + 4) % PEOPLE.length;
    }
  }

  private sprite(w: Walker) {
    const key = `${w.layer}:${w.figure.name}`;
    let s = this.sprites.get(key);
    if (!s) {
      const l = LAYERS[w.layer];
      s = new Sprite(w.figure, l.frames, this.scale(w.layer) * Math.min(this.dpr, l.density), l.fade);
      this.sprites.set(key, s);
    }
    return s;
  }

  draw() {
    const deadline = performance.now() + BUILD_MS;
    const c = this.back;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    for (const w of this.walkers) {
      const l = LAYERS[w.layer];
      const s = this.scale(w.layer) * this.dpr;
      c.setTransform(s * l.dir, 0, 0, s, w.x * this.dpr, this.h * l.ground * this.dpr);
      this.sprite(w).draw(c, w.dist / CYCLE, performance.now() < deadline);
    }
    this.drawPasser();
  }

  private drawPasser() {
    const { front, buffer: b, passer: p } = this;
    front.setTransform(1, 0, 0, 1, 0, 0);
    front.globalAlpha = 1;
    front.clearRect(0, 0, front.canvas.width, front.canvas.height);
    if (p.wait > 0) return;
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, b.canvas.width, b.canvas.height);
    const k = b.canvas.width / this.w;
    const s = ((this.h * 1.15) / FIGURE_HEIGHT) * k;
    b.setTransform(-s, 0, 0, s, p.x * k, this.h * 1.24 * k);
    drawFigure(this.frontPen, PEOPLE[p.index], p.dist / CYCLE);
    // Smear sideways: a running average of offset copies.
    const reach = this.h * 0.11 * k;
    for (let i = 0; i < 9; i++) {
      front.globalAlpha = 1 / (i + 1);
      front.drawImage(b.canvas, ((i - 4) / 4) * reach, 0);
    }
  }
}
