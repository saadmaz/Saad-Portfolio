import { useEffect, useRef } from "react";
import { waveY, type Point } from "@/lib/journey";
import { spinWheels } from "./spinWheels";
import { TukTuk } from "./TukTuk";

const WIDTH = 92;
const HEIGHT = (WIDTH * 94) / 128;
/** Parked just short of the logo, clear of its circle. */
const PARK = 104;

/**
 * A tuk-tuk that drives along the experience wave to whichever company is chosen. `points` are in the
 * curve's own units: `total` wide and 100 tall, stretched over the parent.
 */
export function WaveRide({
  points,
  total,
  stop,
  onArrive,
}: {
  points: Point[];
  total: number;
  /** Company to drive to; null keeps it waiting off the left edge. */
  stop: number | null;
  onArrive: (stop: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const ride = useRef({ x: -WIDTH, driven: 0, facing: 1 });
  const arrive = useRef(onArrive);
  arrive.current = onArrive;

  useEffect(() => {
    const el = box.current;
    const road = el?.parentElement;
    if (!el || !road || !svg.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = ride.current;
    const target = () => (stop === null ? -WIDTH : (points[stop + 1].x / total) * road.clientWidth - PARK);
    const y = (x: number) => (waveY(points, (x / road.clientWidth) * total) / 100) * road.clientHeight;
    const place = (bump: number) => {
      const angle = Math.atan2(y(r.x + 24) - y(r.x - 24), 48);
      el.style.transform = `translate(${r.x - WIDTH / 2}px, ${y(r.x) - HEIGHT + 3 - bump}px) rotate(${angle}rad) scaleX(${r.facing})`;
      spinWheels(svg.current!, r.driven, WIDTH);
    };

    let frame = 0;
    let last = performance.now();
    let speed = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const left = target() - r.x;
      // Pull away gently, then brake into the stop. Longer trips go faster.
      const wanted = Math.min(Math.abs(left) * 3.2 + 12, 720);
      speed += (wanted - speed) * Math.min(1, dt * (wanted > speed ? 3 : 14));
      const moved = Math.min(Math.abs(left), speed * dt);
      if (Math.abs(left) > 2) r.facing = Math.sign(left);
      r.x += Math.sign(left) * moved;
      r.driven += moved;
      const done = Math.abs(target() - r.x) < 0.5;
      place(done ? 0 : Math.abs(Math.sin(r.driven / 17)) * Math.min(2.5, speed / 120));
      if (!done) frame = requestAnimationFrame(tick);
      else {
        r.facing = 1;
        place(0);
        if (stop !== null) arrive.current(stop);
      }
    };
    if (still) {
      r.x = target();
      place(0);
    } else frame = requestAnimationFrame(tick);
    // Stay parked at the same company when the road changes size.
    let width = road.clientWidth;
    const size = new ResizeObserver(() => {
      if (road.clientWidth === width) return;
      width = road.clientWidth;
      r.x = target();
      place(0);
    });
    size.observe(road);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
    };
  }, [points, total, stop]);

  return (
    <div
      ref={box}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 origin-bottom"
      style={{ width: WIDTH, height: HEIGHT, transform: `translateX(${-WIDTH * 2}px)` }}
    >
      <TukTuk ref={svg} className="size-full overflow-visible drop-shadow-[0_10px_14px_rgb(0_0_0/0.55)]" />
      {/* Headlight. */}
      <span className="absolute left-[92%] top-[42%] h-[70%] w-[90%] origin-left bg-[linear-gradient(90deg,rgb(255_190_130/0.4),transparent)] [clip-path:polygon(0_22%,100%_0,100%_100%,0_44%)]" />
    </div>
  );
}
