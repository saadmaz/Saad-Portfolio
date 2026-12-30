import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Courier } from "@/components/courier/Courier";
import { PostBox } from "./PostBox";

export interface Street {
  /** Where the box's mouth is on screen. */
  mouth: () => DOMRect | undefined;
  /** A card has just gone in. */
  receive: () => void;
}

/** Quiet time before the next card drifts over by itself. */
const LULL = 6500;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The street under the contact section: a pillar box and the courier who empties it. Whatever goes in, they
 * walk over, take it and carry it off. When nothing has come for a while a card drifts over from the big one.
 */
export const PostStreet = forwardRef<
  Street,
  {
    /** The visitor is about to post: have the courier wait at the box. */
    expecting: boolean;
    /** Where drifting cards come from. */
    source: () => DOMRect | undefined;
  }
>(function PostStreet({ expecting, source }, ref) {
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const mouth = useRef<HTMLSpanElement>(null);
  const letter = useRef<HTMLSpanElement>(null);
  const timers = useRef(new Set<number>());
  const [errand, setErrand] = useState<"idle" | "fetch" | "leave">("idle");
  const [visible, setVisible] = useState(false);
  // The courier walks from the edge of the screen, not of the column.
  const [ground, setGround] = useState({ gutter: 0, width: 600, height: 240 });

  const later = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
    return t;
  }, []);
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach((t) => window.clearTimeout(t));
  }, []);

  const receive = useCallback(() => {
    box.current?.animate(
      [
        { transform: "none" },
        { transform: "scale(1.07, 0.91)", offset: 0.25 },
        { transform: "scale(0.96, 1.05)", offset: 0.55 },
        { transform: "none" },
      ],
      { duration: 480, easing: "ease-out" },
    );
    setErrand((e) => (e === "leave" ? e : "fetch"));
  }, []);
  useImperativeHandle(ref, () => ({ mouth: () => mouth.current?.getBoundingClientRect(), receive }), [
    receive,
  ]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      (entries) => setVisible(entries[entries.length - 1].isIntersecting),
      { threshold: 0.3 },
    );
    seen.observe(el);
    const size = new ResizeObserver(() =>
      setGround({
        gutter: Math.round(el.getBoundingClientRect().left),
        width: el.clientWidth,
        height: el.clientHeight,
      }),
    );
    size.observe(el);
    return () => {
      seen.disconnect();
      size.disconnect();
    };
  }, []);

  // A small card slips out from behind the big one and glides into the box.
  useEffect(() => {
    if (!visible || expecting || errand !== "idle" || calm()) return;
    const t = window.setTimeout(() => {
      const el = letter.current;
      const from = source();
      const to = mouth.current?.getBoundingClientRect();
      if (!el || !from || !to) return;
      const x = from.left + from.width * 0.25 - (to.left + to.width / 2);
      const y = from.top + from.height * 0.7 - (to.top + to.height / 2);
      el.animate(
        [
          { transform: `translate(${x}px,${y}px) rotate(14deg)`, opacity: 1, easing: "ease-in-out" },
          {
            transform: `translate(${x * 0.45}px,${Math.min(y, 0) * 0.7 - 70}px) rotate(-16deg)`,
            opacity: 1,
            offset: 0.5,
            easing: "ease-in",
          },
          { transform: "translate(0,-34px) rotate(-3deg)", opacity: 1, offset: 0.88 },
          { transform: "translate(0,2px) scaleY(0.1)", opacity: 1 },
        ],
        { duration: 1900 },
      ).onfinish = receive;
    }, LULL);
    return () => window.clearTimeout(t);
  }, [visible, expecting, errand, receive, source]);

  const arrived = () => {
    if (errand === "leave") later(() => setErrand("idle"), 1100);
    if (errand !== "fetch") return;
    // Out of the box and over their shoulder into the bag.
    letter.current?.animate(
      [
        { transform: "translate(0,2px) scaleY(0.1)", opacity: 1 },
        { transform: "translate(-20%,-52px) rotate(-12deg)", opacity: 1, offset: 0.4 },
        { transform: "translate(-210%,-30px) rotate(-60deg) scale(0.6)", opacity: 1, offset: 0.9 },
        { transform: "translate(-220%,0) rotate(-80deg) scale(0.4)", opacity: 0 },
      ],
      { duration: 700, delay: 250, easing: "ease-in-out" },
    );
    later(() => setErrand("leave"), 1000);
  };

  const { gutter, width, height } = ground;
  /** Pixels along the column, as a share of the whole walk. */
  const at = (px: number) => (gutter + px) / (gutter + width);
  const beside = width - height * 0.78;
  const to =
    errand === "leave" ? at(-gutter - height * 0.4) : errand === "fetch" || expecting ? at(beside) : null;
  return (
    <div ref={root} aria-hidden className="pointer-events-none relative size-full select-none">
      <div className="absolute inset-y-0 right-0" style={{ left: -gutter }}>
        <Courier
          to={to}
          from={0.2}
          pace={[
            [at(beside * 0.12), 0.1],
            [at(beside * 0.6), 0.1],
          ]}
          hurry={1.25}
          errand={errand}
          onArrive={arrived}
        />
      </div>
      <div ref={box} className="absolute bottom-0 right-0 h-full origin-bottom">
        <PostBox />
        <span ref={mouth} className="absolute left-[34%] top-[35%] h-[3%] w-[32%]" />
        <span
          ref={letter}
          className="absolute left-[33%] top-[32%] h-[8%] w-[34%] rounded-[2px] border border-[rgb(17_17_19)] bg-[rgb(253_252_248)] opacity-0 shadow-[0_6px_12px_-4px_rgb(60_18_0/0.6)]"
        >
          <span className="absolute right-[10%] top-[14%] h-[42%] w-[20%] bg-[rgb(17_17_19)]" />
          <span className="absolute bottom-[26%] left-[12%] h-px w-1/2 bg-black/60" />
          <span className="absolute bottom-[46%] left-[12%] h-px w-[40%] bg-black/60" />
        </span>
      </div>
    </div>
  );
});
