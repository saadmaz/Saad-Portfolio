import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { fitShelf } from "@/lib/tidyLayout";
import { isInView } from "@/lib/inView";
import type { Pile } from "./pile";
import { ToolboxArt } from "./ToolboxArt";

export interface Tool {
  id: string;
  src: string;
  label: string;
  /** Shelf it goes back to when tidied up. */
  group: string;
}

type Mode = "waiting" | "loose" | "tidy";
type Point = { x: number; y: number };

const tileSize = (w: number, h: number, count: number) =>
  Math.round(Math.min(92, Math.max(44, Math.sqrt((w * h * 0.42) / Math.max(1, count)))));

/**
 * Tool logos as real objects: a toolbox tips them out, they can be picked up and thrown, and "Tidy up"
 * flies them back into labelled groups. With motion turned off they start, and stay, tidy.
 */
export function Toolbox({ tools }: { tools: Tool[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLLIElement | null)[]>([]);
  const at = useRef<Point[]>([]);
  const pile = useRef<Pile | null>(null);
  const held = useRef<{ x: number; y: number; time: number } | null>(null);
  const [mode, setMode] = useState<Mode>("waiting");
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [canMove, setCanMove] = useState(true);

  // Same order everywhere, so a tile's index is also its place on the shelf.
  const { sorted, groups } = useMemo(() => {
    const byGroup = new Map<string, Tool[]>();
    for (const t of tools) byGroup.set(t.group, [...(byGroup.get(t.group) ?? []), t]);
    const shelves = [...byGroup].sort((a, b) => b[1].length - a[1].length);
    return {
      sorted: shelves.flatMap(([, list]) => list),
      groups: shelves.map(([label, list]) => ({ label, count: list.length })),
    };
  }, [tools]);

  const tile = size ? tileSize(size.w, size.h, sorted.length) : 0;
  const shelf = useMemo(() => {
    if (!size) return null;
    return fitShelf(groups, size.w, size.h - 8, tile);
  }, [size, groups, tile]);
  const side = mode === "tidy" && shelf ? shelf.side : tile;
  // A small stage can't hold everyone at once, so an even spread goes in the pile and the rest wait on the shelf.
  const loose = useMemo(() => {
    const room = size ? Math.floor((size.w * size.h * 0.5) / (tile * tile)) : 0;
    const count = Math.min(sorted.length, room);
    return Array.from({ length: count }, (_, n) => Math.floor((n * sorted.length) / count));
  }, [size, tile, sorted]);
  const inset = shelf && size ? Math.max(0, (size.h - shelf.height) / 2) : 0;

  const place = useCallback((i: number, x: number, y: number, angle: number) => {
    at.current[i] = { x, y };
    const el = tiles.current[i];
    if (!el) return;
    el.style.opacity = "1";
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${angle}rad)`;
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      setCanMove(false);
      setMode("tidy");
    }
    const measure = () =>
      setSize((s) => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        // Phones change height as their toolbars come and go; only a new width is worth starting over for.
        return s && s.w === w ? s : { w, h };
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const seen = new IntersectionObserver(
      (entries) => {
        if (!isInView(entries)) return;
        seen.disconnect();
        setMode((m) => (m === "waiting" ? "loose" : m));
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => {
      ro.disconnect();
      seen.disconnect();
    };
  }, []);

  // Loose: hand the tiles to the physics engine, which is only downloaded at this point.
  const first = useRef(true);
  useEffect(() => {
    if (mode !== "loose" || !size) return;
    let gone = false;
    let live: Pile | null = null;
    import("./pile")
      .then(({ Pile }) => {
        if (gone) return;
        const inPile = new Set(loose);
        tiles.current.forEach((el, i) => el && !inPile.has(i) && (el.style.opacity = "0"));
        live = pile.current = new Pile(loose.length, tile, size.w, size.h, (n, x, y, angle) =>
          place(loose[n], x, y, angle),
        );
        if (first.current) live.pour({ x: Math.min(size.w * 0.3, 150), y: 110 });
        else live.drop(loose.map((i) => at.current[i] ?? { x: size.w / 2, y: 0 }));
        first.current = false;
      })
      .catch(() => {
        if (!gone) setMode("tidy");
      });
    return () => {
      gone = true;
      live?.destroy();
      pile.current = null;
    };
  }, [mode, size, tile, loose, place]);

  // Tidy: CSS flies each tile home, a beat after the one before it.
  useEffect(() => {
    if (mode !== "tidy" || !shelf) return;
    first.current = false;
    let i = 0;
    for (const g of shelf.groups) for (const t of g.tiles) place(i++, t.x, t.y + inset, 0);
  }, [mode, shelf, inset, place]);

  const local = (e: React.PointerEvent): Point => {
    const r = stage.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const letGo = (e: React.PointerEvent, cancelled = false) => {
    const start = held.current;
    if (!start) return;
    held.current = null;
    pile.current?.release();
    const p = local(e);
    if (!cancelled && performance.now() - start.time < 250 && Math.hypot(p.x - start.x, p.y - start.y) < 6)
      pile.current?.hop(p);
  };

  return (
    <div className="wrap flex flex-1 flex-col">
      <p className="sr-only">
        Tools I work with:{" "}
        {groups
          .map(
            (g) =>
              `${g.label}: ${sorted
                .filter((t) => t.group === g.label)
                .map((t) => t.label)
                .join(", ")}`,
          )
          .join(". ")}
        .
      </p>
      <div
        ref={stage}
        aria-hidden
        className="relative min-h-[12rem] flex-1 basis-0 select-none [scrollbar-width:none] border-b-2 border-fg"
        style={mode === "tidy" && shelf?.wide ? { overflowX: "auto", overflowY: "hidden" } : undefined}
        onPointerMove={(e) => held.current && pile.current?.move(local(e))}
        onPointerUp={(e) => letGo(e)}
        onPointerCancel={(e) => letGo(e, true)}
      >
        {canMove && (
          <ToolboxArt
            className={cn(
              "pointer-events-none absolute left-[-0.5rem] top-[0.75rem] w-[clamp(6rem,10vw,9rem)] overflow-visible transition-transform duration-700 ease-[cubic-bezier(0.34,1.6,0.5,1)]",
              mode === "loose" ? "rotate-[128deg]" : "rotate-[8deg]",
              mode === "tidy" && "-translate-y-[60vh]",
            )}
          />
        )}
        {shelf?.groups.map((g) => (
          <span
            key={g.label}
            className={cn(
              "label absolute whitespace-nowrap text-fg-3 transition-opacity",
              mode === "tidy" ? "opacity-100 delay-500 duration-500" : "opacity-0 duration-150",
            )}
            style={{ left: g.x, top: g.y + inset }}
          >
            {g.label}
          </span>
        ))}
        <ul>
          {sorted.map((t, i) => (
            <li
              key={t.id}
              ref={(el) => {
                tiles.current[i] = el;
              }}
              title={t.label}
              onPointerDown={(e) => {
                if (mode !== "loose" || (e.pointerType === "mouse" && e.button !== 0)) return;
                const p = local(e);
                if (!pile.current?.grab(p)) return;
                held.current = { ...p, time: performance.now() };
                stage.current?.setPointerCapture(e.pointerId);
              }}
              className={cn(
                "absolute left-0 top-0 flex flex-col items-center justify-center gap-[6%] rounded-[24%] border-2 border-fg bg-white opacity-0 hover:border-accent",
                mode === "loose" && "cursor-grab touch-pan-y will-change-transform active:cursor-grabbing",
                mode === "tidy" &&
                  "transition-transform duration-700 ease-[cubic-bezier(0.34,1.25,0.5,1)] motion-reduce:transition-none",
              )}
              style={{
                width: side,
                height: side,
                transitionDelay: mode === "tidy" ? `${i * 14}ms` : undefined,
              }}
            >
              <img
                src={t.src}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                className={cn("pointer-events-none object-contain", side >= 72 ? "size-[46%]" : "size-[58%]")}
              />
              {side >= 72 && (
                <span className="pointer-events-none max-w-[92%] truncate text-[0.6875rem] font-medium leading-none text-fg-2">
                  {t.label}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
      {canMove && (
        <div className="mt-[clamp(0.625rem,2svh,1.25rem)] flex items-center justify-between gap-4">
          <p className="text-sm text-fg-3">
            {mode === "tidy"
              ? shelf?.wide
                ? "All in its place. Swipe along the shelf."
                : "Everything in its place. For now."
              : "I use all of these. Go on, throw one."}
          </p>
          <button
            type="button"
            onClick={() => {
              if (stage.current) stage.current.scrollLeft = 0;
              setMode((m) => (m === "tidy" ? "loose" : "tidy"));
            }}
            className="h-11 shrink-0 rounded-full bg-fg px-6 text-sm font-medium text-fg-inverse transition-[background-color,transform] hover:bg-accent active:scale-95"
          >
            {mode === "tidy" ? "Tip it out" : "Tidy up"}
          </button>
        </div>
      )}
    </div>
  );
}
