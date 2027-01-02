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
    <span className="relative block aspect-[4/5] h-[4.25rem] md:h-[clamp(4.5rem,15svh,6.875rem)]">
      <svg viewBox="0 0 80 100" aria-hidden className="absolute inset-0 size-full overflow-visible">
        <rect width="80" height="100" fill="rgb(233 230 221)" />
        <rect x="7.500" y="7.500" width="65" height="85" fill="rgb(17 17 19)" />
        {TEETH.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.300" fill="rgb(253 252 248)" />
        ))}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1">
        <LogoMark className="size-7 md:size-[46%]" />
        <span className="hidden font-mono text-[0.5rem] uppercase md:block tracking-[0.1em] text-white/75">
          Sri Lanka
        </span>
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
 * Each side swaps in the moment the card is edge-on, 39% into the turn's easing. Safari doesn't reliably hide the
 * back of a turned element, and would leave the picture showing mirrored over the writing side.
 */
const side = (up: boolean) =>
  cn(
    "rounded-[6px] transition-opacity delay-[390ms] duration-0 motion-reduce:delay-0",
    !up && "pointer-events-none opacity-0",
  );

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
    // A short line on phones, where the card has room for about two.
    const line = window.matchMedia("(max-width: 767px)").matches
      ? "Hi Saad, I have an idea…"
      : OPENERS[0].text;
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
    <div className="flex w-full flex-1 flex-col">
      <div
        ref={cardRef}
        className="[perspective:1400px] max-md:flex max-md:min-h-[10.5rem] max-md:flex-1 max-md:basis-0 max-md:flex-col max-md:justify-center max-md:[container-type:size]"
      >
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
                side(!picture),
                "relative bg-[rgb(253_252_248)] p-4 text-[rgb(17_17_19)] shadow-[0_2px_4px_rgb(60_18_0/0.25),0_40px_70px_-28px_rgb(60_18_0/0.7)] max-md:flex max-md:h-[min(100cqh,24rem)] max-md:flex-col md:grid md:min-h-[clamp(14rem,44svh,27rem)] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:p-[clamp(1rem,3svh,1.75rem)]",
              )}
            >
              <div className="flex flex-1 flex-col md:border-r md:border-black/15 md:pr-7">
                <label
                  htmlFor="postcard-message"
                  className="font-mono text-[0.6875rem] uppercase tracking-[0.06em] text-black/60 md:tracking-[0.14em]"
                >
                  Write me a postcard
                </label>
                {/* Always a whole number of lines, so no line of writing is ever cut in half. */}
                <div className="relative mt-2 min-h-[3.5rem] flex-1 md:mt-3 md:min-h-[6rem]">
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
                    className="absolute inset-x-0 top-0 h-full w-full resize-none pr-[6.25rem] [height:round(down,100%,2rem)] max-md:[height:round(down,100%,1.75rem)] max-md:leading-7 max-md:[--line:1.75rem] md:pr-0 [--line:2rem] bg-transparent bg-[linear-gradient(transparent_calc(var(--line)-1px),rgb(0_0_0/0.14)_calc(var(--line)-1px))] bg-[length:100%_var(--line)] bg-local font-mono text-[1rem] leading-8 tracking-[-0.02em] text-[rgb(17_17_19)] caret-[rgb(255_95_0)] outline-none [scrollbar-width:none] placeholder:text-black/55 focus-visible:ring-0 focus-visible:ring-offset-0 sm:mt-3"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 max-md:mt-3 md:flex-col md:items-stretch md:justify-start md:pl-7">
                <div className="absolute right-3 top-3 md:static md:self-end">
                  <div className="relative">
                    <Stamp />
                    <span
                      key={posted}
                      className={cn(
                        "pointer-events-none absolute -left-11 top-2 h-10 -rotate-[14deg] text-[rgb(17_17_19/0.72)] md:-left-24 md:top-4 md:h-[4.5rem]",
                        posted > 0 && "animate-postmark motion-reduce:animate-none",
                      )}
                    >
                      <Postmark time={time} />
                    </span>
                  </div>
                </div>
                <address className="flex min-w-0 flex-col not-italic md:mt-auto">
                  {["Saad Mazhar", "Colombo, Sri Lanka"].map((l) => (
                    <span
                      key={l}
                      className="whitespace-nowrap border-black/15 font-mono text-[0.8125rem] tracking-[-0.03em] md:border-b md:py-[clamp(0.25rem,0.8svh,0.375rem)] xl:text-sm"
                    >
                      {l}
                    </span>
                  ))}
                </address>
                <a
                  href={mailLink(CONTACT.email, message)}
                  onClick={post}
                  onFocus={showWriting}
                  className="group inline-flex h-11 shrink-0 items-center justify-center gap-2.5 rounded-full md:mt-[clamp(0.625rem,2svh,1.25rem)] bg-[rgb(17_17_19)] px-5 text-[0.9375rem] font-medium text-white md:px-6 transition-[background-color,transform] hover:bg-[rgb(200_70_0)] active:scale-95"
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
                side(picture),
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

      {/* Phones: this strip is as tall as the pillar box standing at its right. */}
      <div className="relative mt-3 max-md:flex max-md:min-h-[var(--box)] max-md:items-center max-md:pr-[calc(var(--box)*0.5+0.75rem)] md:mt-[clamp(1rem,3svh,2rem)]">
        <div className={cn("flex flex-wrap items-center gap-1.5 md:gap-2", sent && "invisible")}>
          {OPENERS.map((o) => (
            <button
              key={o.topic}
              title={o.topic}
              type="button"
              onClick={() => write(o.text)}
              className="min-h-8 rounded-full border border-line-3 px-3 py-1 text-[0.8125rem] max-[359px]:px-2 max-[359px]:text-[0.75rem] md:min-h-9 md:px-3.5 text-fg transition-colors hover:border-fg hover:bg-fg hover:text-white"
            >
              {o.chip}
            </button>
          ))}
          <button
            type="button"
            onClick={turnOver}
            className="group inline-flex min-h-8 items-center gap-1.5 px-2 text-[0.8125rem] font-medium text-fg"
          >
            <RotateCw
              aria-hidden
              className="size-3.5 transition-transform duration-500 group-hover:rotate-180"
            />
            Turn it over
          </button>
        </div>
        <p
          role="status"
          className="pointer-events-none absolute inset-y-0 left-0 flex items-center pr-[calc(var(--box)*0.5+0.75rem)] text-sm text-fg md:pr-0"
        >
          {sent && `Your email app should open with this in it. If not, write to ${CONTACT.email}.`}
        </p>
      </div>
    </div>
  );
}
