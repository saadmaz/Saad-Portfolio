import { useEffect, useState } from "react";
import { Stage } from "./SceneHero";

const KEYS = [10, 10, 9];

/** Splits a title into typewriter lines. */
function wrapLines(text: string, width = 24, max = 4) {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines.length > max ? [...lines.slice(0, max - 1), `${lines[max - 1]}…`] : lines;
}

/** Publications: a typewriter. It types the newest title, or owns up to the page being empty. */
export function BlankPage({ title }: { title?: string }) {
  const lines = title ? wrapLines(title) : ["Every paper starts", "with a blank page.", "", "This is mine."];
  // The first line is there from the start; the rest is typed.
  const text = lines.join("\n");
  const [typed, setTyped] = useState(lines[0].length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setTyped(text.length);
    setTyped(text.indexOf("\n") === -1 ? text.length : text.indexOf("\n"));
    let timer = 0;
    const strike = () => {
      setTyped((n) => {
        if (n < text.length) timer = window.setTimeout(strike, text[n] === "\n" ? 520 : 85 + ((n * 37) % 70));
        return Math.min(text.length, n + 1);
      });
    };
    timer = window.setTimeout(strike, 1400);
    return () => window.clearTimeout(timer);
  }, [text]);

  const shown = text.slice(0, typed).split("\n");
  const column = shown[shown.length - 1].length;
  const row = shown.length - 1;
  const key = typed < text.length ? (typed * 7) % 29 : -1;

  return (
    <Stage w={640} h={560}>
      <div
        aria-hidden
        className="absolute inset-0 transition-transform duration-100 ease-linear"
        style={{ transform: `translateX(${(12 - column) * 0.28}em)` }}
      >
        <div
          className="absolute left-[14em] top-[3em] h-[30em] w-[36em] bg-[#fbf7f0] px-[3.4em] pt-[14em] text-[#1c1a17] shadow-[0_2em_5em_-2em_rgb(0_0_0/0.8)] transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${(3 - row) * 2.6}em)` }}
        >
          <p className="whitespace-pre font-mono text-[1.95em] leading-[1.45]">
            {text.slice(0, typed)}
            <span className="scene-loop ml-[0.08em] inline-block h-[1em] w-[0.55em] translate-y-[0.15em] animate-caret bg-accent" />
          </p>
        </div>
        <svg viewBox="0 0 640 560" className="absolute inset-0 size-full overflow-visible">
          <rect x="70" y="322" width="500" height="46" rx="10" fill="#26262b" />
          <rect x="70" y="322" width="500" height="14" rx="7" fill="#3b3b42" />
          <rect x="44" y="330" width="30" height="30" rx="6" fill="#d9d6d0" />
          <rect x="566" y="330" width="30" height="30" rx="6" fill="#d9d6d0" />
          <path d="M58 330 26 292" stroke="#d9d6d0" strokeWidth="7" strokeLinecap="round" />
        </svg>
      </div>
      <svg aria-hidden viewBox="0 0 640 560" className="absolute inset-0 size-full overflow-visible">
        <ellipse cx="320" cy="548" rx="300" ry="12" fill="#000" opacity=".45" />
        <path d="M120 360h400l22 40 34 128a16 16 0 0 1-16 18H80a16 16 0 0 1-16-18L98 400Z" fill="#ff5f00" />
        <path d="M120 360h400l22 40H98Z" fill="#ff8a47" />
        <path d="M250 372h140l-14 18H264Z" fill="#111113" />
        <path d="M112 418h416l28 104H84Z" fill="#17171a" />
        {KEYS.map((count, r) =>
          Array.from({ length: count }, (_, i) => {
            const id = KEYS.slice(0, r).reduce((a, b) => a + b, 0) + i;
            const cx = 320 + (i - (count - 1) / 2) * (38 + r * 1.5);
            return (
              <g
                key={id}
                style={{ transform: `translateY(${id === key ? 5 : 0}px)` }}
                className="transition-transform duration-75"
              >
                <circle cx={cx} cy={438 + r * 27 + 3} r="11.5" fill="#000" />
                <circle cx={cx} cy={438 + r * 27} r="11.5" fill={id === key ? "#ff5f00" : "#f4f1ea"} />
              </g>
            );
          }),
        )}
        <rect x="200" y="512" width="240" height="13" rx="6.5" fill="#f4f1ea" />
      </svg>
    </Stage>
  );
}
