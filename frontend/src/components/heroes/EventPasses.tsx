import type { PointerEvent } from "react";
import { Link } from "react-router-dom";
import { resizedUrl } from "@/lib/images";
import { roleColor } from "@/lib/eventStats";
import { eventDateLabel } from "@/lib/eventDates";
import { eventPath } from "@/lib/paths";
import type { Event } from "@/types";
import { Stage } from "./SceneHero";

/** Where each pass hangs: left edge, strap length (em) and resting angle. */
const HOOKS = [
  { x: 0, y: 7, r: -2 },
  { x: 24, y: 2.5, r: 1.5 },
  { x: 46.5, y: 8, r: -1 },
  { x: 11.5, y: 28, r: 1 },
  { x: 35, y: 30, r: 0.5 },
];

/** A push from the pointer: a swing that dies away. */
function push(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = e.movementX < 0 ? 1 : -1;
  e.currentTarget.animate(
    [0, 7, -5, 3, -1.5, 0].map((deg) => ({ rotate: `${deg * to}deg` })),
    { duration: 2200, easing: "ease-in-out" },
  );
}

/** Events: a pass from the latest event in each role, still on its lanyard, hung from one rail. */
export function EventPasses({ events }: { events: Event[] }) {
  return (
    <Stage w={640} h={560}>
      <span
        aria-hidden
        className="absolute inset-x-[-4em] top-0 h-[0.8em] rounded-full bg-gradient-to-b from-fg/40 to-fg/10"
      />
      <ul>
        {events.slice(0, HOOKS.length).map((e, i) => {
          const hook = HOOKS[i];
          const color = roleColor(e.role);
          const photo = e.image || e.images?.[0];
          return (
            <li
              key={e.id}
              className="absolute top-0 w-[16.5em] animate-drop-in hover:z-10"
              style={{ left: `${hook.x}em`, animationDelay: `${i * 110}ms` }}
            >
              <div
                className="scene-loop origin-top animate-sway"
                style={{ animationDuration: `${5 + (i % 3)}s`, animationDelay: `${-i * 1.7}s` }}
              >
                <Link
                  to={eventPath(e)}
                  onPointerEnter={push}
                  className="group block origin-top"
                  style={{ transform: `rotate(${hook.r}deg)` }}
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 165 400"
                    preserveAspectRatio="none"
                    className="block w-full"
                    style={{ height: `${hook.y}em` }}
                  >
                    <path d="M52 0 77 400h14L66 0Z" fill={color} />
                    <path d="M113 0 88 400H74L99 0Z" fill={color} style={{ filter: "brightness(.75)" }} />
                  </svg>
                  <span
                    aria-hidden
                    className="mx-auto -mb-[0.9em] block h-[2.4em] w-[1.6em] rounded-[0.5em] border-[0.35em] border-[#b9bcc4]"
                  />
                  <span className="block overflow-hidden rounded-[1.1em] bg-[#fbf7f0] text-[#1c1a17] shadow-[0_3em_5em_-2em_rgb(0_0_0/0.85)] transition-transform duration-300 ease-out group-hover:scale-[1.04]">
                    <span className="flex items-center justify-center py-[0.7em]">
                      <span aria-hidden className="h-[0.7em] w-[4em] rounded-full bg-[#1c1a17]/80" />
                    </span>
                    {photo && (
                      <img
                        src={resizedUrl(photo, 480)}
                        alt=""
                        decoding="async"
                        className="h-[7em] w-full object-cover"
                      />
                    )}
                    <span className="block px-[1em] pb-[0.9em] pt-[0.8em]">
                      <span className="line-clamp-2 text-[1.6em] font-medium leading-[1.15] tracking-[-0.01em]">
                        {e.title.split(" | ")[0].trim()}
                      </span>
                      <span className="mt-[0.4em] block font-mono text-[1.25em] text-[#1c1a17]/60">
                        {eventDateLabel(e.date)}
                      </span>
                    </span>
                    <span
                      className="block py-[0.45em] text-center text-[1.7em] font-semibold uppercase tracking-[0.06em] text-[#111113]"
                      style={{ background: color }}
                    >
                      {e.role}
                    </span>
                  </span>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </Stage>
  );
}
