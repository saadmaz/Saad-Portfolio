import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { StageBadge } from "@/components/cards";
import { resizedImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";
import { Stage } from "./SceneHero";

/** Three plans a screen might start from, so the sketches don't all look alike. */
const PLANS = [
  [
    "M30 32H92M400 32H440M460 32H500M520 32H570",
    "M30 92H300M30 122H250M30 158H220M30 176H190",
    "M30 208H120V238H30Z",
    "M350 78H570V240H350ZM350 240 430 150 480 200 520 164 570 214",
    "M30 276H190V350H30ZM220 276H380V350H220ZM410 276H570V350H410Z",
  ],
  [
    "M30 32H92M460 32H500M520 32H570",
    "M150 96H450M200 128H400",
    "M245 156H355V186H245Z",
    "M30 216H570V350H30Z",
    "M30 350 170 260 270 320 390 240 570 350",
  ],
  [
    "M130 0V375",
    "M24 32H100M24 78H90M24 104H100M24 130H82M24 156H96",
    "M160 28H290V98H160ZM306 28H436V98H306ZM452 28H576V98H452Z",
    "M160 122H576V240H160ZM176 220 240 180 300 200 370 150 440 176 560 138",
    "M160 270H576M160 298H576M160 326H576M160 354H576",
  ],
];

/** Projects: each one starts as a pencil plan, then the real thing is pulled down over it. */
export function SketchToShipped({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  // `built` stays true for the first one: it is the picture the page arrives with.
  const [{ at, built }, setTurn] = useState({ at: 0, built: true });
  const n = projects.length;

  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const el = root.current;
      if (document.hidden || el?.closest('[data-awake="false"]') || el?.matches(":hover, :focus-within"))
        return;
      setTurn((t) => ({ at: (t.at + 1) % n, built: false }));
    }, 6000);
    return () => window.clearInterval(timer);
  }, [n]);

  const project = projects[at % n];
  if (!project) return null;
  const next = projects[(at + 1) % n];
  const shot = resizedImage(project.heroImage || project.image || "", "(min-width: 1024px) 45vw, 92vw");
  const nextShot = resizedImage(next.heroImage || next.image || "", "(min-width: 1024px) 45vw, 92vw");

  return (
    <Stage w={640} h={510}>
      <div ref={root} className="absolute inset-0">
        <div
          aria-hidden
          className="absolute inset-[1em_1em_9em_5em] rotate-[4deg] rounded-[1.4em] border border-dashed border-fg/20"
        />
        <div
          aria-hidden
          className="absolute inset-[2em_2em_8.5em_4em] rotate-[1.6deg] rounded-[1.4em] border border-fg/15 bg-surface/60"
        />
        <Link
          to={`/projects/${project.slug}`}
          className="group absolute inset-x-[2em] top-[2em] block [transform:perspective(1200px)_rotateY(-9deg)_rotateX(4deg)] transition-transform duration-500 ease-out hover:[transform:perspective(1200px)]"
        >
          <span className="block overflow-hidden rounded-[1.2em] border border-line-3 bg-[#17171a] shadow-[0_4em_7em_-3em_rgb(0_0_0/0.9)]">
            <span
              aria-hidden
              className="flex h-[2.6em] items-center gap-[0.7em] border-b border-line-2 px-[1.2em]"
            >
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn("size-[0.9em] rounded-full", i ? "bg-fg/20" : "bg-accent")} />
              ))}
            </span>
            <span key={at} className="relative block aspect-[16/10] overflow-hidden bg-[#f4f1ea]">
              <svg aria-hidden viewBox="0 0 600 375" className="absolute inset-0 size-full" fill="none">
                <path
                  d="M0 75H600M0 150H600M0 225H600M0 300H600M100 0V375M200 0V375M300 0V375M400 0V375M500 0V375"
                  stroke="#1c1a17"
                  strokeOpacity=".07"
                />
                {PLANS[at % PLANS.length].map((d, i) => (
                  <path
                    key={d}
                    d={d}
                    pathLength={1}
                    stroke={i === 2 ? "#ff5f00" : "#1c1a17"}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={cn(!built && "animate-sketch")}
                    style={{ strokeDasharray: 1, animationDelay: `${i * 260}ms` }}
                  />
                ))}
              </svg>
              <img
                src={shot.src}
                srcSet={shot.srcSet}
                sizes={shot.sizes}
                alt={project.altText || `${project.title} screenshot`}
                fetchPriority={built ? "high" : undefined}
                decoding="async"
                className={cn(
                  "absolute inset-0 size-full object-cover object-top",
                  !built && "animate-unroll",
                )}
              />
              {!built && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-full animate-unroll-bar border-b-[0.35em] border-accent"
                />
              )}
            </span>
          </span>
        </Link>
        <img
          src={nextShot.src}
          srcSet={nextShot.srcSet}
          sizes={nextShot.sizes}
          alt=""
          loading="lazy"
          className="invisible absolute bottom-0 size-px"
        />
        <div className="absolute inset-x-[2em] bottom-0 flex items-center justify-between gap-4">
          <Link
            to={`/projects/${project.slug}`}
            className="flex min-w-0 items-center gap-2 text-sm font-medium transition-colors hover:text-accent md:text-[1rem]"
          >
            <span className="truncate">{project.title}</span>
            <ArrowUpRight aria-hidden className="size-4 shrink-0" />
          </Link>
          <StageBadge stage={project.stage} />
        </div>
      </div>
    </Stage>
  );
}
