import { useEffect, useRef, useState, type ReactNode } from "react";
import { CountUp, Eyebrow, HeroBackdrop, RisingWords } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface HeroStat {
  label: string;
  value: number;
  /** Shown instead of the counted number, e.g. "5.6k+". */
  text?: string;
}

/**
 * Opening screen for a listing page: the words on the left, one drawn scene about that page on the
 * right (under the words on phones), and the numbers along the bottom.
 * Everything looping in the scene stops while it is off screen (see `.scene` in index.css).
 */
export function SceneHero({
  label,
  title,
  soft,
  intro,
  children,
  scene,
  stats = [],
  bleed,
  tall,
}: {
  label: string;
  title: string;
  soft?: string;
  intro: string;
  /** Buttons and links under the intro. */
  children?: ReactNode;
  scene: ReactNode;
  stats?: HeroStat[];
  /** The scene runs off the right edge of the screen instead of stopping at the content column. */
  bleed?: boolean;
  /** The scene sizes itself on phones (it holds real content, such as a form). */
  tall?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const [awake, setAwake] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setAwake(entries[entries.length - 1].isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="relative -mt-[4.5rem] flex min-h-[100svh] flex-col overflow-hidden lg:-mt-[5.5rem]"
    >
      <HeroBackdrop />
      <div className="relative flex flex-1 flex-col">
        <div className="wrap pointer-events-none relative z-10 flex flex-col justify-center pt-[clamp(6.5rem,14svh,8.5rem)] lg:flex-1 lg:pb-[clamp(1.5rem,5svh,3.5rem)] lg:pt-[7rem]">
          <div className="pointer-events-auto lg:w-[46%]">
            <div className="animate-rise">
              <Eyebrow>{label}</Eyebrow>
            </div>
            <h1 className="mt-[clamp(1rem,3svh,2.25rem)] text-[clamp(3rem,min(6.9vw,13svh),6.125rem)] font-medium leading-[0.94] tracking-[-0.05em]">
              <RisingWords text={title} />
              {soft && (
                <>
                  {" "}
                  <span className="block">
                    <RisingWords text={soft} from={title.split(" ").length} className="soft" />
                  </span>
                </>
              )}
            </h1>
            <p className="mt-[clamp(1rem,3svh,2rem)] max-w-[33rem] animate-rise text-pretty text-[1.0625rem] leading-relaxed text-fg-2 [animation-delay:350ms] md:text-body-l">
              {intro}
            </p>
            {children && (
              <div className="mt-[clamp(1.25rem,3svh,2rem)] flex animate-rise flex-wrap items-center gap-3 [animation-delay:400ms]">
                {children}
              </div>
            )}
          </div>
        </div>
        <div
          data-awake={awake}
          className={cn(
            "scene relative flex-1 lg:absolute lg:inset-y-0 lg:left-1/2",
            tall ? "px-6 py-10 lg:p-0" : "my-5 min-h-[21rem] sm:my-8 sm:min-h-[26rem] lg:my-0 lg:min-h-0",
            bleed ? "lg:right-0" : "lg:right-[max(1.5rem,calc((100vw-75rem)/2-1rem))]",
          )}
        >
          {scene}
        </div>
      </div>
      {stats.length > 0 && (
        <div className="relative z-10 shrink-0 border-t border-line bg-base/70">
          <dl
            className="wrap grid gap-4 py-[clamp(0.875rem,2.4svh,1.5rem)]"
            style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
          >
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex flex-col-reverse justify-end gap-1.5 sm:flex-row-reverse sm:items-center sm:gap-3"
              >
                <dt className="font-mono text-[0.6875rem] leading-snug text-fg-3 sm:text-meta">{s.label}</dt>
                <dd className="text-[1.5rem] font-medium leading-none tracking-[-0.03em] sm:text-h2">
                  {s.text ?? <CountUp value={s.value} />}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}

/**
 * A drawing board of `w` × `h` units, fitted into the scene whatever its size. 1em is ten units, so
 * art inside is placed in em and grows with the screen.
 */
export function Stage({
  w,
  h,
  children,
  align = "center",
}: {
  w: number;
  h: number;
  children: ReactNode;
  align?: "center" | "bottom";
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex justify-center [container-type:size] lg:top-[5rem]",
        align === "bottom" ? "items-end" : "items-center",
      )}
    >
      <div
        className="relative shrink-0"
        style={{
          fontSize: `min(${(1000 / w).toFixed(4)}cqw, ${(1000 / h).toFixed(4)}cqh)`,
          width: `${w / 10}em`,
          height: `${h / 10}em`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
