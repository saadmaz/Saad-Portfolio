import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A row that drifts on its own but is a real scroller: swipe, trackpad, shift-wheel or
 * mouse drag all move it. The list is rendered twice so the drift loops seamlessly in
 * both directions. Any touch, hover or focus pauses the drift; it picks up again after
 * a short idle. With reduced motion it's a plain swipeable row.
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

  useEffect(() => {
    const el = ref.current;
    const list = el?.firstElementChild as HTMLElement | null;
    if (!el || !list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let pos = el.scrollLeft; // float: scrollLeft rounds, so small steps would stall
    let hovered = false;
    let focused = false;
    let holding = false;
    let idleUntil = 0;
    let visible = true;
    let last = 0;
    let raf = 0;

    const half = () => list.scrollWidth / 2;
    const tick = (t: number) => {
      const dt = last ? Math.min(t - last, 64) : 0;
      last = t;
      if (visible && !reduce.matches && !hovered && !focused && !holding && t > idleUntil) {
        pos += (speed * dt) / 1000;
        if (pos >= half()) pos -= half();
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onScroll = () => {
      if (Math.abs(el.scrollLeft - pos) < 2) return; // our own step
      idleUntil = performance.now() + 2500;
      if (!reduce.matches) {
        const h = half();
        if (el.scrollLeft >= h) el.scrollLeft -= h;
        else if (el.scrollLeft <= 0) el.scrollLeft += h;
      }
      pos = el.scrollLeft;
    };

    // Mouse drag to scroll; a drag never counts as a click on the card underneath.
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (e: PointerEvent) => {
      holding = true;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      dragging = false;
      if (holding) idleUntil = performance.now() + 2500;
      holding = false;
    };
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => (focused = true);
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) focused = false;
    };
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(el);

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    el.addEventListener("click", onClick, true);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      el.removeEventListener("click", onClick, true);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [speed, items.length]);

  const loop = [...items, ...items];
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      className="cursor-grab select-none overflow-x-auto overscroll-x-contain [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max">
        {loop.map((item, i) => {
          const copy = i >= items.length;
          return (
            <li
              key={`${keyOf(item)}-${i}`}
              aria-hidden={copy || undefined}
              className={cn("shrink-0", itemClassName, copy && "motion-reduce:hidden")}
            >
              {render(item, copy)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
