import { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Courier } from "@/components/courier/Courier";

const SIGNS = [
  { to: "/experience", label: "Experience", side: "left" },
  { to: "/blog", label: "Blog", side: "right" },
  { to: "/contact", label: "Contact", side: "left" },
] as const;

/**
 * The street behind the 404 card: a flickering lamp, a signpost that works, and a delivery rider pacing up
 * and down, blurred whenever they pass behind the glass.
 */
export function LostScene() {
  const [walkTo, setWalkTo] = useState<number | null>(null);
  return (
    <div
      className="absolute inset-0"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        // Keep them clear of the signpost.
        setWalkTo(Math.min(0.72, Math.max(0.06, (e.clientX - r.left) / r.width)));
      }}
      onPointerLeave={() => setWalkTo(null)}
    >
      {/* Lamp, with the light it throws down the street. */}
      <div
        aria-hidden
        className="absolute bottom-[5dvh] left-[3%] h-[24dvh] w-[9rem] lg:left-[clamp(2rem,9vw,11rem)] lg:h-[62dvh] lg:w-[20rem]"
      >
        <div className="absolute inset-0 animate-lamp motion-reduce:animate-none">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(255_170_100/0.38),rgb(255_95_0/0.03))] [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)]" />
          <div className="absolute inset-x-[-14%] bottom-[-4%] h-[13%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(255_150_70/0.5),transparent)]" />
          <div className="absolute left-1/2 top-0 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_200_150/0.95),transparent)] lg:size-28" />
        </div>
        <svg
          viewBox="0 0 60 300"
          preserveAspectRatio="xMidYMax meet"
          className="absolute bottom-0 left-1/2 h-[102%] -translate-x-[77%] overflow-visible"
        >
          <path d="M8 300V24C8 8 20 2 46 2" fill="none" stroke="rgb(245 245 242)" strokeWidth="5" />
          <path d="M8 300V24C8 8 20 2 46 2" fill="none" stroke="rgb(17 17 19)" strokeWidth="2.6" />
          <path
            d="M34 9c1-7 6-10 12-10s11 3 12 10Z"
            fill="rgb(17 17 19)"
            stroke="rgb(245 245 242)"
            strokeWidth="1.4"
          />
          <path d="M1 300v-16h14v16Z" fill="rgb(17 17 19)" stroke="rgb(245 245 242)" strokeWidth="1.4" />
        </svg>
      </div>

      <div
        aria-hidden
        className="absolute inset-x-0 bottom-[5dvh] h-px bg-gradient-to-r from-transparent via-fg/35 to-transparent"
      />

      <nav
        aria-label="Other ways"
        className="absolute bottom-[5dvh] right-[3%] flex h-[20dvh] w-[7rem] flex-col items-center gap-1.5 pt-2 lg:right-[clamp(1.5rem,7vw,9rem)] lg:h-[50dvh] lg:w-[13rem] lg:gap-3 lg:pt-5 [@media(max-height:500px)]:hidden"
      >
        <span
          aria-hidden
          className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 rounded-t-full border border-fg/70 bg-[rgb(17_17_19)] lg:w-2.5"
        />
        {SIGNS.map((s) => (
          <Link
            key={s.to}
            to={s.to}
            onPointerEnter={(e) => e.pointerType === "mouse" && setWalkTo(0.72)}
            onFocus={() => setWalkTo(0.72)}
            onBlur={() => setWalkTo(null)}
            className={cn(
              "relative flex h-8 w-[88%] items-center bg-fg text-[0.8125rem] font-medium text-fg-inverse transition-[transform,background-color,color] duration-500 ease-[cubic-bezier(0.34,1.9,0.5,1)] hover:bg-accent hover:text-white focus-visible:bg-accent lg:h-12 lg:text-lg",
              s.side === "left"
                ? "origin-right -translate-x-[8%] -rotate-2 justify-start pl-5 [clip-path:polygon(12%_0,100%_0,100%_100%,12%_100%,0_50%)] hover:-rotate-[7deg] lg:pl-10"
                : "origin-left translate-x-[8%] rotate-1 justify-end pr-5 [clip-path:polygon(0_0,88%_0,100%_50%,88%_100%,0_100%)] hover:rotate-[7deg] lg:pr-10",
            )}
          >
            {s.label}
          </Link>
        ))}
      </nav>

      <div className="pointer-events-none absolute inset-x-0 bottom-[3.5dvh] h-[17dvh] lg:h-[42dvh]">
        <Courier to={walkTo} />
      </div>
    </div>
  );
}
