import { useEffect, useRef } from "react";
import { buildStrip, drawStrip, type Strip } from "@/components/crossing/stride";
import { makeCanvas } from "@/components/crossing/strips";
import riderUrl from "@/assets/rider-ink.webp";

/** Where they pace between when nobody calls: two spots, each with some give (0–1 across the scene). */
const PACE = [
  [0.14, 0.12],
  [0.46, 0.12],
] as const;

/**
 * The delivery rider from the homepage crowd, pacing about. They walk towards `to` (0–1 across the scene, or
 * beyond it to leave) when it is set, and otherwise wander, change their mind and turn back.
 */
export function Courier({
  to,
  from = 0.3,
  pace = PACE,
  hurry = 0.95,
  errand,
  onArrive,
}: {
  to: number | null;
  from?: number;
  pace?: readonly (readonly [number, number])[];
  /** Speed when called, in body heights per second. */
  hurry?: number;
  /** What they are called for; a new one reports arriving again even if they are already there. */
  errand?: string;
  /** Reached `to`. Called once for each new `to` or `errand`. */
  onArrive?: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const goal = useRef(to);
  const now = useRef({ from, pace, hurry, onArrive });
  const told = useRef(false);
  useEffect(() => {
    goal.current = to;
    told.current = false;
  }, [to, errand]);
  useEffect(() => {
    now.current = { from, pace, hurry, onArrive };
  });

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const art = new Image();
    let rider: Strip | null = null;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let x = now.current.from;
    let dir = 1;
    let speed = 0;
    let phase = Math.PI / 2;
    let wander = now.current.pace[1][0];
    let rest = 0;
    let frame = 0;
    let last = performance.now();

    const draw = () => {
      if (!rider) return;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, el.width, el.height);
      const rise = (1 - Math.abs(Math.cos(phase))) * rider.height * 0.012;
      c.setTransform(dir, 0, 0, 1, x * el.width, el.height - rise);
      drawStrip(c, rider, phase);
    };
    const build = () => {
      if (!art.naturalWidth || !el.clientHeight) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      const { naturalWidth: aw, naturalHeight: ah } = art;
      const scale = (h * 0.94 * dpr) / ah;
      rider = buildStrip(art, { frame: [0, 0, aw, ah], scale, axis: 0.5, poses: 7 }, makeCanvas);
      if (still) phase = 0;
      draw();
    };
    const tick = (t: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (!rider) return;
      const called = goal.current !== null;
      if (called) rest = 0;
      const left = (goal.current ?? wander) - x;
      const there = Math.abs(left) * w < 6;
      if (there && !called) {
        // Stop, look the other way, then try somewhere else.
        rest += dt;
        if (rest > 0.9 && rest - dt <= 0.9) dir = -dir;
        if (rest > 2) {
          const [a, b] = now.current.pace;
          const [spot, give] = x > (a[0] + b[0]) / 2 + a[1] / 2 ? a : b;
          wander = spot + Math.random() * give;
          rest = 0;
        }
      }
      if (there && called && !told.current) {
        told.current = true;
        now.current.onArrive?.();
      }
      const top = called ? now.current.hurry : 0.5;
      const wanted = there ? 0 : Math.min(top, (Math.abs(left) * w * 4) / h + 0.12);
      speed += (wanted - speed) * Math.min(1, dt * 9);
      if (!there) dir = Math.sign(left);
      const moved = there ? 0 : speed * h * dt;
      x += (Math.sign(left) * Math.min(moved, Math.abs(left) * w)) / w;
      if (moved) phase += (moved / (h * 0.94 * 0.6)) * Math.PI;
      else {
        // Bring the feet together before standing.
        const rested = Math.round(phase / Math.PI - 0.5) * Math.PI + Math.PI / 2;
        phase += (rested - phase) * Math.min(1, dt * 10);
      }
      draw();
    };
    const size = new ResizeObserver(build);
    size.observe(el);
    art.onload = build;
    // Fetched as they come near, and only walking while on screen.
    const near = new IntersectionObserver(
      (entries) => {
        cancelAnimationFrame(frame);
        // On a busy page several changes arrive at once; only the latest is true.
        if (!entries[entries.length - 1].isIntersecting) return;
        if (!art.src) art.src = riderUrl;
        last = performance.now();
        if (!still) frame = requestAnimationFrame(tick);
      },
      { rootMargin: "400px" },
    );
    near.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      near.disconnect();
      size.disconnect();
      art.onload = null;
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full"
    />
  );
}
