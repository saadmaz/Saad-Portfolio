import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Reveal } from "@/components/ui";
import sheetUrl from "@/assets/crowd-ink.webp";
import visitor from "@/assets/crowd-visitor.webp";
import { cn } from "@/lib/utils";
import { isInView } from "@/lib/inView";
import { Crowd, VISITOR } from "./crowd";

/** How fast the headline still runs while the visitor holds the world back. */
const HELD = 0.12;

/**
 * Sign-off before the footer. Half the headline can't stop either: "Everyone's going somewhere" runs past with
 * the ink crowd, while "Thanks for stopping here" and one person in orange stand still. That person is the
 * visitor, and a tag says so. Pointing at (or tapping) them slows the crowd and the headline right down.
 */
export function Crossing() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const crowd = useRef<Crowd | null>(null);
  const release = useRef(0);
  const line = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);
  const [held, setHeld] = useState(false);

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

  const hold = (on: boolean) => {
    setHeld(on);
    line.current?.getAnimations?.().forEach((a) => a.updatePlaybackRate(on ? HELD : 1));
  };
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    hold(!!crowd.current?.point({ x: e.clientX - r.left, y: e.clientY - r.top }));
  };
  const leave = () => {
    crowd.current?.point(null);
    hold(false);
  };

  return (
    <section className="onescreen theme-light !pb-0" aria-labelledby="crossing-heading">
      <h2 id="crossing-heading" className="sr-only">
        Everyone’s going somewhere. Thanks for stopping here.
      </h2>
      {/* Runs edge to edge; with motion off it stands still and wraps like any other line. */}
      <div
        aria-hidden
        className="text-[clamp(2.25rem,min(12.4vw,8svh),5.75rem)] md:text-[clamp(3.5rem,min(13vw,13svh),11rem)] font-medium leading-none tracking-[-0.055em] text-fg motion-reduce:wrap motion-reduce:text-[clamp(2.25rem,min(9vw,7svh),5rem)]"
      >
        <div
          ref={line}
          className="flex w-max animate-marquee [animation-duration:26s] motion-reduce:w-auto motion-reduce:animate-none"
        >
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={cn("shrink-0 whitespace-nowrap pr-[0.35em]", i > 0 && "motion-reduce:hidden")}
            >
              Everyone’s going somewhere <span className="text-fg-3 motion-reduce:hidden">→</span>
            </span>
          ))}
        </div>
      </div>
      <Reveal className="wrap mt-[clamp(0.375rem,1.4svh,1.25rem)] flex flex-col gap-[clamp(0.625rem,2svh,1.5rem)] md:flex-row md:items-end md:justify-between md:gap-10">
        <p
          aria-hidden
          className="text-[clamp(2.25rem,min(12.4vw,8svh),5.75rem)] font-medium leading-[0.95] tracking-[-0.05em] text-accent md:text-[8vw] lg:whitespace-nowrap lg:text-[clamp(2.5rem,min(5vw,9svh),5.5rem)]"
        >
          Thanks for <span className="whitespace-nowrap max-lg:block">stopping here.</span>
        </p>
        <div className="flex shrink-0 flex-col items-start gap-3 md:max-w-[19rem]">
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
        className="relative mt-[clamp(0.25rem,1.5svh,1.5rem)] min-h-[13rem] w-full flex-1"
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
          className="pointer-events-none absolute bottom-0 left-1/2 w-auto max-w-none -translate-x-1/2 select-none"
          style={{ height: `${VISITOR * 100}%` }}
        />
        <canvas ref={front} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 translate-y-[-0.5rem] whitespace-nowrap rounded-full bg-fg px-3.5 py-1.5 text-[0.8125rem] font-medium text-white after:absolute after:left-1/2 after:top-full after:-ml-1.5 after:-mt-px after:border-x-[6px] after:border-t-[7px] after:border-x-transparent after:border-t-fg"
          style={{ bottom: `${VISITOR * 100}%` }}
        >
          {held ? "Take your time" : "You are here"}
        </span>
      </div>
    </section>
  );
}
