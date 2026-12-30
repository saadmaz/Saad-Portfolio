import { useEffect, useRef } from "react";
import { resizedUrl } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { StagePhoto } from "@/lib/stagePhotos";

/** Sprocket holes, tiled along both edges. */
const HOLES = {
  height: 9,
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="9"><rect x="4" width="10" height="9" rx="2.5" fill="white"/></svg>',
  )}")`,
};

/** Every photo on the roll as one length of black film; the one on show is in colour, ringed in orange. */
export function FilmStrip({
  photos,
  index,
  loaded,
  onPick,
}: {
  photos: StagePhoto[];
  index: number;
  loaded: boolean;
  onPick: (index: number) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);

  // Wind the film on, without moving the page itself.
  useEffect(() => {
    const el = strip.current;
    const frame = el?.querySelectorAll<HTMLElement>("li")[index];
    if (!el || !frame) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: frame.offsetLeft + frame.offsetWidth / 2 - el.clientWidth / 2,
      behavior: still ? "auto" : "smooth",
    });
  }, [index]);

  return (
    <div
      ref={strip}
      className="relative z-10 overflow-x-auto overscroll-x-contain bg-[rgb(17_17_19)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="w-max min-w-full py-1.5">
        <div aria-hidden style={HOLES} />
        <ol className="flex gap-2 px-5 py-1.5 sm:px-8 lg:px-12">
          {photos.map((p, i) => {
            const on = i === index;
            return (
              <li key={p.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onPick(i)}
                  aria-label={`Photo ${i + 1}: ${p.event.title}`}
                  aria-current={on || undefined}
                  className={cn(
                    "group/frame relative block h-16 w-24 overflow-hidden rounded-[3px] bg-[rgb(38_38_42)] transition-shadow duration-300 md:h-[4.75rem] md:w-[7.125rem]",
                    on && "shadow-[0_0_0_3px_rgb(255_95_0)]",
                  )}
                >
                  {loaded && (
                    <img
                      src={resizedUrl(p.src, 480)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className={cn(
                        "size-full object-cover object-[50%_30%] transition-[filter,opacity] duration-500 group-hover/frame:opacity-100 group-hover/frame:grayscale-0",
                        on ? "" : "opacity-75 grayscale",
                      )}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <div aria-hidden style={HOLES} />
      </div>
    </div>
  );
}
