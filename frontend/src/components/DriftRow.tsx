import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { wrapScroll } from "@/lib/driftWrap";

/** Only this copy is announced and tabbable; its neighbours fill the loop on either side. */
const MAIN = 1;

/**
 * A row that drifts on its own but is a real scroller: swipe, trackpad, shift-wheel or
 * mouse drag all move it. The drift is a compositor animation of the list and the
 * visitor's scrolling is added on top, so neither has to stop for the other. Pressing
 * or keyboard focus holds it still. With reduced motion it's a plain swipeable row.
 */
export function DriftRow<T>({
  items,
  keyOf,
  render,
  itemClassName,
  label,
  speed = 36,
}: {
  items: T[];
  keyOf: (item: T) => string | number;
  render: (item: T, copy: boolean) => ReactNode;
  itemClassName?: string;
  label: string;
  /** Pixels per second. */
  speed?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Drift and scroll can add up to two rounds, plus whatever the screen shows beyond them.
  const copies = items.length < 6 ? 5 : 3;

  useEffect(() => {
    const el = ref.current;
    const list = el?.firstElementChild as HTMLElement | null;
    if (!el || !list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let round = 0; // width of one copy
    let drift: Animation | undefined;
    let visible = false;
    let holding = false;
    let focused = false;
    const update = () => {
      if (visible && !holding && !focused) drift?.play();
      else drift?.pause();
    };
    // Built from the measured width, so rebuilt (at the same point) when that changes.
    const build = () => {
      const width = list.offsetWidth / copies;
      if (!width || width === round) return;
      const duration = (width / speed) * 1000;
      // Half a round of drift and half of scroll: room to swipe back from the start.
      const at = drift ? Number(drift.currentTime) / Number(drift.effect?.getTiming().duration) : 0.5;
      const scrolled = round ? el.scrollLeft / round : 0.5;
      drift?.cancel();
      round = width;
      drift = list.animate(
        [{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${-width}px,0,0)` }],
        { duration, iterations: Infinity },
      );
      drift.currentTime = (at % 1) * duration;
      el.scrollLeft = scrolled * width;
      update();
    };
    const size = new ResizeObserver(build);
    size.observe(list);

    // Mouse drag to scroll; a drag never counts as a click on the card underneath.
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0; // px per ms
    let glide = 0;

    const onScroll = () => {
      if (focused) return; // moving to another copy would leave the focused card behind
      const next = wrapScroll(el.scrollLeft, round);
      if (next === el.scrollLeft) return;
      startLeft += next - el.scrollLeft;
      el.scrollLeft = next;
    };
    const onDown = (e: PointerEvent) => {
      cancelAnimationFrame(glide);
      holding = true;
      update();
      moved = false;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      startX = lastX = e.clientX;
      lastT = e.timeStamp;
      velocity = 0;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      const dt = e.timeStamp - lastT;
      if (dt > 0) velocity = velocity * 0.6 + ((lastX - e.clientX) / dt) * 0.4;
      lastX = e.clientX;
      lastT = e.timeStamp;
      el.scrollLeft = startLeft - dx;
    };
    const release = () => {
      if (!holding) return;
      holding = false;
      update();
    };
    const onUp = (e: PointerEvent) => {
      // A swipe cancels its pointer as the browser takes over; touchend is the real release.
      if (e.type === "pointercancel" && e.pointerType === "touch") return;
      if (dragging && moved && e.timeStamp - lastT < 80) {
        let last = performance.now();
        const slide = (t: number) => {
          const dt = Math.min(Math.max(t - last, 0), 64);
          last = t;
          el.scrollLeft += velocity * dt;
          velocity *= Math.exp(-dt / 280);
          if (Math.abs(velocity) > 0.04) glide = requestAnimationFrame(slide);
        };
        glide = requestAnimationFrame(slide);
      }
      dragging = false;
      release();
    };
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    // The browser's own link/image drag would steal the pointer halfway through ours.
    const onDragStart = (e: DragEvent) => e.preventDefault();
    const onFocusIn = (e: FocusEvent) => {
      focused = (e.target as HTMLElement).matches(":focus-visible");
      update();
    };
    const onFocusOut = () => {
      focused = false;
      update();
    };
    const seen = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    });
    seen.observe(el);

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("touchend", release);
    el.addEventListener("touchcancel", release);
    el.addEventListener("dragstart", onDragStart);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    el.addEventListener("click", onClick, true);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(glide);
      drift?.cancel();
      size.disconnect();
      seen.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("touchend", release);
      el.removeEventListener("touchcancel", release);
      el.removeEventListener("dragstart", onDragStart);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      el.removeEventListener("click", onClick, true);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [speed, items.length, copies]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      className="cursor-grab select-none overflow-x-auto overscroll-x-contain [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max will-change-transform motion-reduce:will-change-auto">
        {Array.from({ length: copies }, (_, c) =>
          items.map((item) => (
            <li
              key={`${keyOf(item)}-${c}`}
              aria-hidden={c !== MAIN || undefined}
              className={cn("shrink-0", itemClassName, c !== MAIN && "motion-reduce:hidden")}
            >
              {render(item, c !== MAIN)}
            </li>
          )),
        )}
      </ul>
    </div>
  );
}
