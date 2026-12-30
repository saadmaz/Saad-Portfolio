/** Widths of the sun's reflection on the water, top to bottom. */
const WATER = [250, 214, 236, 170, 196, 120, 148, 76, 92, 40];

/** The front of the postcard: the Lotus Tower and the last of the sun over Colombo. */
export function PictureSide() {
  return (
    <svg
      viewBox="0 0 640 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className="absolute inset-0 size-full rounded-[3px]"
    >
      <rect width="640" height="400" fill="rgb(17 17 19)" />
      <clipPath id="postcard-sky">
        <rect width="640" height="272" />
      </clipPath>
      <g clipPath="url(#postcard-sky)">
        <circle cx="440" cy="236" r="138" fill="rgb(255 95 0)" />
        {/* Thin cloud lines cut across the sun */}
        {[150, 176, 198, 217, 233, 247, 259].map((y, i) => (
          <path key={y} d={`M280 ${y}H600`} stroke="rgb(17 17 19)" strokeWidth={1.5 + i * 0.9} />
        ))}
        {/* Lotus Tower */}
        <g fill="rgb(253 252 248)">
          <path d="M434 272l3.500-150h5l3.500 150Z" />
          <path d="M426 272q8-14 9-34h10q1 20 9 34Z" />
          <path d="M437 124c-15-6-23-19-22-38 8 3 13 8 16 15 0-13 3-23 9-31 6 8 9 18 9 31 3-7 8-12 16-15 1 19-7 32-22 38Z" />
          <path d="M438.800 72l.700-46h1l.700 46Z" />
        </g>
        {/* Skyline */}
        <path
          d="M0 272v-22h26v-26h22v18h20v-44h26v60h18v-30h30v16h22v-38h8v-12h10v12h8v52h26v-22h34v14h24v-30h20v38h40v-14h30v28Zm500 0v-18h22v-24h24v30h16v-46h22v34h20v-16h36v40Z"
          fill="rgb(253 252 248)"
        />
        <path
          d="M8 258h8M34 234h6M34 246h6M78 210h6M78 222h6M78 234h6M120 240h6M132 240h6M176 218h6M176 230h6M230 250h6M252 250h6M310 240h6M530 242h6M568 226h6M568 238h6M604 256h6"
          stroke="rgb(17 17 19)"
          strokeWidth="4"
        />
      </g>
      <path d="M0 272H640" stroke="rgb(253 252 248)" strokeWidth="2" />
      <g stroke="rgb(255 95 0)" strokeWidth="4" strokeLinecap="round">
        {WATER.map((w, i) => (
          <path key={i} d={`M${440 - w / 2} ${284 + i * 11}h${w}`} />
        ))}
      </g>
      <g fill="rgb(253 252 248)" fontFamily="Geist Variable, sans-serif">
        <text x="32" y="54" fontSize="15" letterSpacing="0.6" opacity="0.75">
          Greetings from
        </text>
        <text x="27" y="118" fontSize="74" fontWeight="600" letterSpacing="-4">
          Colombo
        </text>
      </g>
    </svg>
  );
}
