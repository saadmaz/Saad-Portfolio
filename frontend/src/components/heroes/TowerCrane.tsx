import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Mark } from "@/components/cards";
import { companyPeriod, type Company } from "@/lib/experience";
import { Stage } from "./SceneHero";

/** Building width and where it starts, in em. */
const LEFT = 5;
const WIDTH = 41;
const GROUND = 55;

const startOf = (c: Company) => Math.min(...c.roles.map((r) => r.start || Number.MAX_SAFE_INTEGER));

const isCurrent = (c: Company) => c.roles.some((r) => r.isCurrent);

/** "ICTA (Information and …)" → "ICTA", "Stopwash (PVT) Ltd." → "Stopwash". */
const shortName = (name: string) => name.replace(/\s*\(.*$/, "").trim() || name;

/** Which windows on a floor are lit: a fixed pattern, so every visit draws the same building. */
const lit = (floor: number, i: number) => (floor * 3 + i * 5) % 4 !== 0;

/** Experience: one floor per company, past ones at the bottom, and room for one more on top. */
export function TowerCrane({ companies }: { companies: Company[] }) {
  if (!companies.length) return null;
  const floors = [...companies].sort(
    (a, b) => Number(isCurrent(a)) - Number(isCurrent(b)) || startOf(a) - startOf(b) || 0,
  );
  const height = Math.min(5.4, 36 / floors.length);
  const roof = GROUND - floors.length * height;

  return (
    <Stage w={640} h={590} align="bottom">
      <svg
        aria-hidden
        viewBox="0 0 640 590"
        className="absolute inset-0 size-full overflow-visible"
        fill="none"
      >
        {/* Crane: mast, jib, counterweight and stays. */}
        <g stroke="#ff5f00" strokeWidth="3" strokeLinejoin="round">
          <path d="M540 550V62M572 550V62" />
          <path
            d={Array.from({ length: 15 }, (_, i) =>
              i % 2 ? `L572 ${550 - i * 32.5}` : `${i ? "L" : "M"}540 ${550 - i * 32.5}`,
            ).join("")}
            strokeWidth="2"
          />
          <path d="M30 62H636M30 62 60 44H556L636 62" />
          <path
            d={Array.from(
              { length: 25 },
              (_, i) => `${i ? "L" : "M"}${60 + i * 20.6} ${i % 2 ? 62 : 44}`,
            ).join("")}
            strokeWidth="1.5"
          />
          <path d="M556 44V8L250 44M556 8 630 61" strokeWidth="2" />
        </g>
        <path d="M596 64h36v34h-36z" fill="#d9d6d0" />
        <path d="M576 66h26v30h-26z" fill="#1b1b1f" stroke="#ff5f00" strokeWidth="3" />
        <circle cx="556" cy="6" r="4" fill="#ff3b30" className="scene-loop animate-pulse" />
        <path d="M-400 550H1100" stroke="rgb(var(--ink) / 0.25)" strokeWidth="2" />
        <path d="M526 550h60v-12h-60z" fill="#d9d6d0" />
      </svg>

      {/* The next floor, on its way. */}
      <div className="scene-loop absolute left-[14em] top-[5.6em] w-[20em] animate-trolley">
        <span aria-hidden className="mx-auto block h-[1em] w-[3em] rounded-[0.3em] bg-[#d9d6d0]" />
        <div className="scene-loop origin-top animate-sway [animation-duration:6s]">
          <svg
            aria-hidden
            viewBox="0 0 200 44"
            className="block w-full"
            fill="none"
            stroke="#d9d6d0"
            strokeWidth="2"
          >
            <path d="M100 0V12M100 12 14 44M100 12 186 44" />
          </svg>
          <Link
            to="/contact"
            className="flex h-[4.6em] items-center justify-center rounded-[0.4em] border-2 border-dashed border-accent bg-base/80 text-accent transition-colors hover:bg-accent hover:text-fg-inverse"
          >
            <span className="flex items-center gap-[0.35em] text-[1.8em] font-medium">
              <Plus aria-hidden className="size-[1.1em]" /> Yours next?
            </span>
          </Link>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute h-[0.9em] rounded-t-[0.3em] bg-[#d9d6d0]"
        style={{ left: `${LEFT - 1}em`, width: `${WIDTH + 2}em`, top: `${roof - 0.9}em` }}
      />
      <ol className="absolute" style={{ left: `${LEFT}em`, width: `${WIDTH}em`, top: `${roof}em` }}>
        {[...floors].reverse().map((c, i) => {
          const level = floors.length - 1 - i;
          return (
            <li
              key={c.key}
              className="animate-drop-in"
              style={{ height: `${height}em`, animationDelay: `${level * 110}ms` }}
            >
              <Link
                to={`/experience/${c.slug}`}
                className="group flex h-full items-center gap-[1.2em] border-b-[0.35em] border-[#d9d6d0] bg-[#232327] pl-[1.2em] pr-[1.4em] transition-colors hover:bg-accent hover:text-[#111113]"
              >
                <span className="size-[3.5em] shrink-0">
                  <Mark
                    src={c.logo}
                    label={c.name}
                    className="!size-full rounded-[22%] border-0 bg-white text-[#111113]"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[1.75em] font-medium leading-[1.15] tracking-[-0.01em]">
                    {shortName(c.name)}
                  </span>
                  <span className="block truncate font-mono text-[1.15em] leading-[1.25] text-fg-3 group-hover:text-[#111113]/70">
                    {companyPeriod(c)}
                  </span>
                </span>
                <span aria-hidden className="flex gap-[0.6em]">
                  {[0, 1, 2, 3].map((w) => (
                    <span
                      key={w}
                      className={
                        lit(level, w)
                          ? "scene-loop h-[2.5em] w-[1.9em] animate-window bg-[#ffb469] group-hover:bg-white"
                          : "h-[2.5em] w-[1.9em] bg-black/50 group-hover:bg-white"
                      }
                      style={{ animationDelay: `${-((level * 7 + w * 4) % 19)}s` }}
                    />
                  ))}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </Stage>
  );
}
