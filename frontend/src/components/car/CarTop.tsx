import { useId, type SVGProps } from "react";

const BODY =
  "M50 4C68 4 82 9 87 20C91 30 92 44 91 60C90 74 89 86 89 100C89 116 91 130 92 146C93 166 92 186 88 200C84 210 70 214 50 214C30 214 16 210 12 200C8 186 7 166 8 146C9 130 11 116 11 100C11 86 10 74 9 60C8 44 9 30 13 20C18 9 32 4 50 4Z";

/** The same white coupe from above, facing up. */
export function CarTop(props: SVGProps<SVGSVGElement>) {
  const id = `cart-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 100 218" aria-hidden {...props}>
      <defs>
        <linearGradient id={`${id}-paint`} x1="8" x2="92" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="rgb(120 125 134)" />
          <stop offset="0.1" stopColor="rgb(214 217 223)" />
          <stop offset="0.3" stopColor="rgb(255 255 255)" />
          <stop offset="0.72" stopColor="rgb(240 242 245)" />
          <stop offset="0.9" stopColor="rgb(196 200 207)" />
          <stop offset="1" stopColor="rgb(104 108 117)" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="20" x2="80" y1="60" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="rgb(84 91 104)" />
          <stop offset="0.35" stopColor="rgb(27 29 34)" />
          <stop offset="1" stopColor="rgb(14 15 17)" />
        </linearGradient>
      </defs>
      <path d="M6 34h6v26H6ZM88 34h6v26h-6ZM5 154h6v28H5ZM89 154h6v28h-6Z" fill="rgb(16 16 18)" />
      <path d={BODY} fill={`url(#${id}-paint)`} stroke="rgb(40 42 48 / 0.7)" strokeWidth="1.200" />
      {/* Bonnet creases. */}
      <path
        d="M27 70C25 48 28 26 35 12M73 70C75 48 72 26 65 12"
        fill="none"
        stroke="rgb(90 95 105 / 0.45)"
        strokeWidth="1.600"
      />
      <path d="M36 66C35 46 38 28 42 14H50V66Z" fill="rgb(255 255 255 / 0.7)" />
      {/* Windscreen, side glass and rear window around the roof. */}
      <path
        d="M50 68C66 68 78 72 84 80C84 100 84 130 82 158C80 172 68 180 50 180S20 172 18 158C16 130 16 100 16 80C22 72 34 68 50 68Z"
        fill={`url(#${id}-glass)`}
      />
      <path
        d="M50 92C62 92 71 94 75 98C77 116 76 134 74 150C70 154 62 156 50 156S30 154 26 150C24 134 23 116 25 98C29 94 38 92 50 92Z"
        fill={`url(#${id}-paint)`}
      />
      <path
        d="M16 80L26 98M84 80L74 98M18 158L27 150M82 158L73 150"
        stroke="rgb(222 225 230)"
        strokeWidth="2.600"
      />
      <path d="M26 74C36 71 44 70 52 70L38 90C33 90.500 29 92 27 94L20 82Z" fill="rgb(255 255 255 / 0.16)" />
      <path
        d="M32 97C38 95 44 94.500 50 94.500V153C43 153 36 152 31 150C29 130 29 112 32 97Z"
        fill="rgb(255 255 255 / 0.65)"
      />
      {/* Mirrors, lamps, tail lights, boot line. */}
      <path
        d="M13 80C5 78 1 82 1 88L12 89ZM87 80C95 78 99 82 99 88L88 89Z"
        fill="rgb(228 231 235)"
        stroke="rgb(60 63 70)"
        strokeWidth="1"
      />
      <path
        d="M14 22C18 13 26 9 34 8C28 13 22 19 17 30ZM86 22C82 13 74 9 66 8C72 13 78 19 83 30Z"
        fill="rgb(255 248 232)"
        stroke="rgb(50 52 58)"
        strokeWidth="1"
      />
      <path
        d="M12 200C16 208 28 212 40 213L40 209C30 208 20 204 14 196ZM88 200C84 208 72 212 60 213L60 209C70 208 80 204 86 196Z"
        fill="rgb(225 30 20)"
      />
      <path d="M22 192C38 198 62 198 78 192" fill="none" stroke="rgb(90 95 105 / 0.5)" strokeWidth="1.300" />
    </svg>
  );
}
