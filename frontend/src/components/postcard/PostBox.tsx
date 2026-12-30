/** Engraved highlights down the round body: x, top, bottom, and how strong. */
const SHINE = [
  [37, 92, 286, 0.95],
  [41, 92, 286, 0.6],
  [45, 96, 280, 0.4],
  [49.5, 104, 262, 0.25],
  [121, 96, 286, 0.3],
  [124.5, 92, 286, 0.45],
] as const;

/** A Sri Lankan pillar box in the same black ink as the people around it. */
export function PostBox() {
  const ink = "rgb(17 17 19)";
  return (
    <svg viewBox="0 0 160 320" aria-hidden className="h-full w-auto overflow-visible">
      <g fill={ink} stroke={ink} strokeLinejoin="round">
        {/* Plinth */}
        <path d="M20 320v-13q60 9 120 0v13Z" />
        <path d="M26 306v-14q54 9 108 0v14q-54 9-108 0Z" />
        {/* Body */}
        <path d="M31 84h98v210q-49 9-98 0Z" />
        {/* Cap: rim, then dome */}
        <path d="M21 66q59-9 118 0v13q-59 12-118 0Z" />
        <path d="M29 62C32 34 56 20 80 20s48 14 51 42q-51-8-102 0Z" />
        <path d="M71 21q0-11 9-11t9 11Z" />
      </g>
      <g fill="none" stroke="white" strokeLinecap="round">
        {SHINE.map(([x, a, b, o]) => (
          <path key={x} d={`M${x} ${a}V${b}`} strokeWidth="1.700" opacity={o} />
        ))}
        <path d="M22 78q58 12 116 0" strokeWidth="1.600" opacity="0.9" />
        <path d="M23 67q57-8 114 0" strokeWidth="1.600" opacity="0.9" />
        <path d="M31 87q49 8 98 0" strokeWidth="1.200" opacity="0.5" />
        <path d="M27 293q53 9 106 0" strokeWidth="1.600" opacity="0.9" />
        <path d="M21 308q59 9 118 0" strokeWidth="1.600" opacity="0.9" />
        {/* Light running round the dome */}
        <path d="M37 55c4-15 14-24 27-28" strokeWidth="2.200" opacity="0.95" />
        <path d="M43 55c3-12 11-20 22-24" strokeWidth="1.400" opacity="0.55" />
        <path d="M50 54c2-9 8-16 16-20" strokeWidth="1.200" opacity="0.35" />
        <path d="M122 55c-3-9-8-16-15-21" strokeWidth="1.400" opacity="0.5" />
        {/* Collection door */}
        <path d="M57 176q23 4 46 0v98q-23 5-46 0Z" strokeWidth="1.700" opacity="0.9" />
        <path d="M108 190v14M108 246v14" strokeWidth="3" opacity="0.9" />
      </g>
      {/* The mouth, with its hood */}
      <path d="M50 105q30 5 60 0v21q-30 5-60 0Z" fill="white" />
      <path d="M55 112q25 4 50 0v8q-25 4-50 0Z" fill={ink} />
      {/* Collection plate and lock */}
      <path d="M64 188q16 2.600 32 0v34q-16 2.600-32 0Z" fill="white" />
      <g stroke={ink} strokeWidth="1.500" strokeLinecap="round" fill="none">
        <path d="M69 204q11 1.600 22 0M69 210q11 1.600 22 0M69 216q7 1.200 14 0.700" />
      </g>
      <text
        x="80"
        y="199"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        letterSpacing="0.6"
        fill={ink}
        fontFamily="Geist Mono Variable, monospace"
      >
        TODAY
      </text>
      <circle cx="80" cy="241" r="4.500" fill="rgb(255 95 0)" stroke="white" strokeWidth="1.400" />
      <path d="M80 240v4" stroke="white" strokeWidth="1.500" strokeLinecap="round" />
      <text
        x="80"
        y="152"
        textAnchor="middle"
        fontSize="17"
        fontWeight="700"
        letterSpacing="4"
        fill="white"
        fontFamily="Geist Variable, sans-serif"
      >
        POST
      </text>
    </svg>
  );
}
