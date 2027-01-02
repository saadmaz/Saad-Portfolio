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
import type { StagePhoto } from "@/lib/stagePhotos";
import { isInView } from "@/lib/inView";

/** How long each photo stays up before the photographer takes the next one by himself. */
const HOLD = 4500;

/** Where the prints under the top one have landed: shift as % of a print, turn in degrees, size. */
const PILE = [
  { x: 0, y: 0, turn: -1.5, size: 1 },
  { x: 33, y: -9, turn: 7, size: 0.86 },
  { x: 27, y: 15, turn: -6, size: 0.84 },
  { x: -15, y: -12, turn: -8, size: 0.84 },
  { x: 44, y: 5, turn: 13, size: 0.78 },
];
/** Where the last one is put aside when a new one lands. */
const ASIDE = { x: -13, y: 13, turn: 6, size: 0.84 };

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

/** What the print on top shows: under the picture on wide screens, beside the photographer on small ones. */
function Caption({ event }: { event: StagePhoto["event"] }) {
  return (
    <div aria-live="polite">
      <h3 className="line-clamp-2 text-[1.125rem] font-medium leading-snug tracking-[-0.02em] md:text-h4 lg:line-clamp-1">
        <Link to={eventPath(event)} className="transition-colors hover:text-[rgb(214_74_0)]">
          {event.title}
          <ArrowUpRight aria-hidden className="ml-1 inline size-4" />
        </Link>
      </h3>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-3 font-mono text-meta text-fg-3">
        <span className="text-[rgb(194_65_0)]">
          {[event.role, event.attendees && `${event.attendees} people`].filter(Boolean).join(" · ")}
        </span>
        <span className="line-clamp-1">
          {[monthYear(event.date), event.location].filter(Boolean).join(" · ")}
        </span>
      </p>
    </div>
  );
}

function Hint({ at, of, className }: { at: number; of: number; className?: string }) {
  return (
    <p className={cn("text-sm text-fg-3", className)}>
      <span className="font-mono text-meta text-fg max-lg:mb-1 max-lg:block">
        {String(at).padStart(2, "0")}/{of}
      </span>
      <span className="lg:ml-3">Press the photographer for another.</span>
    </p>
  );
}

/**
 * Speaking as a photo call: an ink photographer fires, and a real photo from the night lands on the pile of
 * prints and develops from black and white into colour. Press him, the arrows
 * or a print for another.
 */
export function PhotoCall({ photos }: { photos: StagePhoto[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // Photos taken so far; also restarts the flash. 0 until the section is seen.
  const [shots, setShots] = useState(0);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [resting, setResting] = useState(false);
  const [taken, setTaken] = useState(false);
  const n = photos.length;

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
      (entries) => {
        if (!isInView(entries)) return;
        setNear(true);
        soon.disconnect();
      },
      { rootMargin: "1200px" },
    );
    const seen = new IntersectionObserver(
      (entries) => {
        setVisible(isInView(entries));
        if (isInView(entries)) setShots((s) => s || 1);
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
    <section className="onescreen theme-light lg:!pb-5" aria-labelledby="speaking-heading">
      <div className="wrap flex flex-1 flex-col">
        <Reveal>
          <SectionHeader
            fit
            counted
            id="speaking-heading"
            label="Speaking & hosting"
            title="Every stage,"
            soft="a new story"
            action={
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => pick(index - 1)}
                  aria-label="Previous photo"
                  className={round}
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => pick(index + 1)}
                  aria-label="Next photo"
                  className={round}
                >
                  <ChevronRight className="size-5" />
                </button>
                <Button to="/events">All events</Button>
              </div>
            }
          />
        </Reveal>
        <div className="stage">
          <div
            ref={stage}
            onPointerEnter={(e) => e.pointerType === "mouse" && setResting(true)}
            onPointerLeave={() => setResting(false)}
            onFocus={() => setResting(true)}
            onBlur={() => setResting(false)}
            // Small screens stack the print over the photographer, so the print gives him 42% of the height.
            className="relative h-full max-h-[48rem] [--print:min(78vw,72cqh,42rem)] lg:[--print:min(46vw,103cqh,46rem)]"
          >
            <ol className="relative mx-auto max-lg:top-[4cqh] h-[calc(var(--print)*0.65+1rem)] w-[var(--print)] lg:absolute lg:left-[59%] lg:top-1/2 lg:mx-0 lg:h-[calc(var(--print)*0.82)] lg:-translate-x-1/2 lg:-translate-y-[53%]">
              {photos.map(({ id, src, event }, i) => {
                const place = (i - index + n) % n;
                const top = place === 0;
                const last = place === n - 1 && n > 2;
                // The pile holds the next few; the rest wait their turn.
                if (place >= PILE.length && !last) return null;
                const spot = last ? ASIDE : PILE[place];
                return (
                  <li
                    key={id}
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
                      <div
                        className={cn(
                          "aspect-[3/2] overflow-hidden bg-[rgb(226_226_222)] bg-cover bg-[position:50%_30%]",
                          top
                            ? shots > 0 && "animate-develop motion-reduce:animate-none"
                            : "contrast-[1.05] grayscale transition-[filter] duration-300 group-hover/print:grayscale-0",
                        )}
                        // A small copy, until the full one is here.
                        style={near ? { backgroundImage: `url("${resizedUrl(src, 480)}")` } : undefined}
                      >
                        {near && (
                          <img
                            src={resizedUrl(src, 960)}
                            alt={top ? eventPhotoAlt(event, src) : ""}
                            decoding="async"
                            draggable={false}
                            className="size-full object-cover object-[50%_30%]"
                          />
                        )}
                      </div>
                      <div className="flex h-4 flex-col justify-center lg:h-[clamp(5rem,11svh,6.25rem)]">
                        {top && (
                          <div className="hidden lg:block">
                            <Caption event={event} />
                          </div>
                        )}
                      </div>
                      {!top && (
                        <button
                          type="button"
                          onClick={() => pick(i)}
                          aria-label={`Show photo ${i + 1}: ${event.title}`}
                          className="absolute inset-0 cursor-pointer rounded-[4px]"
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="absolute bottom-0 left-0 z-10 flex h-[max(43%,calc(100%-var(--print)*0.65-2.5rem))] max-h-[20rem] items-end lg:h-[96%] lg:max-h-none">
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

            <div className="absolute bottom-0 right-0 z-10 flex h-[38cqh] w-[calc(100%-26cqh)] max-w-[24rem] flex-col justify-center gap-3 lg:hidden">
              {photos[index] && <Caption event={photos[index].event} />}
              <Hint className="[@container_(max-height:23rem)]:hidden" at={index + 1} of={n} />
            </div>
          </div>
        </div>
      </div>
      <div className="wrap hidden pt-3 lg:block">
        <Hint at={index + 1} of={n} />
      </div>
    </section>
  );
}
