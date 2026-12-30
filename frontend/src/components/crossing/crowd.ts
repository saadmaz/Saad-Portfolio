import { cast, FULL_HEIGHT, PEOPLE, type Person } from "./people";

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
};

// Back to front. The last row rushes past the camera, in front of the visitor.
const ROWS: Row[] = [
  { size: 0.55, ink: 0.2, pace: 0.6, gap: 0.12, density: 1 },
  { size: 0.67, ink: 0.34, pace: 0.85, gap: 0.16, density: 1 },
  { size: 0.81, ink: 0.58, pace: 1.2, gap: 0.23, density: 1.25 },
  { size: 0.96, ink: 1, pace: 1.7, gap: 0.4, density: 2 },
  { size: 1.35, ink: 0.9, pace: 3.4, gap: 2.4, smear: 0.09, density: 0.6 },
];
const RUSH = ROWS.length - 1;
/** Visitor height and ground line, as a share of the stage height. */
const VISITOR = 0.92;
const GROUND = 0.99;
/** Share of a drawing above the hips, and ground covered by one step, in figure heights. */
const HIPS = 0.53;
const STEP = 0.6;
const SLOW = 0.07;
/** Leg positions drawn per person, from closed to open, and the time a frame may spend drawing new ones. */
const POSES = 7;
const BUILD_MS = 4;

type Walker = { person: Person; row: number; x: number; dir: 1 | -1; pace: number; phase: number };
type Sprite = {
  image: HTMLCanvasElement;
  axis: number;
  scale: number;
  hips: number;
  legs: HTMLCanvasElement[];
};

/** How wide the feet are apart in a given pose, from 0.4 to the full stride of the drawing. */
const openness = (pose: number) => 0.4 + (0.6 * pose) / (POSES - 1);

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
  private sheet: HTMLImageElement | null = null;
  private sprites = new Map<string, Sprite>();
  private walkers: Walker[] = [];
  private rand = seeded(20);
  private w = 0;
  private h = 0;
  private dpr = 1;
  private frame = 0;
  private last = 0;
  private time = 1;
  private slow = false;
  private deadline = 0;

  constructor(back: HTMLCanvasElement, front: HTMLCanvasElement) {
    this.back = back.getContext("2d")!;
    this.front = front.getContext("2d")!;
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
    for (const { canvas } of [this.back, this.front]) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    if (changed) this.populate();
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
    this.slow = !!p && Math.abs(p.x - this.w / 2) < this.h * 0.16 && p.y > this.h * (GROUND - VISITOR);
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

  /** A person at the exact size their row needs, washed out for distance but still solid. */
  private sprite({ person, row }: Walker) {
    const key = `${row}:${person.name}`;
    let sprite = this.sprites.get(key);
    if (!sprite) {
      const { ink, smear = 0, density } = ROWS[row];
      const [x, y, w, h] = person.frame;
      const scale = Math.min(this.dpr, density);
      const s = (this.tall(row) / FULL_HEIGHT) * scale;
      const reach = w * s * smear;
      const image = document.createElement("canvas");
      image.width = Math.ceil(w * s + reach * 2);
      image.height = Math.ceil(h * s);
      const c = image.getContext("2d")!;
      c.imageSmoothingQuality = "high";
      // Motion blur is a running average of copies, each nudged sideways.
      const copies = smear ? 20 : 1;
      for (let i = 0; i < copies; i++) {
        c.globalAlpha = 1 / (i + 1);
        c.drawImage(this.sheet!, x, y, w, h, (reach * 2 * (i + 0.5)) / copies, 0, w * s, h * s);
      }
      c.globalAlpha = 1 - ink;
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = "#fff";
      c.fillRect(0, 0, image.width, image.height);
      const hips = Math.round(image.height * HIPS);
      sprite = { image, axis: reach + w * s * person.axis, scale, hips, legs: [] };
      this.sprites.set(key, sprite);
    }
    return sprite;
  }

  draw() {
    if (!this.sheet || !this.w) return;
    this.deadline = performance.now() + BUILD_MS;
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

  /**
   * Each person is a single drawing in mid-stride. Narrowing it from the hips down, more towards the feet,
   * brings the legs together and apart again, which reads as walking. Every position is drawn once, a line
   * of pixels at a time so edges stay smooth, and then reused.
   */
  private legs(sprite: Sprite, pose: number) {
    const { image, axis, hips, legs } = sprite;
    if (legs[pose]) return legs[pose];
    if (performance.now() > this.deadline) {
      const near = legs.reduce(
        (best, _, i) => (Math.abs(i - pose) < Math.abs(best - pose) ? i : best),
        Infinity,
      );
      if (near < Infinity) return legs[near];
    }
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height - hips;
    const c = canvas.getContext("2d")!;
    const closed = 1 - openness(pose);
    for (let y = 0; y < canvas.height; y++) {
      const squeeze = 1 - closed * (y / canvas.height) ** 0.8;
      c.drawImage(image, 0, hips + y, image.width, 1, axis * (1 - squeeze), y, image.width * squeeze, 1);
    }
    return (legs[pose] = canvas);
  }

  private drawWalker(c: CanvasRenderingContext2D, w: Walker) {
    const sprite = this.sprite(w);
    const { image, axis, hips } = sprite;
    const pose = Math.round(Math.abs(Math.cos(w.phase)) * (POSES - 1));
    // Everyone's eye level lines up, so people further back stand higher up the page.
    const ground = this.h * (GROUND - VISITOR * 0.95 * (1 - ROWS[w.row].size));
    const rise = (1 - Math.abs(Math.cos(w.phase))) * this.tall(w.row) * 0.015;
    const s = this.dpr / sprite.scale;
    c.setTransform(s * w.dir, 0, 0, s, w.x * this.dpr, (ground - rise) * this.dpr);
    c.drawImage(this.legs(sprite, pose), -axis, hips - image.height);
    // One shared line of pixels hides the join.
    c.drawImage(image, 0, 0, image.width, hips + 1, -axis, -image.height, image.width, hips + 1);
  }
}
