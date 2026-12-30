import { Link } from "react-router-dom";
import { Mark } from "@/components/cards";
import { schoolNameOf, schoolSlugOf } from "@/lib/schools";
import type { Education } from "@/types";
import { Stage } from "./SceneHero";

const SHELF = 47;
const COVERS = [
  { bg: "#ff5f00", ink: "#111113" },
  { bg: "#efe7d8", ink: "#1c1a17" },
  { bg: "#2c2c32", ink: "#f4f1ea" },
  { bg: "#8f3208", ink: "#ffe9da" },
];
const HEIGHTS = [37, 32, 35.5, 39.5];

const yearsOf = (e: Education) => Math.max(1, (e.end_year ?? new Date().getFullYear()) - (e.start_year ?? 0));
const span = (e: Education) =>
  e.is_current
    ? `${e.start_year ?? ""} – now`
    : e.start_year === e.end_year
      ? `${e.end_year ?? ""}`
      : `${e.start_year ?? ""} – ${e.end_year ?? ""}`;

/** Education: each school is a book, as thick as the years spent there. The open one still has its marker in. */
export function BookShelf({ education }: { education: Education[] }) {
  const books = [...education]
    .filter(schoolSlugOf)
    .sort((a, b) => (a.start_year ?? 0) - (b.start_year ?? 0) || Number(a.is_current) - Number(b.is_current))
    .slice(0, 5);
  if (!books.length) return null;
  const width = (e: Education) => 8.4 + Math.min(yearsOf(e), 14) * 0.42;
  const total = books.reduce((sum, e) => sum + width(e) + 0.5, 0);

  return (
    <Stage w={640} h={530}>
      <ul
        className="absolute flex items-end gap-[0.5em]"
        style={{ left: `${(64 - total) / 2}em`, bottom: `${53 - SHELF}em` }}
      >
        {books.map((e, i) => {
          const cover = COVERS[i % COVERS.length];
          const name = schoolNameOf(e)
            .replace(/\s*\(.*$/, "")
            .replace(/,.*$/, "");
          return (
            <li
              key={e.id}
              className="relative animate-drop-in"
              style={{
                width: `${width(e)}em`,
                height: `${HEIGHTS[i % HEIGHTS.length]}em`,
                animationDelay: `${i * 140}ms`,
              }}
            >
              <Link
                to={`/education/${schoolSlugOf(e)}`}
                aria-label={`${schoolNameOf(e)}, ${span(e)}`}
                className="absolute inset-0 block transition-transform duration-500 ease-out hover:-translate-y-[2em]"
              >
                {e.is_current && (
                  <>
                    <span
                      aria-hidden
                      className="scene-loop absolute -right-[0.2em] top-0 z-10 h-[15em] w-[2.6em] origin-top animate-sway bg-accent [clip-path:polygon(0_0,100%_0,100%_100%,50%_88%,0_100%)]"
                    />
                    <Cap />
                  </>
                )}
                <span
                  className="absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[0.5em] px-[0.6em] py-[1.6em] shadow-[0_2em_3em_-1.5em_rgb(0_0_0/0.9)]"
                  style={{
                    color: cover.ink,
                    background: `linear-gradient(90deg, rgb(0 0 0 / .28), rgb(255 255 255 / .14) 18%, transparent 40%, rgb(0 0 0 / .22)), ${cover.bg}`,
                  }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-[5.6em] h-[0.25em] bg-current opacity-50"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-[8em] h-[0.25em] bg-current opacity-50"
                  />
                  <span className="relative whitespace-nowrap font-mono text-[1.25em]">
                    {e.is_current ? "Now" : (e.end_year ?? "")}
                  </span>
                  <span
                    className="relative line-clamp-2 rotate-180 text-center text-[1.85em] font-medium leading-[1.1] tracking-[-0.02em] [writing-mode:vertical-rl]"
                    style={{ maxHeight: `${(HEIGHTS[i % HEIGHTS.length] - 15) / 1.85}em` }}
                  >
                    {name}
                  </span>
                  <span className="relative size-[4.8em]">
                    <Mark
                      src={e.school_logo}
                      label={schoolNameOf(e)}
                      className="!size-full rounded-full border-0 bg-white text-[#111113]"
                    />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div
        aria-hidden
        className="absolute inset-x-[2em] h-[1.5em] rounded-[0.3em] bg-gradient-to-b from-[#d9c8ad] to-[#a58d68] shadow-[0_2.5em_3em_-1em_rgb(0_0_0/0.8)]"
        style={{ top: `${SHELF}em` }}
      />
    </Stage>
  );
}

/** The mortarboard waiting on top of the degree in progress. */
function Cap() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 170 90"
      className="absolute left-1/2 top-[-6.6em] w-[17em] -translate-x-1/2 overflow-visible"
    >
      <path
        d="M48 44v24c18 14 56 14 74 0V44Z"
        fill="#17171a"
        stroke="#f4f1ea"
        strokeOpacity=".5"
        strokeWidth="1.5"
      />
      <path
        d="M85 8 164 38 85 66 6 38Z"
        fill="#232327"
        stroke="#f4f1ea"
        strokeOpacity=".6"
        strokeWidth="1.5"
      />
      <g className="scene-loop animate-sway [animation-duration:3.4s] [transform-box:view-box] [transform-origin:28px_46px]">
        <path d="M28 46v26" stroke="#ff5f00" strokeWidth="3" />
        <path d="M23 70h10l3 20H20Z" fill="#ff5f00" />
      </g>
      <path d="M85 37 28 46" stroke="#ff5f00" strokeWidth="3" fill="none" />
      <circle cx="85" cy="37" r="3.5" fill="#ff5f00" />
    </svg>
  );
}
