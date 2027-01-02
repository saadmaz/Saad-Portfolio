import { cast, FULL_HEIGHT, PEOPLE, type Person } from "./people";
import { drawStrip, type Strip } from "./stride";
import { StripMaker } from "./strips";

type Row = {
  /** Height compared with the visitor in the middle. */
  size: number;
  /** How dark the ink is; distance washes it out towards the white page. */
  ink: number;
  /** Distance covered per second, and room per person, in visitor heights. */
  pace: number;
  gap: number;
  /** Sideways motion blur, as a share of the drawing's width. */
  smear?: number;
  /** Sharpest useful pixel density. Faint and blurred rows look the same with less. */
  density: number;
  /** Leg positions to prepare. */
  poses: number;
};

// Back to front. The last row rushes past the camera, in front of the visitor.
const ROWS: Row[] = [
  { size: 0.55, ink: 0.2, pace: 0.6, gap: 0.12, density: 1, poses: 4 },
  { size: 0.67, ink: 0.34, pace: 0.85, gap: 0.16, density: 1, poses: 4 },
  { size: 0.81, ink: 0.58, pace: 1.2, gap: 0.23, density: 1.25, poses: 5 },
  { size: 0.96, ink: 1, pace: 1.7, gap: 0.4, density: 2, poses: 7 },
  { size: 1.35, ink: 0.9, pace: 3.4, gap: 2.4, smear: 0.09, density: 0.6, poses: 5 },
];
const RUSH = ROWS.length - 1;
/** Visitor height and ground line, as a share of the stage height. */
export const VISITOR = 0.86;
const GROUND = 0.99;
/** Ground covered by one step, in figure heights. */
const STEP = 0.6;
const SLOW = 0.07;

type Walker = { person: Person; row: number; x: number; dir: 1 | -1; pace: number; phase: number };
/** Repeatable pseudo-random numbers, so the crowd looks the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Runs the crowd on two canvases, one behind the visitor and one in front. */
export class Crowd {
  private back: CanvasRenderingContext2D;
  private front: CanvasRenderingContext2D;
  private maker: StripMaker | null = null;
  private strips = new Map<string, Strip>();
  /** When each row was finished; a row walks on together, never one person at a time. */
  private rowReady: (number | undefined)[] = [];
  private walkers: Walker[] = [];
  private rand = seeded(20);
  private w = 0;
  private h = 0;
  private dpr = 1;
  private frame = 0;
  private last = 0;
  private time = 1;
  private slow = false;

  constructor(
    back: HTMLCanvasElement,
    front: HTMLCanvasElement,
    private onReady: () => void,
  ) {
    this.back = back.getContext("2d")!;
    this.front = front.getContext("2d")!;
  }

  /** Starts preparing the drawings at the size this stage needs. `onReady` fires with the first full row. */
  load(sheetUrl: string) {
    if (this.maker) return;
    this.maker = new StripMaker(sheetUrl, (key, strip) => {
      this.strips.set(key, strip);
      const row = Number(key[0]);
      if (this.rowReady[row] === undefined && PEOPLE.every((p) => this.strips.has(`${row}:${p.name}`))) {
        const first = this.rowReady.every((t) => t === undefined);
        this.rowReady[row] = performance.now();
        if (first) this.onReady();
      }
      if (!this.frame) this.draw();
    });
    this.prepare();
  }

  private prepare() {
    if (!this.maker || !this.h) return;
    // The sharp front row first, then back into the distance, and the blurred passers-by last.
    // Finished drawings from the last size stand in until these replace them.
    const order = [...ROWS.keys()].sort((a, b) => Number(a === RUSH) - Number(b === RUSH) || b - a);
    const specs = order.flatMap((row) => {
      const { density, ink, smear, poses } = ROWS[row];
      const scale = (this.tall(row) / FULL_HEIGHT) * Math.min(this.dpr, density);
      return PEOPLE.map(({ name, frame, axis }) => ({
        key: `${row}:${name}`,
        spec: { frame, axis, scale, ink, smear, poses },
      }));
    });
    this.maker.make(specs);
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resized = h !== this.h || dpr !== this.dpr;
    const changed = w !== this.w || h !== this.h;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    for (const { canvas } of [this.back, this.front]) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    if (changed) this.populate();
    if (resized) this.prepare();
    this.draw();
  }

  /** Height of the tallest person in a row, in CSS pixels. */
  private tall(row: number) {
    return this.h * VISITOR * ROWS[row].size;
  }

  private populate() {
    this.rand = seeded(20);
    const { rand } = this;
    this.walkers = ROWS.flatMap((r, row) => {
      const count = Math.max(1, Math.round(this.w / (this.h * VISITOR * r.gap)));
      return Array.from({ length: count }, (_, i) => ({
        person: cast(row, i),
        row,
        x: ((i + 0.1 + rand() * 0.8) / count) * this.w,
        dir: rand() < 0.5 ? (-1 as const) : (1 as const),
        pace: r.pace * (0.8 + rand() * 0.5),
        phase: rand() * Math.PI,
      }));
    });
  }

  /** Pointing at the visitor slows the world around them. */
  point(p: { x: number; y: number } | null) {
    return (this.slow =
      !!p && Math.abs(p.x - this.w / 2) < this.h * 0.16 && p.y > this.h * (GROUND - VISITOR));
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
  destroy() {
    this.pause();
    this.maker?.stop();
  }

  private step(dt: number) {
    this.time += ((this.slow ? SLOW : 1) - this.time) * (1 - Math.exp(-6 * dt));
    for (const w of this.walkers) {
      const tall = this.tall(w.row);
      const moved = w.pace * this.h * VISITOR * dt * this.time;
      w.x += moved * w.dir;
      w.phase += (moved / (tall * STEP)) * Math.PI;
      const m = tall * 0.45;
      if (w.dir > 0 ? w.x > this.w + m : w.x < -m) {
        w.x = w.dir > 0 ? -m : this.w + m;
        w.person = this.next(w);
      }
    }
  }

  /** Someone who isn't already in this row, so the same faces don't keep coming round. */
  private next({ row, person }: Walker) {
    const here = new Set(this.walkers.filter((w) => w.row === row).map((w) => w.person));
    const free = PEOPLE.filter((p) => !here.has(p));
    return free.length ? free[Math.floor(this.rand() * free.length)] : person;
  }

  draw() {
    if (!this.w || !this.strips.size) return;
    for (const c of [this.back, this.front]) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    }
    for (const w of this.walkers) {
      if (w.row < RUSH) this.drawWalker(this.back, w);
      // A blur only makes sense in motion, so a still crowd goes without.
      else if (this.frame) this.drawWalker(this.front, w);
    }
  }

  private drawWalker(c: CanvasRenderingContext2D, w: Walker) {
    const strip = this.strips.get(`${w.row}:${w.person.name}`);
    const ready = this.rowReady[w.row];
    if (!strip || ready === undefined) return;
    // Rows that finish later fade in behind the first.
    c.globalAlpha = this.frame ? Math.min(1, (performance.now() - ready) / 500) : 1;
    // Everyone's eye level lines up, so people further back stand higher up the page.
    const ground = this.h * (GROUND - VISITOR * 0.95 * (1 - ROWS[w.row].size));
    const rise = (1 - Math.abs(Math.cos(w.phase))) * this.tall(w.row) * 0.015;
    const s = (((this.tall(w.row) * w.person.frame[3]) / FULL_HEIGHT) * this.dpr) / strip.height;
    c.setTransform(s * w.dir, 0, 0, s, w.x * this.dpr, (ground - rise) * this.dpr);
    drawStrip(c, strip, w.phase);
  }
}
