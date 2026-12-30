import { forwardRef, useId, type SVGProps } from "react";

const SPOKES = [0, 72, 144, 216, 288];

function Wheel({ x, id }: { x: number; id: string }) {
  return (
    <g transform={`translate(${x} 107)`}>
      <circle r="31" fill={`url(#${id}-tyre)`} />
      <circle r="24.5" fill="rgb(20 20 23)" />
      <circle r="17" fill="rgb(92 94 100)" />
      <circle r="17" fill="none" stroke="rgb(58 60 65)" strokeWidth="1.5" strokeDasharray="2 3" />
      {/* Brake caliper: stays put while the wheel turns. */}
      <path d="M11 -15A18.500 18.500 0 0 1 18.500 3L13 2A13 13 0 0 0 7.500 -10.500Z" fill="rgb(255 95 0)" />
      <g data-wheel>
        {SPOKES.map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M-3.600 -4L-6.800 -23.600H-2.200L-0.300 -6Z" fill={`url(#${id}-rim)`} />
            <path d="M3.600 -4L6.800 -23.600H2.200L0.300 -6Z" fill="rgb(150 153 160)" />
          </g>
        ))}
        <circle r="5.600" fill={`url(#${id}-rim)`} />
        <circle r="2.200" fill="rgb(40 41 45)" />
      </g>
      <circle r="24.300" fill="none" stroke={`url(#${id}-rim)`} strokeWidth="2.200" />
      <path
        d="M-28 -6A28.600 28.600 0 0 1 -6 -28"
        fill="none"
        stroke="rgb(255 255 255 / 0.18)"
        strokeWidth="1.500"
      />
    </g>
  );
}

const BODY =
  "M24 114C15 111 12 101 13 88C14 74 18 63 29 56C50 51 74 47 96 38C132 20 172 11 216 11C262 11 296 25 330 48C372 51 416 58 444 71C459 79 465 92 463 105C462 113 457 117 448 117L411.500 117A37 37 0 1 0 340.500 117L139.500 117A37 37 0 1 0 68.500 117Z";

/** A white coupe in profile, facing right. The tyres touch y = 138. `data-wheel` parts can be spun. */
export const CarSide = forwardRef<SVGSVGElement, SVGProps<SVGSVGElement>>(function CarSide(props, ref) {
  const id = `car-${useId().replace(/:/g, "")}`;
  return (
    <svg ref={ref} viewBox="0 0 476 142" aria-hidden {...props}>
      <defs>
        <linearGradient id={`${id}-paint`} x1="0" x2="0" y1="11" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="rgb(255 255 255)" />
          <stop offset="0.36" stopColor="rgb(238 240 243)" />
          <stop offset="0.52" stopColor="rgb(250 251 252)" />
          <stop offset="0.6" stopColor="rgb(205 209 216)" />
          <stop offset="0.82" stopColor="rgb(158 163 172)" />
          <stop offset="1" stopColor="rgb(84 87 94)" />
        </linearGradient>
        <linearGradient id={`${id}-ends`} x1="12" x2="464" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="rgb(30 32 38 / 0.6)" />
          <stop offset="0.09" stopColor="rgb(30 32 38 / 0)" />
          <stop offset="0.88" stopColor="rgb(30 32 38 / 0)" />
          <stop offset="1" stopColor="rgb(30 32 38 / 0.45)" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="150" x2="250" y1="14" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="rgb(74 80 92)" />
          <stop offset="0.45" stopColor="rgb(26 28 33)" />
          <stop offset="1" stopColor="rgb(12 13 15)" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="rgb(250 251 252)" />
          <stop offset="1" stopColor="rgb(146 150 158)" />
        </linearGradient>
        <radialGradient id={`${id}-tyre`}>
          <stop offset="0.8" stopColor="rgb(14 14 16)" />
          <stop offset="0.93" stopColor="rgb(46 47 51)" />
          <stop offset="1" stopColor="rgb(18 18 20)" />
        </radialGradient>
        <radialGradient id={`${id}-ground`}>
          <stop offset="0" stopColor="rgb(0 0 0 / 0.75)" />
          <stop offset="1" stopColor="rgb(0 0 0 / 0)" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <ellipse cx="238" cy="136" rx="232" ry="8" fill={`url(#${id}-ground)`} />
      {/* Underside and wheel wells. */}
      <path d="M40 90H446V122H40Z" fill="rgb(9 9 11)" />
      <path d={BODY} fill={`url(#${id}-paint)`} />
      <path d={BODY} fill={`url(#${id}-ends)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {/* Light along the shoulder, shade under it, and a dark sill. */}
        <path d="M14 72C90 58 300 54 462 84V74C400 56 330 46 330 46L96 38Z" fill="rgb(255 255 255 / 0.5)" />
        <path d="M16 80C100 66 300 66 460 88C400 82 320 80 238 80S80 82 16 92Z" fill="rgb(70 75 86 / 0.28)" />
        <path d="M134 102C200 92 290 92 346 100L340 112H140Z" fill="rgb(255 255 255 / 0.28)" />
        <path d="M130 110H348V120H130Z" fill="rgb(22 23 26)" />
        <path d="M10 104H72V120H10ZM408 106C430 106 450 104 466 98V120H408Z" fill="rgb(28 29 33)" />
        <path d="M428 108H458" stroke="rgb(90 93 100)" strokeWidth="1.500" />
      </g>
      {/* Glasshouse, with its thin chrome edge. */}
      <path
        d="M112 48C146 29 180 19.500 216 19.500C254 19.500 283 31 309 49C296 52 240 54 190 54C160 54 126 53 112 48Z"
        fill={`url(#${id}-glass)`}
        stroke="rgb(30 31 35)"
        strokeWidth="2.500"
      />
      <path d="M150 33C172 24 196 21 212 21L188 53H166Z" fill="rgb(255 255 255 / 0.13)" />
      <path d="M232 21C240 22 248 24 254 26L240 53H226Z" fill="rgb(255 255 255 / 0.1)" />
      <path d="M205 19L199 54H208L215 19Z" fill="rgb(16 17 19)" />
      <path d="M262 53C264 44 268 40 274 40C279 40 281 44 281 50" fill="rgb(8 8 10)" />
      <path d="M110 49.500C130 55 250 57 311 50" fill="none" stroke="rgb(196 200 207)" strokeWidth="1.500" />
      {/* Panel gaps, handle, mirror. */}
      <path
        d="M204 55C199 72 199 92 204 110M312 51C326 66 330 84 326 100M204 110H318M330 48C360 52 392 58 420 68"
        fill="none"
        stroke="rgb(50 53 60 / 0.55)"
        strokeWidth="1.300"
      />
      <path d="M214 66H236" stroke="rgb(110 114 123)" strokeWidth="3.200" strokeLinecap="round" />
      <path d="M214 65H236" stroke="rgb(255 255 255 / 0.9)" strokeWidth="1.200" strokeLinecap="round" />
      <path d="M287 52C287 45 293 43 301 44C307 45 309 49 307 54L291 55Z" fill="rgb(240 242 245)" />
      <path d="M288 54C294 56 302 56 307 53L306 57H291Z" fill="rgb(30 31 35)" />
      {/* Lights: a slim lamp in front, a red bar behind. */}
      <path d="M416 72C432 74 446 79 455 88C442 88 428 84 416 72Z" fill="rgb(24 25 29)" />
      <path
        d="M420 74.500C434 76.500 445 81 452 86.500"
        fill="none"
        stroke="rgb(255 250 240)"
        strokeWidth="2.600"
      />
      <path d="M16 72C22 68 34 66 46 66L42 73C32 73 22 75 15 79Z" fill="rgb(190 20 16)" />
      <path
        d="M18 73C26 69.500 34 68.500 43 68.500"
        fill="none"
        stroke="rgb(255 120 90)"
        strokeWidth="1.400"
      />
      <path d={BODY} fill="none" stroke="rgb(20 21 24 / 0.5)" strokeWidth="1" />
      <path
        d="M98 38.500C134 21 174 12.500 216 12.500C260 12.500 294 26 328 48.500"
        fill="none"
        stroke="rgb(255 255 255)"
        strokeWidth="1.600"
      />
      <Wheel x={104} id={id} />
      <Wheel x={376} id={id} />
    </svg>
  );
});
