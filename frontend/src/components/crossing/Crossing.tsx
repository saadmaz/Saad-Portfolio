import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Reveal } from "@/components/ui";
import sheetUrl from "@/assets/crowd-ink.webp";
import visitor from "@/assets/crowd-visitor.webp";
import { cn } from "@/lib/utils";
import { isInView } from "@/lib/inView";
import { Crowd } from "./crowd";

/**
 * Sign-off before the footer: a crowd of working people, drawn in ink, hurries past while one person in
 * orange has stopped to look at their phone. That one is the visitor. Pointing at (or tapping) them
 * slows everyone else right down.
 */
export function Crossing() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const crowd = useRef<Crowd | null>(null);
  const release = useRef(0);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const el = stage.current;
    // No canvas support (tests, very old browsers): the visitor and copy still stand on their own.
    if (!el || !canvas.current?.getContext("2d") || !front.current) return;
    const c = new Crowd(canvas.current, front.current, () => setArrived(true));
    crowd.current = c;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => (visible && !still.matches ? c.start() : c.pause());

    const size = new ResizeObserver(() => c.resize(el.clientWidth, el.clientHeight));
    size.observe(el);
    // Prepare the drawings a couple of screens ahead, in the background, but only walk when in view.
    const near = new IntersectionObserver(
      (entries) => {
        if (!isInView(entries)) return;
        near.disconnect();
        c.load(sheetUrl);
      },
      { rootMargin: "1800px" },
    );
    near.observe(el);
    const seen = new IntersectionObserver(
      (entries) => {
        visible = isInView(entries);
        sync();
      },
      { rootMargin: "50px" },
    );
    seen.observe(el);
    still.addEventListener("change", sync);
    return () => {
      size.disconnect();
      near.disconnect();
      seen.disconnect();
      still.removeEventListener("change", sync);
      window.clearTimeout(release.current);
      c.destroy();
      crowd.current = null;
    };
  }, []);

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    crowd.current?.point({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const leave = () => crowd.current?.point(null);

  return (
    <section className="onescreen theme-light !pb-0" aria-labelledby="crossing-heading">
      <Reveal className="wrap flex flex-col gap-[clamp(0.625rem,2svh,1.5rem)] md:flex-row md:items-end md:justify-between md:gap-10">
        <h2
          id="crossing-heading"
          className="text-[clamp(2rem,min(11vw,6.6svh),4rem)] md:text-[clamp(2.5rem,min(4.6vw,9svh),4.375rem)] md:max-lg:portrait:text-[7vw] font-medium leading-[0.98] tracking-[-0.045em]"
        >
          Everyone’s going somewhere. <span className="block text-accent">Thanks for stopping here.</span>
        </h2>
        <div className="flex shrink-0 flex-col items-start gap-5 md:max-w-[17rem] md:pb-2">
          <p className="hidden text-body text-fg-2 md:block">
            You had places to be and still made it to the bottom of my portfolio. I don’t take that lightly.
          </p>
          <a
            href="#top"
            className="inline-flex items-center gap-2 rounded-full border border-line-3 px-5 py-2.5 text-sm text-fg transition-colors hover:border-accent hover:text-accent"
          >
            Take another lap
            <ArrowUp aria-hidden className="size-4" />
          </a>
        </div>
      </Reveal>

      <div
        ref={stage}
        className="relative mt-[clamp(0.5rem,2svh,1.5rem)] min-h-[13rem] w-full flex-1"
        onPointerMove={(e) => e.pointerType === "mouse" && point(e)}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          point(e);
          window.clearTimeout(release.current);
          release.current = window.setTimeout(leave, 2600);
        }}
        onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
      >
        <canvas
          ref={canvas}
          aria-hidden
          className={cn(
            "absolute inset-0 size-full transition-opacity duration-700",
            arrived ? "opacity-100" : "opacity-0",
          )}
        />
        <img
          src={visitor}
          alt="Ink drawing of a person in an orange hoodie, standing still with their phone while the crowd walks past"
          width={366}
          height={1200}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none absolute bottom-0 left-1/2 h-[92%] w-auto max-w-none -translate-x-1/2 select-none"
        />
        <canvas ref={front} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      </div>
    </section>
  );
}
