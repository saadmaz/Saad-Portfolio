import Matter from "matter-js";

const { Bodies, Body, Composite, Constraint, Engine, Query, Sleeping } = Matter;
const WALL = 200;
const STEP = 1000 / 60;

/** The physics behind the Toolbox: square tiles that fall, stack, and can be picked up and thrown. */
export class Pile {
  private engine = Engine.create({ enableSleeping: true });
  private walls: Matter.Body[] = [];
  private bodies: (Matter.Body | null)[];
  private grip: Matter.Constraint | null = null;
  private timers: number[] = [];
  private frame = 0;
  private last = 0;
  private owed = 0;

  constructor(
    private count: number,
    private tile: number,
    private w: number,
    private h: number,
    private place: (i: number, x: number, y: number, angle: number) => void,
  ) {
    this.bodies = Array(count).fill(null);
    // The sides reach far above the stage so nothing thrown upwards is lost.
    const options = { isStatic: true, friction: 0.6 };
    this.walls = [
      Bodies.rectangle(w / 2, h + WALL / 2, w + WALL * 2, WALL, options),
      Bodies.rectangle(-WALL / 2, h / 2 - 1500, WALL, h + 4000, options),
      Bodies.rectangle(w + WALL / 2, h / 2 - 1500, WALL, h + 4000, options),
      Bodies.rectangle(w / 2, -1200, w + WALL * 2, WALL, options),
    ];
    Composite.add(this.engine.world, this.walls);
  }

  private add(i: number, x: number, y: number, angle: number, velocity: { x: number; y: number }) {
    const body = Bodies.rectangle(x, y, this.tile, this.tile, {
      chamfer: { radius: this.tile * 0.24 },
      restitution: 0.32,
      friction: 0.45,
      frictionAir: 0.008,
      density: 0.002,
      angle,
    });
    Body.setVelocity(body, velocity);
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.25);
    this.bodies[i] = body;
    Composite.add(this.engine.world, body);
    this.wake();
  }

  /** Tiles tumble out of the toolbox one after another. */
  pour(from: { x: number; y: number }) {
    for (let i = 0; i < this.count; i++) {
      this.timers.push(
        window.setTimeout(() => {
          const reach = Math.max(4, this.w / 90);
          this.add(i, from.x, from.y, Math.random() * 6, {
            x: reach * (0.15 + Math.random() * 1.15),
            y: Math.random() * 3,
          });
        }, i * 65),
      );
    }
  }

  /** Lets go of tiles that are already on show, each with a small shove. */
  drop(from: { x: number; y: number }[]) {
    from.forEach((p, i) =>
      this.add(i, p.x, p.y, 0, { x: (Math.random() - 0.5) * 9, y: -2 - Math.random() * 7 }),
    );
  }

  grab(p: { x: number; y: number }) {
    const live = this.bodies.filter((b): b is Matter.Body => !!b);
    const body = Query.point(live, p)[0];
    if (!body) return false;
    live.forEach((b) => Sleeping.set(b, false));
    this.grip = Constraint.create({
      pointA: { ...p },
      bodyB: body,
      pointB: { x: p.x - body.position.x, y: p.y - body.position.y },
      length: 0,
      stiffness: 0.12,
      damping: 0.08,
    });
    Composite.add(this.engine.world, this.grip);
    this.wake();
    return true;
  }
  move(p: { x: number; y: number }) {
    if (!this.grip) return;
    const edge = this.tile * 0.4;
    this.grip.pointA = {
      x: Math.min(this.w - edge, Math.max(edge, p.x)),
      y: Math.min(this.h - edge, p.y),
    };
    this.wake();
  }
  release() {
    if (!this.grip) return;
    Composite.remove(this.engine.world, this.grip);
    this.grip = null;
  }
  /** A tap sends the tile, and whatever leans on it, hopping. */
  hop(p: { x: number; y: number }) {
    for (const b of this.bodies) {
      if (!b) continue;
      const away = Math.hypot(b.position.x - p.x, b.position.y - p.y);
      if (away > this.tile * 2) continue;
      Sleeping.set(b, false);
      const push = 1 - away / (this.tile * 2.4);
      Body.setVelocity(b, { x: ((b.position.x - p.x) / this.tile) * 6 * push, y: -15 * push });
      Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.3);
    }
    this.wake();
  }

  /** Runs until everything has settled, so an untouched pile costs nothing. */
  private wake() {
    if (this.frame) return;
    this.last = performance.now();
    const tick = (now: number) => {
      this.owed = Math.min(this.owed + now - this.last, STEP * 3);
      this.last = now;
      for (; this.owed >= STEP; this.owed -= STEP) Engine.update(this.engine, STEP);
      let moving = !!this.grip;
      this.bodies.forEach((b, i) => {
        if (!b) return;
        if (!b.isSleeping) moving = true;
        this.place(i, b.position.x, b.position.y, b.angle);
      });
      this.frame = moving ? requestAnimationFrame(tick) : 0;
    };
    this.frame = requestAnimationFrame(tick);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.timers.forEach((t) => window.clearTimeout(t));
    Engine.clear(this.engine);
    Composite.clear(this.engine.world, false);
  }
}
