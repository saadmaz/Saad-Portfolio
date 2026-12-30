import type { QueryClient } from "@tanstack/react-query";
import { loadBaked } from "@/lib/bakedData";
import { queryKeys } from "@/lib/queryKeys";
import { preloadRoute } from "./routes";

/** What the main pages show, fetched while the visitor is still reading the first one. */
const PAGES: [path: string, ...keys: (readonly string[])[]][] = [
  ["/projects", queryKeys.projects.all],
  ["/experience", queryKeys.experience.all],
  ["/events", queryKeys.events.all],
  ["/skills", queryKeys.skills.all],
  ["/blog", queryKeys.blog.published, queryKeys.blog.settings, queryKeys.blog.series],
  ["/about", queryKeys.about.settings],
  ["/education", queryKeys.education.all, queryKeys.courses.all],
  ["/contact", queryKeys.contact.settings],
  ["/certifications"],
];

const dataSaver = () => {
  const link = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(link?.saveData || link?.effectiveType?.includes("2g"));
};

/** Gets a page's code and content as soon as someone is about to press its link, and the main pages when idle. */
export function readAhead(client: QueryClient) {
  const seen = new Set<string>();
  const about = (e: Event) => {
    const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!link || link.origin !== window.location.origin || seen.has(link.pathname)) return;
    seen.add(link.pathname);
    preloadRoute(link.pathname).catch(() => seen.delete(link.pathname));
    const page = PAGES.find(([path]) => path === link.pathname);
    page?.slice(1).forEach((key) => void loadBaked(client, key as readonly string[]));
  };
  for (const type of ["pointerover", "touchstart", "focusin", "click"])
    document.addEventListener(type, about, { passive: true, capture: true });

  if (dataSaver()) return;
  const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
  // One page at a time, so nothing on screen has to wait for it.
  const next = (i: number) => {
    const page = PAGES[i];
    if (!page) return;
    const [path, ...keys] = page;
    idle(() => {
      Promise.all([preloadRoute(path), ...keys.map((k) => loadBaked(client, k))])
        .catch(() => {})
        .then(() => next(i + 1));
    });
  };
  window.setTimeout(() => next(0), 3500);
}
