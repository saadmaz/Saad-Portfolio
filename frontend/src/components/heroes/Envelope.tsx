import type { ReactNode } from "react";

/** Newsletter: the sign-up form is the letter, half out of its envelope. */
export function Envelope({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-center lg:absolute lg:inset-0 lg:pt-[5rem]">
      <svg
        aria-hidden
        viewBox="0 0 700 620"
        fill="none"
        className="pointer-events-none absolute inset-0 hidden size-full overflow-visible lg:block"
      >
        <path
          d={FLIGHT}
          stroke="rgb(var(--ink) / 0.28)"
          strokeWidth="2"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
        <g className="scene-loop animate-flight" style={{ offsetPath: `path("${FLIGHT}")` }}>
          <path d="M-22-14 24 0-22 14-13 0Z" fill="#fbf7f0" />
          <path d="M-13 0 24 0-22 14Z" fill="#cfc6b6" />
        </g>
      </svg>
      <div className="relative w-full max-w-[33rem]">
        {/* The back of the envelope, and its open flap. */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 top-[42%]">
          <div className="absolute inset-x-0 bottom-[calc(100%-1px)] h-[8rem] bg-[#a83e00] [clip-path:polygon(0_100%,50%_0,100%_100%)]" />
          <div className="absolute inset-0 rounded-b-[1rem] bg-[#8a3300]" />
        </div>
        <div className="theme-light relative mx-[1.1rem] animate-letter rounded-t-[0.5rem] px-5 pb-[8.5rem] pt-6 shadow-[0_-1rem_3rem_-1rem_rgb(0_0_0/0.45)] sm:mx-8 sm:px-8 sm:pt-8">
          {children}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[9.5rem] drop-shadow-[0_-0.4rem_0.6rem_rgb(0_0_0/0.25)]"
        >
          <div className="absolute inset-0 rounded-b-[1rem] bg-[#ff5f00] [clip-path:polygon(0_0,50%_46%,100%_0,100%_100%,0_100%)]" />
          <div className="absolute inset-0 rounded-b-[1rem] bg-[#ff7a26] [clip-path:polygon(0_100%,50%_40%,100%_100%)]" />
        </div>
      </div>
    </div>
  );
}

const FLIGHT = "M-40 150C80 20 190 20 220 90S130 170 160 70 420-30 760 60";
