import { forwardRef, type SVGProps } from "react";

const INK = "rgb(17 17 19)";
const PAPER = "rgb(250 249 245)";

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={INK} stroke={PAPER} strokeWidth="1.4" />
      <g data-wheel>
        <circle r={r * 0.56} fill={PAPER} stroke={INK} strokeWidth="1.2" />
        {[0, 60, 120].map((a) => (
          <path
            key={a}
            d={`M0 ${-r * 0.5}V${r * 0.5}`}
            transform={`rotate(${a})`}
            stroke={INK}
            strokeWidth="1.3"
          />
        ))}
        <circle r={r * 0.17} fill={INK} />
      </g>
    </g>
  );
}

/** A three-wheeler in ink and orange, facing right. The wheels sit on y = 92. `data-wheel` parts can be spun. */
export const TukTuk = forwardRef<SVGSVGElement, SVGProps<SVGSVGElement>>(function TukTuk(props, ref) {
  return (
    <svg ref={ref} viewBox="0 0 128 94" aria-hidden {...props}>
      <g strokeLinejoin="round" strokeLinecap="round">
        {/* Inside of the cabin, back seat and driver. */}
        <path d="M17 42L22 17H84L97 47L90 66H20Z" fill="rgb(38 38 42)" />
        <path d="M23 64V44c0-4 3-6 7-6h6c4 0 6 2 6 6v20Z" fill={PAPER} stroke={INK} strokeWidth="1.6" />
        <path d="M28 44v16M34 43v17" stroke={INK} strokeWidth="0.9" opacity="0.6" />
        <path
          d="M60 66c-1-13 1-22 9-24 7 0 10 5 11 12l9 1-1 5-13 1-1 6Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth="1.7"
        />
        <path d="M66 47c-2 5-2 10-1 16M70 52c2 3 4 4 8 4" fill="none" stroke={INK} strokeWidth="1" />
        <path
          d="M66 31c0-6 3-9 8-9s8 3 8 9-3 11-8 11-8-5-8-11Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth="1.6"
        />
        <path d="M65 34c-2-9 2-15 9-15 6 0 9 3 9 7-5 1-9 0-12 1-1 4-2 6-6 7Z" fill={INK} />
        {/* Steering column. */}
        <path d="M88 60l6-13M85 47l8-1" stroke={PAPER} strokeWidth="2.2" fill="none" />
        {/* Windscreen. */}
        <path d="M85 16l15 32" stroke={PAPER} strokeWidth="5" />
        <path d="M85 16l15 32" stroke={INK} strokeWidth="2.4" />
        <path d="M44 20v44" stroke={PAPER} strokeWidth="4.4" />
        <path d="M44 20v44" stroke={INK} strokeWidth="2.2" />
        {/* Canvas roof. */}
        <path
          d="M11 46C10 26 14 9 32 6c18-2 36-2 50 0 6 1 9 5 11 11l-8 3H30c-6 2-8 12-8 26Z"
          fill={INK}
          stroke={PAPER}
          strokeWidth="1.6"
        />
        <path
          d="M17 40c0-13 3-23 12-27M34 9.500c14-1.500 30-1.500 44 0M13 46h9M36 14h42"
          fill="none"
          stroke={PAPER}
          strokeWidth="0.9"
          opacity="0.55"
        />
        {/* Bodywork. */}
        <path
          d="M9 47h36v17c0 2 1 3 3 3h36c3 0 5-2 6-4l8-17c9 1 17 8 19 18 1 4 0 8-1 11-4-7-10-10-16-9-7 1-11 6-12 13H43c-1-9-7-14-15-14S14 70 13 78c-3-1-4-3-4-6Z"
          fill="rgb(255 95 0)"
          stroke={INK}
          strokeWidth="2.200"
        />
        <path d="M13 54h28M48 72h38M99 51c7 2 12 6 14 13" fill="none" stroke={PAPER} strokeWidth="1.8" />
        <path
          d="M37 58l-4 5M41 58l-7 9M53 75l3-3M58 75l3-3M63 75l3-3M103 58l-4 6M107 60l-4 5M12 60l5-4M12 65l9-7"
          stroke={INK}
          strokeWidth="1"
          opacity="0.75"
        />
        {/* Mudguard, headlight, mirror and tail light. */}
        <path d="M91 79c1-9 6-14 13-14 6 0 11 3 14 9" fill="none" stroke={INK} strokeWidth="4" />
        <circle cx="116" cy="58" r="4.600" fill={PAPER} stroke={INK} strokeWidth="1.8" />
        <path d="M99 40l5-5" stroke={PAPER} strokeWidth="1.8" />
        <ellipse cx="106" cy="33" rx="3" ry="4" fill={PAPER} stroke={INK} strokeWidth="1.3" />
        <path d="M8 56h4v7H8Z" fill={PAPER} stroke={INK} strokeWidth="1.200" />
      </g>
      <Wheel x={28} y={80} r={12} />
      <Wheel x={105} y={81} r={11} />
    </svg>
  );
});
