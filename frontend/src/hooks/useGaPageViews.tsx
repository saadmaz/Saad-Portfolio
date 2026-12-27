import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { trackScrollDepth } from "@/lib/analytics";

type Gtag = (command: "event", name: string, params: Record<string, unknown>) => void;

/**
 * GA4 page_view for client-side navigations. src/lib/analytics.ts only
 * counts the page open when it loads; SPA route changes never reload it. The first render is
 * skipped so that page isn't counted twice. Before consent there is no gtag, so nothing is sent.
 *
 * Page views, scroll, outbound clicks and downloads are all sent from code. Keep GA's "Enhanced
 * measurement" switched off, or each of them is counted twice.
 */
export function GaPageViews() {
  const { pathname, search } = useLocation();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Wait for react-helmet-async (and lazy routes) to set the new <title>.
    const timer = window.setTimeout(() => {
      const gtag = (window as Window & { gtag?: Gtag }).gtag;
      gtag?.("event", "page_view", {
        page_location: window.location.href,
        page_path: pathname + search,
        page_title: document.title,
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [pathname, search]);

  // Listens again on each page; the timer lets the new page render before its height is read.
  useEffect(() => {
    let stop = () => {};
    const timer = window.setTimeout(() => (stop = trackScrollDepth()), 1000);
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [pathname]);

  return null;
}
