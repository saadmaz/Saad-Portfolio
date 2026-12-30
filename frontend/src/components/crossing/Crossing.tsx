import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Reveal } from "@/components/ui";
import sheetUrl from "@/assets/crowd-ink.webp";
import visitor from "@/assets/crowd-visitor.webp";
import { cn } from "@/lib/utils";
import { Crowd, type Stopped } from "./crowd";

/**
 * Sign-off before the footer: a crowd of working people, drawn in ink, hurries past while one person in
 * orange has stopped to look at their phone. That one is the visitor. Pointing at (or tapping) anyone else
 * makes them stop and say where they're going.
 */
export function Crossing() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const crowd = useRef<Crowd | null>(null);
  const release = useRef(0);
  const [arrived, setArrived] = useState(false);
  const [stopped, setStopped] = useState<Stopped | null>(null);

  useEffect(() => {
    const el = stage.current;
    // No canvas support (tests, very old browsers): the visitor and copy still stand on their own.
    if (!el || !canvas.current?.getContext("2d")) return;
    const c = new Crowd(canvas.current, setStopped);
    crowd.current = c;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let sheet: HTMLImageElement | null = null;
    const sync = () => (visible && !still.matches ? c.start() : c.pause());

    const size = new ResizeObserver(() => c.resize(el.clientWidth, el.clientHeight));
    size.observe(el);
    // The drawings are only fetched once the visitor gets close to the section.
    const seen = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !sheet) {
          const img = (sheet = new Image());
          img.onload = () => {
            if (crowd.current !== c) return;
            c.show(img);
            setArrived(true);
          };
          img.src = sheetUrl;
        }
        sync();
      },
      { rootMargin: "600px" },
    );
    seen.observe(el);
    still.addEventListener("change", sync);
    return () => {
      size.disconnect();
      seen.disconnect();
      still.removeEventListener("change", sync);
      window.clearTimeout(release.current);
      c.pause();
      crowd.current = null;
    };
  }, []);

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    crowd.current?.point({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const leave = () => crowd.current?.point(null);

  return (
    <section
      className="theme-light relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-20 md:pt-[104px]"
      aria-labelledby="crossing-heading"
    >
      <Reveal className="wrap flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
        <h2
          id="crossing-heading"
          className="text-[clamp(2.5rem,min(5vw,9.5svh),5.75rem)] font-medium leading-[0.98] tracking-[-0.045em]"
        >
          Everyone’s going somewhere. <span className="block text-accent">Thanks for stopping here.</span>
        </h2>
        <div className="flex shrink-0 flex-col items-start gap-5 md:max-w-[17rem] md:pb-2">
          <p className="text-body text-fg-2">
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
        className="relative mt-6 h-[clamp(22rem,58svh,42rem)] w-full"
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
        {stopped && (
          // The outer box owns the position; the inner one is free to animate its own transform.
          <div
            aria-hidden
            className="pointer-events-none absolute z-10 w-max max-w-[15rem] -translate-x-1/2 -translate-y-full"
            style={{ left: `clamp(8rem, ${stopped.x}px, calc(100% - 8rem))`, top: stopped.y - 6 }}
          >
            <p
              key={stopped.name}
              className="animate-count-in rounded-2xl bg-fg px-4 py-2.5 text-center text-sm leading-snug text-fg-inverse"
            >
              <span className="block font-medium">{stopped.name}</span>
              <span className="block text-[0.8125rem] opacity-70">On the way {stopped.going}</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
