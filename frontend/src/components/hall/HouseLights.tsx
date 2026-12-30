import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Reveal, SectionHeader } from "@/components/ui";
import { eventPath } from "@/lib/paths";
import { eventPhotoAlt } from "@/lib/imageAlt";
import { monthYear } from "@/lib/format";
import { resizedUrl } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { Event } from "@/types";
import { Audience } from "./audience";

const BLACKOUT = 420;
const photoOf = (e: Event) => (e.image || e.images?.[0])!;
/**
 * The photo shrunk to a few pixels and stretched across the room by the browser: the same soft colour as
 * a huge blur, for almost no work.
 */
function paintGlow(canvas: HTMLCanvasElement | null, photo: HTMLImageElement) {
  const c = canvas?.getContext("2d");
  if (!canvas || !c) return;
  canvas.width = 96;
  canvas.height = 54;
  const tiny = document.createElement("canvas");
  tiny.width = 6;
  tiny.height = 4;
  tiny.getContext("2d")!.drawImage(photo, 0, 0, 6, 4);
  c.imageSmoothingQuality = "high";
  c.filter = "blur(7px) saturate(1.5)";
  c.drawImage(tiny, -12, -8, 120, 70);
}

const round =
  "flex size-11 items-center justify-center rounded-full border border-line-2 text-fg-2 transition-colors hover:border-accent hover:text-accent";

/**
 * Speaking as a dark hall, seen from the back row. Event photos play on the big screen, the pointer is the
 * spotlight, and "Applaud" gets the room going. The lights dip whenever the event changes.
 */
export function HouseLights({ events }: { events: Event[] }) {
  const hall = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const audience = useRef<Audience | null>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLImageElement>(null);
  const change = useRef(0);
  const [index, setIndex] = useState(0);
  const [dark, setDark] = useState(false);
  const event = events[index];
  const photo = resizedUrl(photoOf(event), 1280);

  const go = (step: number) => {
    window.clearTimeout(change.current);
    setDark(true);
    // Fetch the next photo during the blackout so the lights come up on a finished picture.
    const next = (index + step + events.length) % events.length;
    new Image().src = resizedUrl(photoOf(events[next]), 1280);
    change.current = window.setTimeout(() => setIndex(next), BLACKOUT);
  };

  useEffect(() => {
    const el = hall.current;
    if (!el || !canvas.current?.getContext("2d")) return;
    const room = new Audience(canvas.current);
    audience.current = room;
    const showing = screen.current;
    if (showing?.complete && showing.naturalWidth) {
      room.show(showing);
      paintGlow(glow.current, showing);
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const light = { x: 0, y: 0 };
    let aim: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;
    let time = 0;
    let visible = false;

    const render = (dt: number) => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      // With nobody steering, the lamp sweeps slowly over the seats.
      const goal = aim ?? {
        x: w * (0.5 + 0.34 * Math.sin(time * 0.32)),
        y: h * (0.8 + 0.05 * Math.sin(time * 0.53)),
      };
      const ease = last ? 1 - Math.exp(-dt * (aim ? 9 : 2.5)) : 1;
      light.x += (goal.x - light.x) * ease;
      light.y += (goal.y - light.y) * ease;
      if (beam.current) {
        // The beam is one tall triangle, turned and stretched to reach the light.
        const dx = light.x - w / 2;
        const dy = light.y + 40;
        const length = Math.hypot(dx, dy);
        beam.current.style.transform = `rotate(${-Math.atan2(dx, dy)}rad) scale(${h / 900}, ${length / 1000})`;
      }
      room.draw(time, dt, light);
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      time += dt;
      render(dt);
      last = now;
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !still.matches) frame = requestAnimationFrame(tick);
      else render(0);
    };
    const size = new ResizeObserver(() => {
      room.resize(el.clientWidth, el.clientHeight);
      render(0);
    });
    // The room is only drawn once the visitor is nearly there.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        size.observe(el);
      },
      { rootMargin: "700px" },
    );
    near.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    seen.observe(el);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      aim = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (still.matches) render(0);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") aim = null;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);
    still.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(change.current);
      near.disconnect();
      size.disconnect();
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
      still.removeEventListener("change", sync);
      audience.current = null;
    };
  }, []);

  return (
    <section
      ref={hall}
      className="theme-dark relative flex min-h-[100svh] flex-col overflow-hidden bg-[rgb(9_9_10)] pb-[12rem] md:pb-[clamp(8rem,19svh,13rem)] pt-20 md:pt-[104px]"
      aria-labelledby="speaking-heading"
    >
      {/* The picture's own light, spilling into the room. */}
      <canvas
        ref={glow}
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-1/2 top-[8%] h-[95%] w-full -translate-x-1/2 transition-opacity duration-500 [mask-image:radial-gradient(closest-side,black,transparent)] lg:left-[62%]",
          dark ? "opacity-0" : "opacity-45",
        )}
      />
      <div className="wrap relative z-10">
        <Reveal>
          <SectionHeader
            counted
            id="speaking-heading"
            label="Speaking & hosting"
            title="Every stage,"
            soft="a new story"
            action={<Button to="/events">All events</Button>}
          />
        </Reveal>
      </div>

      <div className="wrap relative grid flex-1 items-start gap-6 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-14">
        <div className="relative z-10 order-2 flex flex-col gap-5 lg:order-1" aria-live="polite">
          <div className={cn("transition-opacity duration-300", dark && "opacity-0")}>
            <p className="label flex items-center gap-2 text-accent">
              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              {[event.role, event.attendees && `${event.attendees} people`].filter(Boolean).join(" · ")}
            </p>
            <h3 className="mt-3 line-clamp-3 text-h3 font-medium leading-tight">
              <Link to={eventPath(event)} className="transition-colors hover:text-accent">
                {event.title}
                <ArrowUpRight aria-hidden className="ml-1 inline size-5" />
              </Link>
            </h3>
            <p className="mt-2 line-clamp-2 font-mono text-meta text-fg-3">
              {[monthYear(event.date), event.location].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {events.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous event" className={round}>
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next event" className={round}>
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => audience.current?.applaud()}
              className="h-11 rounded-full bg-fg px-6 text-sm font-medium text-fg-inverse transition-[background-color,color,transform] hover:bg-accent hover:text-white active:scale-95 motion-reduce:hidden"
            >
              Applaud
            </button>
          </div>
        </div>

        <div className="relative order-1 mx-auto aspect-video w-full max-w-[calc(47svh*16/9)] overflow-hidden rounded-[6px] bg-black shadow-[0_0_0_5px_rgb(30_30_33),0_0_90px_rgb(255_140_60/0.18)] lg:order-2">
          <img
            ref={screen}
            src={photo}
            alt={eventPhotoAlt(event, photoOf(event))}
            onLoad={(e) => {
              audience.current?.show(e.currentTarget);
              paintGlow(glow.current, e.currentTarget);
              setDark(false);
            }}
            onError={() => setDark(false)}
            loading="lazy"
            decoding="async"
            draggable={false}
            className={cn(
              "size-full object-cover object-[50%_30%] transition-[opacity,transform] duration-500",
              dark ? "scale-[1.03] opacity-0" : "opacity-100",
            )}
          />
        </div>
      </div>

      <div
        ref={beam}
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-40px] -ml-[190px] h-[1000px] w-[380px] origin-top bg-[linear-gradient(180deg,rgb(255_220_190/0.2),rgb(255_220_190/0.02)_85%,transparent)] blur-[6px] will-change-transform [clip-path:polygon(49%_0,51%_0,100%_100%,0_100%)]"
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full"
      />
    </section>
  );
}
