import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { OPENERS, mailLink } from "@/lib/postcard";
import { CONTACT } from "@/lib/site";
import { cn } from "@/lib/utils";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const TEETH = [
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => [
    [i * 10, 0],
    [i * 10, 100],
  ]),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((i) => [
    [0, i * 10],
    [80, i * 10],
  ]),
];

/** The site's own stamp; the perforations are bites of card colour along its edge. */
function Stamp() {
  return (
    <span className="relative block h-[5.625rem] w-[4.5rem] sm:h-[6.875rem] sm:w-[5.5rem]">
      <svg viewBox="0 0 80 100" aria-hidden className="absolute inset-0 size-full overflow-visible">
        <rect width="80" height="100" fill="rgb(233 230 221)" />
        <rect x="7.500" y="7.500" width="65" height="85" fill="rgb(17 17 19)" />
        {TEETH.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.300" fill="rgb(253 252 248)" />
        ))}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1">
        <LogoMark className="size-9 sm:size-11" />
        <span className="font-mono text-[0.5rem] uppercase tracking-[0.1em] text-white/75">Sri Lanka</span>
      </span>
    </span>
  );
}

/** Colombo's postmark, with the time there now. */
function Postmark({ time }: { time: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 190 100" aria-hidden className="h-full w-auto overflow-visible">
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="50" cy="50" r="46" />
        <circle cx="50" cy="50" r="29" />
        {[26, 42, 58, 74].map((y) => (
          <path key={y} d={`M102 ${y}c11-9 22 9 33 0s22 9 33 0 14 1 20 0`} />
        ))}
      </g>
      <path id={id} d="M50 50m-34 0a34 34 0 1 1 68 0a34 34 0 1 1 -68 0" fill="none" />
      <g fill="currentColor" fontFamily="Geist Mono Variable, monospace">
        <text fontSize="10.500" letterSpacing="3.100">
          <textPath href={`#${id}`}>COLOMBO · SRI LANKA ·</textPath>
        </text>
        <text x="50" y="54" fontSize="12" fontWeight="600" textAnchor="middle">
          {time}
        </text>
      </g>
    </svg>
  );
}

/**
 * The contact section's postcard. Visitors write on it, or start from an opener, and "Post it" hands the
 * message to their own email app as the postmark comes down.
 */
export function Postcard({ time }: { time: string }) {
  const card = useRef<HTMLDivElement>(null);
  const typing = useRef(0);
  const [message, setMessage] = useState("");
  const [ghost, setGhost] = useState("");
  const [posted, setPosted] = useState(0);

  // Until someone writes, the card writes itself once it is seen.
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const line = OPENERS[0].text;
    let timer = 0;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        if (calm()) return setGhost(line);
        let n = 0;
        timer = window.setInterval(() => {
          setGhost(line.slice(0, ++n));
          if (n >= line.length) window.clearInterval(timer);
        }, 34);
      },
      { threshold: 0.4 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      window.clearInterval(timer);
      window.clearInterval(typing.current);
    };
  }, []);

  const write = (text: string) => {
    window.clearInterval(typing.current);
    if (calm()) return setMessage(text);
    let n = 0;
    typing.current = window.setInterval(() => {
      n += 2;
      setMessage(text.slice(0, n));
      if (n >= text.length) window.clearInterval(typing.current);
    }, 24);
  };

  const tilt = (e: PointerEvent) => {
    const el = card.current;
    if (!el || e.pointerType !== "mouse" || calm()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotate(0.6deg) rotateX(${-y * 7}deg) rotateY(${x * 9}deg)`;
  };

  return (
    <div className="w-full [perspective:1200px]">
      <div
        ref={card}
        onPointerMove={tilt}
        onPointerLeave={() => card.current && (card.current.style.transform = "")}
        className="relative rotate-[1.2deg] rounded-[6px] bg-[rgb(253_252_248)] p-5 text-[rgb(17_17_19)] shadow-[0_2px_4px_rgb(60_18_0/0.25),0_40px_70px_-28px_rgb(60_18_0/0.7)] transition-transform duration-500 ease-out sm:grid sm:min-h-[clamp(19rem,42svh,25rem)] sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:p-7"
      >
        <div className="flex flex-col sm:border-r sm:border-black/15 sm:pr-7">
          <label
            htmlFor="postcard-message"
            className="pr-24 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-black/60 sm:pr-0"
          >
            Write me a postcard
          </label>
          <textarea
            id="postcard-message"
            value={message}
            onChange={(e) => {
              window.clearInterval(typing.current);
              setMessage(e.target.value);
            }}
            maxLength={600}
            placeholder={ghost}
            // Ruled lines that scroll along with the writing.
            className="mt-[4.75rem] min-h-[10rem] w-full flex-1 resize-none bg-transparent bg-[linear-gradient(transparent_calc(2rem-1px),rgb(0_0_0/0.14)_calc(2rem-1px))] bg-[length:100%_2rem] bg-local font-mono text-base leading-8 tracking-[-0.02em] caret-[rgb(255_95_0)] outline-none [scrollbar-width:none] placeholder:text-black/55 focus-visible:ring-0 focus-visible:ring-offset-0 sm:mt-3"
          />
        </div>

        <div className="flex flex-col sm:pl-7">
          <div className="absolute right-4 top-4 sm:static sm:self-end">
            <div className="relative">
              <Stamp />
              <span
                key={posted}
                className={cn(
                  "pointer-events-none absolute -left-16 top-3 h-14 -rotate-[14deg] text-[rgb(17_17_19/0.72)] mix-blend-multiply sm:-left-24 sm:top-4 sm:h-[4.5rem]",
                  posted > 0 && "animate-postmark motion-reduce:animate-none",
                )}
              >
                <Postmark time={time} />
              </span>
            </div>
          </div>
          <address className="mt-5 flex flex-col not-italic sm:mt-auto">
            {["Saad Mazhar", "Colombo, Sri Lanka"].map((l) => (
              <span
                key={l}
                className="border-b border-black/15 whitespace-nowrap py-1.5 font-mono text-[0.8125rem] tracking-[-0.03em] xl:text-sm"
              >
                {l}
              </span>
            ))}
          </address>
          <a
            href={mailLink(CONTACT.email, message)}
            onClick={() => setPosted((p) => p + 1)}
            className="group mt-5 inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-[rgb(17_17_19)] px-6 text-[0.9375rem] font-medium text-white transition-[background-color,transform] hover:bg-[rgb(200_70_0)] active:scale-95"
          >
            Post it
            <ArrowUpRight
              aria-hidden
              className="size-[1.125rem] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <span className="label mr-1 w-full text-fg-2 xl:w-auto">Start with</span>
        {OPENERS.map((o) => (
          <button
            key={o.topic}
            type="button"
            onClick={() => write(o.text)}
            className="min-h-9 rounded-full border border-line-3 px-3.5 py-1.5 text-[0.8125rem] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-white"
          >
            {o.topic}
          </button>
        ))}
      </div>
    </div>
  );
}
