import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Reveal, SectionHeader } from "@/components/ui";
import photographer from "@/assets/photographer-ink.webp";
import { eventPath } from "@/lib/paths";
import { eventPhotoAlt } from "@/lib/imageAlt";
import { monthYear } from "@/lib/format";
import { resizedUrl } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { Event } from "@/types";

/** How long each photo stays up before the photographer takes the next one by himself. */
const HOLD = 5500;
const photoOf = (e: Event) => (e.image || e.images?.[0])!;

/** Where the prints under the top one have landed: shift as % of a print, turn in degrees, size. */
const PILE = [
  { x: 0, y: 0, turn: -1.5, size: 1 },
  { x: 33, y: -9, turn: 7, size: 0.86 },
  { x: 27, y: 15, turn: -6, size: 0.84 },
  { x: -15, y: -12, turn: -8, size: 0.84 },
  { x: 44, y: 5, turn: 13, size: 0.78 },
  { x: -13, y: 13, turn: 6, size: 0.84 },
];

const round =
  "flex size-11 items-center justify-center rounded-full border border-line-3 text-fg transition-colors hover:border-[rgb(255_95_0)] hover:text-[rgb(255_95_0)]";

/** Short ink strokes around the lens, like a flash in a comic. */
function Flash() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden className="size-full overflow-visible">
      <circle r="17" fill="rgb(255 95 0)" />
      <circle r="9" fill="white" />
      {[-80, -52, -26, 0, 26, 52, 80].map((a, i) => (
        <path
          key={a}
          d={`M26 0H${i % 2 ? 40 : 50}`}
          transform={`rotate(${a})`}
          stroke="rgb(17 17 19)"
          strokeWidth="3.500"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/**
 * Speaking as a photo call: an ink photographer fires, and a real photo from the night lands on the pile of
 * prints and develops from black and white into colour. Press him, the arrows or any print for another.
 */
export function PhotoCall({ events }: { events: Event[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // Photos taken so far; also restarts the flash. 0 until the section is seen.
  const [shots, setShots] = useState(0);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [resting, setResting] = useState(false);
  const [taken, setTaken] = useState(false);
  const n = events.length;

  const shoot = useCallback((next: number) => {
    setIndex(next);
    setShots((s) => s + 1);
  }, []);
  /** The visitor has picked one: the photographer stops working on his own. */
  const pick = (next: number) => {
    setTaken(true);
    shoot((next + n) % n);
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const soon = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        soon.disconnect();
      },
      { rootMargin: "1200px" },
    );
    const seen = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setShots((s) => s || 1);
      },
      { threshold: 0.35 },
    );
    soon.observe(el);
    seen.observe(el);
    return () => {
      soon.disconnect();
      seen.disconnect();
    };
  }, []);

  useEffect(() => {
    // Once round the pile, then he puts the camera down.
    if (!visible || resting || taken || n < 2 || shots === 0 || shots > n) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => shoot((index + 1) % n), HOLD);
    return () => window.clearTimeout(t);
  }, [visible, resting, taken, n, shots, index, shoot]);

  return (
    <section
      className="section screen theme-light overflow-hidden border-t-0"
      aria-labelledby="speaking-heading"
    >
      <div className="wrap">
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
        <div
          ref={stage}
          onPointerEnter={(e) => e.pointerType === "mouse" && setResting(true)}
          onPointerLeave={() => setResting(false)}
          onFocus={() => setResting(true)}
          onBlur={() => setResting(false)}
          className="relative [--print:min(78vw,25rem)] md:h-[clamp(23rem,58svh,42rem)] md:[--print:min(46vw,64svh,42rem)]"
        >
          <ol className="relative mx-auto h-[calc(var(--print)*0.96)] w-[var(--print)] md:absolute md:left-[57%] md:top-1/2 md:mx-0 md:h-[calc(var(--print)*0.82)] md:-translate-x-1/2 md:-translate-y-[55%] lg:left-[59%]">
            {events.map((event, i) => {
              const place = (i - index + n) % n;
              const top = place === 0;
              const spot = PILE[place % PILE.length];
              return (
                <li
                  key={event.id}
                  className={cn(
                    "absolute inset-x-0 top-0",
                    // The top print comes out of the camera; only the others slide over.
                    !top && "transition-transform duration-700 ease-[cubic-bezier(0.2,0.9,0.3,1)]",
                  )}
                  style={{
                    zIndex: n - place,
                    transform: `translate(${spot.x}%, ${spot.y}%) rotate(${spot.turn}deg) scale(${spot.size})`,
                  }}
                >
                  <div
                    className={cn(
                      "group/print relative rounded-[4px] border border-black/10 bg-white p-[3.2%] pb-0 shadow-[0_1px_2px_rgb(0_0_0/0.12),0_24px_48px_-20px_rgb(0_0_0/0.38)]",
                      top && shots > 0 && "animate-print motion-reduce:animate-none",
                    )}
                  >
                    <div className="aspect-[3/2] overflow-hidden bg-[rgb(226_226_222)]">
                      {near && (
                        <img
                          src={resizedUrl(photoOf(event), 960)}
                          alt={top ? eventPhotoAlt(event, photoOf(event)) : ""}
                          decoding="async"
                          draggable={false}
                          className={cn(
                            "size-full object-cover object-[50%_30%]",
                            top
                              ? shots > 0 && "animate-develop motion-reduce:animate-none"
                              : "contrast-[1.05] grayscale transition-[filter] duration-300 group-hover/print:grayscale-0",
                          )}
                        />
                      )}
                    </div>
                    <div className="flex h-[5.75rem] flex-col justify-center md:h-[clamp(4.75rem,11svh,6.25rem)]">
                      {top && (
                        <div aria-live="polite">
                          <h3 className="line-clamp-1 text-[1.125rem] font-medium leading-snug tracking-[-0.02em] md:text-h4">
                            <Link
                              to={eventPath(event)}
                              className="transition-colors hover:text-[rgb(214_74_0)]"
                            >
                              {event.title}
                              <ArrowUpRight aria-hidden className="ml-1 inline size-4" />
                            </Link>
                          </h3>
                          <p className="mt-1 flex flex-wrap items-baseline gap-x-3 font-mono text-meta text-fg-3">
                            <span className="text-[rgb(194_65_0)]">
                              {[event.role, event.attendees && `${event.attendees} people`]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                            <span className="line-clamp-1">
                              {[monthYear(event.date), event.location].filter(Boolean).join(" · ")}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                    {!top && (
                      <button
                        type="button"
                        onClick={() => pick(i)}
                        aria-label={`Show ${event.title}`}
                        className="absolute inset-0 cursor-pointer rounded-[4px]"
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="relative z-10 mt-3 flex h-[14.5rem] items-end md:absolute md:bottom-0 md:left-0 md:mt-0 md:h-[96%]">
            <button
              type="button"
              onClick={() => pick(index + 1)}
              aria-label="Take the next photo"
              className="relative h-full shrink-0 cursor-pointer"
            >
              <img
                key={shots}
                src={photographer}
                alt=""
                width={568}
                height={1000}
                loading="lazy"
                draggable={false}
                className={cn(
                  "h-full w-auto max-w-none origin-[50%_95%]",
                  shots > 0 && "animate-kick motion-reduce:animate-none",
                )}
              />
              {shots > 0 && (
                <span
                  key={`flash-${shots}`}
                  aria-hidden
                  className="pointer-events-none absolute left-[95%] top-[30%] size-[34%] -translate-x-1/2 -translate-y-1/2 animate-flash opacity-0 motion-reduce:animate-none"
                >
                  <Flash />
                </span>
              )}
            </button>
          </div>
        </div>

        {/* On phones the controls stand beside the photographer, where there is room for them. */}
        <div className="relative z-10 border-t-2 border-fg md:flex md:items-center md:justify-between md:gap-4 md:pt-5">
          <p className="absolute bottom-[5.75rem] right-0 w-[9.5rem] text-right text-sm text-fg-3 md:static md:w-auto md:text-left">
            <span className="block font-mono text-meta text-fg md:inline">
              {index + 1}/{n}
            </span>
            <span className="mt-1 block md:ml-3 md:mt-0 md:inline">Press the photographer for another.</span>
          </p>
          {n > 1 && (
            <div className="absolute bottom-6 right-0 flex gap-3 md:static">
              <button
                type="button"
                onClick={() => pick(index - 1)}
                aria-label="Previous event"
                className={round}
              >
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" onClick={() => pick(index + 1)} aria-label="Next event" className={round}>
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
