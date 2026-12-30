import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CertPaper } from "@/components/CertPaper";
import { certificatePath } from "@/lib/paths";
import type { Certificate } from "@/types";

const DEPTH = [
  "rotate(-3deg)",
  "translate(4%, -3%) rotate(2deg)",
  "translate(-3%, -5%) rotate(-6deg)",
  "translate(6%, -7%) rotate(6deg)",
  "translate(0, -8%) rotate(-1deg)",
];
/** Half way round: off to the side, before it slides in underneath. */
const LIFTED = "translate(58%, -14%) rotate(13deg)";

/** Certifications: a deck that keeps dealing itself, the top one going to the bottom. */
export function CertDeck({ certs, colorOf }: { certs: Certificate[]; colorOf: (c: Certificate) => string }) {
  const root = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const [lifted, setLifted] = useState(false);
  const deck = certs.slice(0, DEPTH.length);
  const n = deck.length;

  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let drop = 0;
    const timer = window.setInterval(() => {
      const el = root.current;
      if (document.hidden || el?.closest('[data-awake="false"]') || el?.matches(":hover, :focus-within"))
        return;
      setLifted(true);
      drop = window.setTimeout(() => {
        setLifted(false);
        setTop((t) => (t + 1) % n);
      }, 520);
    }, 4200);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(drop);
    };
  }, [n]);

  return (
    <div ref={root} className="absolute inset-0 flex items-center justify-center lg:pt-[5rem]">
      <div className="relative aspect-[1.32] w-[min(74%,20rem)] sm:w-[min(74%,26rem)] lg:w-[min(80%,31rem)]">
        {deck.map((c, i) => {
          const depth = (i - top + n) % n;
          return (
            <Link
              key={c.id}
              to={certificatePath(c)}
              tabIndex={depth ? -1 : undefined}
              aria-hidden={depth ? true : undefined}
              className="absolute inset-0 block transition-transform duration-[520ms] ease-in-out"
              style={{ transform: depth === 0 && lifted ? LIFTED : DEPTH[depth], zIndex: n - depth }}
            >
              <CertPaper cert={c} color={colorOf(c)} still className="h-full [&_h3]:line-clamp-3" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
