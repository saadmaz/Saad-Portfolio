import { Link } from "react-router-dom";
import type { EduSkill } from "@/lib/education";
import { cn } from "@/lib/utils";
import { iconOnWhite } from "@/lib/toolIcons";

/** How each card in the hand is held; repeats when there are more. */
const TILT = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3", "-rotate-2", "rotate-1", "-rotate-3"];

/**
 * Skills as a hand of ruled revision cards: overlapping in rows of up to seven on wide screens, a plain grid
 * on small ones. Pointing at a card straightens it and lifts it clear of its neighbours.
 */
export function FlashCards({ skills }: { skills: EduSkill[] }) {
  return (
    <ul
      className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5 lg:grid-cols-[repeat(var(--cols),minmax(0,1fr))] lg:gap-x-0 lg:gap-y-10 lg:pr-9"
      style={{ "--cols": Math.min(skills.length, 7) } as React.CSSProperties}
    >
      {skills.map((s, i) => {
        const orange = i % 3 === 1;
        return (
          <li
            key={s.name}
            className={cn(
              "relative hover:z-10 focus-within:z-10",
              // An odd one out would leave a hole in the two-column grid.
              skills.length % 2 === 1 && "max-md:first:col-span-2",
            )}
          >
            <Link
              to="/skills"
              className={cn(
                "group flex h-full min-h-[13rem] flex-col rounded-[14px] p-4 text-[rgb(17_17_19)] shadow-[0_24px_40px_-18px_rgb(0_0_0/0.8),-1px_0_0_rgb(0_0_0/0.12)] transition-transform duration-300 ease-out hover:-translate-y-4 hover:rotate-0 focus-visible:-translate-y-4 focus-visible:rotate-0 motion-reduce:transition-none lg:min-h-[20rem] lg:w-[calc(100%+2.25rem)] lg:p-5",
                orange ? "bg-[rgb(255_95_0)]" : "bg-[rgb(253_252_248)]",
                TILT[i % TILT.length],
              )}
            >
              <span className="flex h-10 items-center justify-between">
                <span className="font-mono text-meta">{String(i + 1).padStart(2, "0")}</span>
                {s.icon && (
                  <span className="size-10 rounded-[10px] bg-white p-1.5 lg:mr-6">
                    <img
                      src={iconOnWhite(s.name, s.icon)}
                      alt=""
                      loading="lazy"
                      className="size-full object-contain"
                    />
                  </span>
                )}
              </span>
              <span
                aria-hidden
                className={cn("mt-3 h-0.5 shrink-0", orange ? "bg-black" : "bg-[rgb(255_95_0)]")}
              />
              <span className="flex flex-1 flex-col justify-between gap-6 bg-[linear-gradient(transparent_calc(2rem-1px),rgb(0_0_0/0.12)_calc(2rem-1px))] bg-[length:100%_2rem]">
                <span className="pr-2 text-[1.25rem] font-medium leading-8 tracking-[-0.03em] lg:pr-9 lg:text-[1.3125rem]">
                  {s.name}
                </span>
                {s.schools.length > 0 && (
                  <span className="font-mono text-[0.75rem] leading-4 text-black/75 lg:pr-7">
                    {s.schools.join(" + ")}
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
