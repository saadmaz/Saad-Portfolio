import { cast, FULL_HEIGHT, type Person } from "./people";

type Row = {
  /** Figure height and ground line, as a share of the stage height. */
  size: number;
  ground: number;
  /** How far the ink is washed out towards the white page. */
  fade: number;
  dir: 1 | -1;
  /** Distance between people, and distance covered per second, in figure heights. */
  gap: number;
  pace: number;
};

// Back to front.
const ROWS: Row[] = [
  { size: 0.6, ground: 0.83, fade: 0.8, dir: 1, gap: 0.5, pace: 0.13 },
  { size: 0.74, ground: 0.905, fade: 0.55, dir: -1, gap: 0.64, pace: 0.17 },
  { size: 0.9, ground: 0.985, fade: 0, dir: 1, gap: 0.82, pace: 0.21 },
];
/** Steps per figure height walked; each step is one rise and fall. */
const STEPS = 2.6;

type Walker = { person: Person; row: number; x: number; walked: number; speed: number };
export type Stopped = { name: string; going: string; x: number; y: number };

/** Repeatable pseudo-random numbers, so the crowd looks the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Runs the crowd on one canvas, which sits behind the visitor. */
export class Crowd {
  private c: CanvasRenderingContext2D;
  private sheet: HTMLImageElement | null = null;
  private sprites = new Map<string, HTMLCanvasElement>();
  private walkers: Walker[] = [];
  private w = 0;
  private h = 0;
  private dpr = 1;
  private frame = 0;
  private last = 0;
  private pointer: { x: number; y: number } | null = null;
  private stopped: Walker | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    private onStop: (s: Stopped | null) => void,
  ) {
    this.c = canvas.getContext("2d")!;
  }

  /** Hands over the decoded sheet of drawings; until then the stage stays empty. */
  show(sheet: HTMLImageElement) {
    this.sheet = sheet;
    this.draw();
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (h !== this.h || dpr !== this.dpr) this.sprites.clear();
    const changed = w !== this.w || h !== this.h;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.c.canvas.width = Math.round(w * dpr);
    this.c.canvas.height = Math.round(h * dpr);
    if (changed) this.populate();
    this.draw();
  }

  /** Height of the tallest person in a row, in CSS pixels. */
  private tall(row: number) {
    return this.h * ROWS[row].size;
  }
  private margin(row: number) {
    return this.tall(row) * 0.4;
  }

  private populate() {
    const rand = seeded(20);
    this.stop(null);
    this.walkers = ROWS.flatMap((r, row) => {
      const span = this.w + this.margin(row) * 2;
      const count = Math.max(3, Math.round(span / (this.tall(row) * r.gap)));
      const step = span / count;
      return Array.from({ length: count }, (_, i) => ({
        person: cast(row, i),
        row,
        x: -this.margin(row) + step * (i + 0.5 + (rand() - 0.5) * 0.25),
        walked: rand(),
        speed: 1,
      }));
    });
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
      if (!this.sheet) return;
      this.step(dt);
      this.draw();
    };
    this.frame = requestAnimationFrame(tick);
  }
  pause() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private box({ person, row, x }: Walker) {
    const s = this.tall(row) / FULL_HEIGHT;
    const ground = this.h * ROWS[row].ground;
    return { x, half: person.frame[2] * s * 0.34, top: ground - person.frame[3] * s, ground };
  }

  /** The front-most person under the pointer; within a row, whoever has already stopped keeps priority. */
  private under(p: { x: number; y: number }) {
    const hit = (w: Walker) => {
      const b = this.box(w);
      return Math.abs(p.x - b.x) < b.half && p.y > b.top && p.y < b.ground;
    };
    // Nearest row first, never the faint one at the back.
    for (let row = ROWS.length - 1; row > 0; row--) {
      if (this.stopped?.row === row && hit(this.stopped)) return this.stopped;
      const found = this.walkers.find((w) => w.row === row && hit(w));
      if (found) return found;
    }
    return null;
  }

  private stop(w: Walker | null) {
    if (w === this.stopped) return;
    this.stopped = w;
    if (!w) return this.onStop(null);
    const b = this.box(w);
    this.onStop({ name: w.person.name, going: w.person.going, x: b.x, y: b.top });
  }

  private step(dt: number) {
    this.stop(this.pointer ? this.under(this.pointer) : null);
    for (const w of this.walkers) {
      const { dir, pace } = ROWS[w.row];
      if (w === this.stopped) w.speed = 0;
      else w.speed += (1 - w.speed) * Math.min(1, dt * 5);
      const moved = pace * w.speed * dt;
      w.walked += moved;
      w.x += moved * this.tall(w.row) * dir;
      const m = this.margin(w.row);
      const span = this.w + m * 2;
      if (dir > 0 && w.x > this.w + m) w.x -= span;
      if (dir < 0 && w.x < -m) w.x += span;
    }
  }

  /** A person at the exact size their row needs, washed out for distance but still solid. */
  private sprite({ person, row }: Walker) {
    const key = `${row}:${person.name}`;
    let sprite = this.sprites.get(key);
    if (!sprite) {
      const [x, y, w, h] = person.frame;
      const s = (this.tall(row) / FULL_HEIGHT) * this.dpr;
      sprite = document.createElement("canvas");
      sprite.width = Math.ceil(w * s);
      sprite.height = Math.ceil(h * s);
      const c = sprite.getContext("2d")!;
      c.imageSmoothingQuality = "high";
      c.drawImage(this.sheet!, x, y, w, h, 0, 0, sprite.width, sprite.height);
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = `rgb(255 255 255 / ${ROWS[row].fade})`;
      c.fillRect(0, 0, sprite.width, sprite.height);
      this.sprites.set(key, sprite);
    }
    return sprite;
  }

  draw() {
    if (!this.sheet || !this.w) return;
    const { c } = this;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    for (const w of this.walkers) {
      const { dir, ground } = ROWS[w.row];
      const sprite = this.sprite(w);
      const step = w.walked * STEPS * Math.PI;
      const rise = Math.abs(Math.sin(step)) * 0.016 * w.speed * this.tall(w.row);
      c.setTransform(dir, 0, 0, 1, w.x * this.dpr, (this.h * ground - rise) * this.dpr);
      c.rotate(Math.sin(step) * 0.012 * w.speed);
      c.drawImage(sprite, -sprite.width / 2, -sprite.height);
    }
  }
}
