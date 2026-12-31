import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { OPENERS, mailLink } from "@/lib/postcard";
import { CONTACT } from "@/lib/site";
import { cn } from "@/lib/utils";
import { PictureSide } from "./PictureSide";
import type { Street } from "./PostStreet";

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

const face = "rounded-[6px] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

/**
 * The contact section's postcard. It arrives picture side up and turns over to be written on. "Post it" sends
 * the card into the pillar box on the street, then hands the message to the visitor's own email app.
 */
export function Postcard({
  time,
  cardRef,
  street,
}: {
  time: string;
  cardRef: RefObject<HTMLDivElement>;
  street: RefObject<Street>;
}) {
  const tilted = useRef<HTMLDivElement>(null);
  const typing = useRef(0);
  const flying = useRef(false);
  const [message, setMessage] = useState("");
  const [ghost, setGhost] = useState("");
  // Half turns so far; odd shows the picture. Only ever counts up, so the card always turns the same way.
  const [turns, setTurns] = useState(0);
  const picture = turns % 2 !== 0;
  const turnOver = () => setTurns((n) => n + 1);
  const showWriting = () => setTurns((n) => (n % 2 ? n + 1 : n));
  const [posted, setPosted] = useState(0);
  const [sent, setSent] = useState(false);

  // Picture first; once seen it turns over and, until someone writes, writes itself.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const line = OPENERS[0].text;
    if (calm()) return setGhost(line);
    setTurns(-1);
    let turn = 0;
    let timer = 0;
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        turn = window.setTimeout(() => {
          setTurns((n) => (n % 2 ? n + 1 : n));
          let n = -18; // let it finish turning
          timer = window.setInterval(() => {
            setGhost(line.slice(0, Math.max(0, ++n)));
            if (n >= line.length) window.clearInterval(timer);
          }, 34);
        }, 1500);
      },
      { threshold: 0.4 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      window.clearTimeout(turn);
      window.clearInterval(timer);
      window.clearInterval(typing.current);
    };
  }, [cardRef]);

  const write = (text: string) => {
    showWriting();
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
    const el = tilted.current;
    if (!el || e.pointerType !== "mouse" || calm()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateX(${-y * 7}deg) rotateY(${x * 9}deg)`;
  };

  const post = async (e: MouseEvent<HTMLAnchorElement>) => {
    const card = cardRef.current;
    const mouth = street.current?.mouth();
    if (flying.current) return e.preventDefault();
    setPosted((p) => p + 1);
    setSent(true);
    // Modified clicks and reduced motion go straight to the email app.
    if (!card || !mouth || calm() || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const link = e.currentTarget.href;
    flying.current = true;
    const r = card.getBoundingClientRect();
    const x = mouth.left + mouth.width / 2 - (r.left + r.width / 2);
    const y = mouth.top + mouth.height / 2 - (r.top + r.height / 2);
    const k = (mouth.width * 0.95) / r.width;
    const over = `translate(${x}px, ${y - r.height * k * 0.75}px)`;
    await card
      .animate(
        [
          { transform: "none", easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
          {
            transform: `translate(${x * 0.12}px, ${-r.height * 0.1}px) rotate(7deg) scale(0.8)`,
            offset: 0.3,
          },
          { transform: `${over} rotate(-4deg) scale(${k})`, offset: 0.84, easing: "ease-in" },
          { transform: `translate(${x}px, ${y}px) scale(${k}, ${k * 0.06})` },
        ],
        // After the postmark has landed.
        { duration: 1000, delay: 420, fill: "forwards" },
      )
      .finished.catch(() => {});
    street.current?.receive();
    window.location.href = link;
    // A fresh card, with the words still on it in case no email app opened.
    card.getAnimations().forEach((a) => a.cancel());
    card.animate(
      [
        { transform: "translateY(-60px) rotate(-7deg)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 700, delay: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" },
    );
    flying.current = false;
  };

  return (
    <div className="w-full">
      <div ref={cardRef} className="[perspective:1400px]">
        <div
          ref={tilted}
          onPointerMove={tilt}
          onPointerLeave={() => tilted.current && (tilted.current.style.transform = "")}
          className="transition-transform duration-500 ease-out [transform-style:preserve-3d]"
        >
          {/* Pointer shortcut only: "Turn it over" below does the same for keyboards. */}
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
          <div
            onClick={(e) => {
              if (!(e.target as Element).closest("a, textarea, label")) turnOver();
            }}
            className="relative cursor-pointer transition-transform duration-1000 ease-[cubic-bezier(0.5,0,0.2,1)] [transform-style:preserve-3d] motion-reduce:transition-none"
            style={{ transform: `rotate(${picture ? -1.6 : 1.6}deg) rotateY(${turns * 180}deg)` }}
          >
            <div
              className={cn(
                face,
                "relative bg-[rgb(253_252_248)] p-5 text-[rgb(17_17_19)] shadow-[0_2px_4px_rgb(60_18_0/0.25),0_40px_70px_-28px_rgb(60_18_0/0.7)] sm:grid sm:min-h-[clamp(18rem,44svh,27rem)] sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:p-7",
              )}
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
                  onFocus={showWriting}
                  onChange={(e) => {
                    window.clearInterval(typing.current);
                    setMessage(e.target.value);
                    setSent(false);
                  }}
                  maxLength={600}
                  placeholder={ghost}
                  // Ruled lines that scroll along with the writing.
                  className="mt-[4.75rem] min-h-[10rem] w-full flex-1 resize-none bg-transparent bg-[linear-gradient(transparent_calc(2rem-1px),rgb(0_0_0/0.14)_calc(2rem-1px))] bg-[length:100%_2rem] bg-local font-mono text-[1rem] leading-8 tracking-[-0.02em] text-[rgb(17_17_19)] caret-[rgb(255_95_0)] outline-none [scrollbar-width:none] placeholder:text-black/55 focus-visible:ring-0 focus-visible:ring-offset-0 sm:mt-3"
                />
              </div>

              <div className="flex flex-col sm:pl-7">
                <div className="absolute right-4 top-4 sm:static sm:self-end">
                  <div className="relative">
                    <Stamp />
                    <span
                      key={posted}
                      className={cn(
                        "pointer-events-none absolute -left-16 top-3 h-14 -rotate-[14deg] text-[rgb(17_17_19/0.72)] sm:-left-24 sm:top-4 sm:h-[4.5rem]",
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
                      className="whitespace-nowrap border-b border-black/15 py-1.5 font-mono text-[0.8125rem] tracking-[-0.03em] xl:text-sm"
                    >
                      {l}
                    </span>
                  ))}
                </address>
                <a
                  href={mailLink(CONTACT.email, message)}
                  onClick={post}
                  onFocus={showWriting}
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

            <div
              aria-hidden
              className={cn(
                face,
                "absolute inset-0 bg-[rgb(253_252_248)] p-3 shadow-[0_40px_70px_-28px_rgb(60_18_0/0.7)] [transform:rotateY(180deg)]",
              )}
            >
              <div className="relative size-full overflow-hidden rounded-[3px]">
                <PictureSide />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2">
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
        <button
          type="button"
          onClick={turnOver}
          className="group inline-flex min-h-9 items-center gap-1.5 px-2 text-[0.8125rem] font-medium text-fg"
        >
          <RotateCw
            aria-hidden
            className="size-3.5 transition-transform duration-500 group-hover:rotate-180"
          />
          Turn it over
        </button>
      </div>
      <p role="status" className="mt-3 min-h-[1.25rem] text-sm text-fg-2">
        {sent && `Your email app should open with this in it. If not, write to ${CONTACT.email}.`}
      </p>
    </div>
  );
}
