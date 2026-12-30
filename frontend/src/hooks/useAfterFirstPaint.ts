import { startTransition, useEffect, useState } from "react";

/** Only the page the visitor arrived on waits; moving around the site afterwards never does. */
let painted = false;

/**
 * False while the first screen of the first page is drawn, then true. For long pages: a slow phone
 * needs over a second to lay out what is below the fold, and showed nothing until it had.
 */
export function useAfterFirstPaint(): boolean {
  // A link to a #section needs the whole page at once.
  const [ready, setReady] = useState(
    () => painted || (typeof window !== "undefined" && window.location.hash !== ""),
  );

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      painted = true;
      startTransition(() => setReady(true));
    };
    let after = 0;
    const frame = requestAnimationFrame(() => (after = window.setTimeout(finish)));
    // Background tabs draw no frames.
    const fallback = window.setTimeout(finish, 1000);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(after);
      window.clearTimeout(fallback);
    };
  }, []);

  return ready;
}
