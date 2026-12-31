import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { PostBox } from "./PostBox";

export interface Street {
  /** Where the box's mouth is on screen. */
  mouth: () => DOMRect | undefined;
  /** A card has just gone in. */
  receive: () => void;
}

/** Quiet time before the next card drifts over by itself. */
const LULL = 7500;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The pillar box beside the postcard. Every so often a small card drifts over from the big one and drops in. */
export const PostStreet = forwardRef<
  Street,
  {
    /** Where drifting cards come from. */
    source: () => DOMRect | undefined;
  }
>(function PostStreet({ source }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const mouth = useRef<HTMLSpanElement>(null);
  const letter = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  const receive = useCallback(() => {
    box.current?.animate(
      [
        { transform: "none" },
        { transform: "scale(1.05, 0.94)", offset: 0.25 },
        { transform: "scale(0.97, 1.03)", offset: 0.55 },
        { transform: "none" },
      ],
      { duration: 480, easing: "ease-out" },
    );
  }, []);
  useImperativeHandle(ref, () => ({ mouth: () => mouth.current?.getBoundingClientRect(), receive }), [
    receive,
  ]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      (entries) => setVisible(entries[entries.length - 1].isIntersecting),
      { threshold: 0.3 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  // A small card slips out from behind the big one and glides into the box.
  useEffect(() => {
    if (!visible || calm()) return;
    const t = window.setInterval(() => {
      const el = letter.current;
      const from = source();
      const to = mouth.current?.getBoundingClientRect();
      if (!el || !from || !to) return;
      const x = from.left + from.width * 0.75 - (to.left + to.width / 2);
      const y = from.top + from.height * 0.5 - (to.top + to.height / 2);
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
    return () => window.clearInterval(t);
  }, [visible, receive, source]);

  return (
    <div
      ref={box}
      aria-hidden
      className="pointer-events-none relative h-full w-fit origin-bottom select-none"
    >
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
  );
});
