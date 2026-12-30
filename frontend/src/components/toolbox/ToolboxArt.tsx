const INK = "rgb(17 17 19)";

/** An open orange toolbox in ink, drawn upright with its mouth at the top. */
export function ToolboxArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 150" aria-hidden className={className}>
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        {/* Lid, swung open behind. */}
        <path d="M14 60L4 18C3 12 7 9 12 9H176c6 0 9 4 8 9l-6 42Z" fill="rgb(214 78 0)" />
        <path d="M66 9V2c0-4 3-6 7-6h42c4 0 7 2 7 6v7" fill="none" strokeWidth="7" />
        <path d="M22 22h146M28 34l-6-8M40 34l-6-8M52 34l-6-8" strokeWidth="2" fill="none" />
        {/* Dark inside, then the box. */}
        <path d="M14 58H180l-8 16H22Z" fill={INK} />
        <path d="M10 70H188l-6 68c0 6-4 9-9 9H25c-5 0-9-3-9-9Z" fill="rgb(255 95 0)" />
        <path d="M6 62H192v14H6Z" fill="rgb(255 122 46)" />
        <path d="M42 66h20v22H42ZM136 66h20v22h-20Z" fill="rgb(250 249 245)" />
        <path d="M52 78v5M146 78v5" strokeWidth="3" />
        <path d="M72 102h54v24H72Z" fill="rgb(250 249 245)" strokeWidth="3" />
        <path
          d="M80 111h38M80 118h24M24 132l9-12M32 137l14-19M41 139l12-16M160 138l14-18M168 139l8-10M152 137l10-13"
          strokeWidth="2"
          fill="none"
        />
      </g>
    </svg>
  );
}
