import { useEffect, useRef } from "react";
import { drawLegs, HIPS, POSES } from "@/components/crossing/stride";
import riderUrl from "@/assets/rider-ink.webp";

/**
 * The delivery rider from the homepage crowd, pacing about. They walk towards `to` (0–1 across the scene)
 * when it is set, and otherwise wander, change their mind and turn back.
 */
export function LostRider({ to }: { to: number | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const goal = useRef(to);
  goal.current = to;

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const art = new Image();
    let body: HTMLCanvasElement | null = null;
    let legs: HTMLCanvasElement[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let x = 0.3;
    let dir = 1;
    let speed = 0;
    let phase = Math.PI / 2;
    let wander = 0.42;
    let rest = 0;
    let frame = 0;
    let last = performance.now();

    const draw = () => {
      if (!body) return;
      const hips = Math.round(body.height * HIPS);
      const open = Math.abs(Math.cos(phase));
      const axis = body.width / 2;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, el.width, el.height);
      const rise = (1 - open) * body.height * 0.012;
      c.setTransform(dir, 0, 0, 1, x * el.width, el.height - rise);
      c.drawImage(legs[Math.round(open * (POSES - 1))], -axis, hips - body.height);
      c.drawImage(body, 0, 0, body.width, hips + 1, -axis, -body.height, body.width, hips + 1);
    };
    const build = () => {
      if (!art.naturalWidth || !el.clientHeight) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      body = document.createElement("canvas");
      body.height = Math.round(h * 0.94 * dpr);
      body.width = Math.round((body.height * art.naturalWidth) / art.naturalHeight);
      const b = body.getContext("2d")!;
      b.imageSmoothingQuality = "high";
      b.drawImage(art, 0, 0, body.width, body.height);
      const hips = Math.round(body.height * HIPS);
      const image = body;
      legs = Array.from({ length: POSES }, (_, pose) => drawLegs(image, image.width / 2, hips, pose));
      if (still) phase = 0;
      draw();
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!body) return;
      const called = goal.current !== null;
      if (called) rest = 0;
      const left = (goal.current ?? wander) - x;
      const there = Math.abs(left) * w < 6;
      if (there && !called) {
        // Stop, look the other way, then try somewhere else.
        rest += dt;
        if (rest > 0.9 && rest - dt <= 0.9) dir = -dir;
        if (rest > 2) {
          wander = x > 0.4 ? 0.14 + Math.random() * 0.12 : 0.46 + Math.random() * 0.12;
          rest = 0;
        }
      }
      const top = called ? 0.95 : 0.5;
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
    art.src = riderUrl;
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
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
