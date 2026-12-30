import { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LostRider } from "./LostRider";

const SIGNS = [
  { to: "/", label: "Home", side: "left" },
  { to: "/projects", label: "Projects", side: "right" },
  { to: "/blog", label: "Blog", side: "left" },
  { to: "/contact", label: "Contact", side: "right" },
] as const;

/** Night street for the 404 page: a flickering lamp, a lost delivery rider and a signpost that works. */
export function LostScene() {
  const [walkTo, setWalkTo] = useState<number | null>(null);
  return (
    <div
      className="absolute inset-x-0 bottom-0 h-[46dvh] md:h-[62dvh]"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        // Keep them clear of the signpost.
        setWalkTo(Math.min(0.62, Math.max(0.08, (e.clientX - r.left) / r.width)));
      }}
      onPointerLeave={() => setWalkTo(null)}
    >
      {/* Lamp light: the cone and the pool it leaves on the pavement. */}
      <div aria-hidden className="absolute inset-0 animate-lamp motion-reduce:animate-none">
        <div className="absolute bottom-[9%] left-[8%] h-[91%] w-[62%] bg-[linear-gradient(180deg,rgb(255_170_100/0.34),rgb(255_95_0/0.05))] [clip-path:polygon(47%_0,53%_0,100%_100%,0_100%)] md:left-[32%] md:w-[40%]" />
        <div className="absolute bottom-[3%] left-[4%] h-[13%] w-[70%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(255_150_70/0.5),transparent)] md:left-[28%] md:w-[48%]" />
        <div className="absolute left-[39%] top-0 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_200_150/0.9),transparent)] md:left-[52%]" />
      </div>
      <svg
        aria-hidden
        viewBox="0 0 60 300"
        preserveAspectRatio="xMidYMin meet"
        className="absolute left-[39%] top-[-1.5%] h-[92.5%] -translate-x-[77%] overflow-visible md:left-[52%]"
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
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-[7.5%] h-px bg-gradient-to-r from-transparent via-fg/30 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-[4.5%] h-[62%] md:h-[66%]">
        <LostRider to={walkTo} />
      </div>

      <nav
        aria-label="Ways back"
        className="absolute bottom-[7.5%] right-[5%] flex h-[88%] w-[9.5rem] flex-col items-center gap-2 md:right-[12%] md:h-[80%] md:w-[15rem] md:gap-3"
      >
        <span
          aria-hidden
          className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 rounded-t-full border border-fg/70 bg-[rgb(17_17_19)]"
        />
        {SIGNS.map((s) => {
          const left = s.side === "left";
          return (
            <Link
              key={s.to}
              to={s.to}
              onPointerEnter={(e) => e.pointerType === "mouse" && setWalkTo(0.62)}
              onFocus={() => setWalkTo(0.62)}
              onBlur={() => setWalkTo(null)}
              className={cn(
                "relative flex h-11 w-[82%] items-center bg-fg text-base font-medium text-fg-inverse transition-[transform,background-color,color] duration-500 ease-[cubic-bezier(0.34,1.9,0.5,1)] hover:bg-accent hover:text-white focus-visible:bg-accent md:h-14 md:text-xl",
                left
                  ? "origin-right -translate-x-[10%] -rotate-2 justify-start pl-8 [clip-path:polygon(12%_0,100%_0,100%_100%,12%_100%,0_50%)] hover:-rotate-[7deg] md:pl-12"
                  : "origin-left translate-x-[10%] rotate-1 justify-end pr-8 [clip-path:polygon(0_0,88%_0,100%_50%,88%_100%,0_100%)] hover:rotate-[7deg] md:pr-12",
              )}
            >
              {s.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
