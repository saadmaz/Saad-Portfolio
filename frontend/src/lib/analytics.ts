/**
 * Google Analytics 4 and Microsoft Clarity, used only after the visitor accepts them. The IDs are
 * public. Both run only on the live domain, not on localhost or *.pages.dev previews.
 */
import { loadClarity } from "@/lib/clarity";
import { CONTACT } from "@/lib/site";

const GA_ID = "G-B9DKBTHYF6";
const STORAGE_KEY = "saadmaz-analytics-consent";

export type Consent = "unset" | "granted" | "denied";

const listeners = new Set<() => void>();

/** The saved choice. When storage is blocked the choice cannot be kept, so it counts as declined. */
export function readConsent(): Consent {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "granted" || saved === "denied" ? saved : "unset";
  } catch {
    return "denied";
  }
}

/** Saves the choice. "unset" asks again. */
export function saveConsent(choice: Consent): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage is blocked: readConsent already reports "denied".
  }
  listeners.forEach((notify) => notify());
}

/** Calls back when the choice changes, in this tab or another one. */
export function subscribeToConsent(notify: () => void): () => void {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
  clarity?: (command: string) => void;
} & Record<`ga-disable-${string}`, boolean | undefined>;

const analyticsWindow = () => window as unknown as AnalyticsWindow;

export const isLiveHost = (host: string) => host === "saadmaz.com" || host.endsWith(".saadmaz.com");

/** Loads both tools. Google counts the page open at this point; GaPageViews sends later ones. */
export function startAnalytics(): void {
  const w = analyticsWindow();
  if (!isLiveHost(w.location.hostname) || w.gtag) return;
  // stopAnalytics() sets this while the banner waits for an answer; left on, GA drops everything.
  w[`ga-disable-${GA_ID}`] = false;
  const dataLayer = (w.dataLayer ??= []);
  w.gtag = function gtag() {
    // gtag.js reads the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
  document.addEventListener("click", trackLinkClick, { capture: true });
  loadClarity();
}

/** Stops both tools and deletes their cookies. */
export function stopAnalytics(): void {
  const w = analyticsWindow();
  w[`ga-disable-${GA_ID}`] = true;
  w.clarity?.("stop");
  const root = w.location.hostname.replace(/^www\./, "");
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0] ?? "";
    if (!/^(_ga|_clck|_clsk)/.test(name)) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${root}`;
  }
  // Loaded scripts cannot be unloaded, so start again without them.
  if (w.gtag) w.location.reload();
}

/** How a link reaches us, or null. Share links carry no number or address, so they don't count. */
export function contactMethod(href: string): "phone" | "whatsapp" | "email" | "booking" | null {
  if (href.startsWith("tel:")) return "phone";
  if (/^https:\/\/wa\.me\/\d/.test(href)) return "whatsapp";
  if (/^mailto:[^?]/.test(href)) return "email";
  if (href === CONTACT.bookingUrl) return "booking";
  return null;
}

/** Sends an event when analytics is running. Never pass anything a visitor typed. */
export function track(name: string, params: Record<string, string>): void {
  analyticsWindow().gtag?.("event", name, params);
}

const SHARE_TARGETS: [RegExp, string][] = [
  [/^https:\/\/www\.linkedin\.com\/sharing\//, "linkedin"],
  [/^https:\/\/x\.com\/intent\//, "x"],
  [/^https:\/\/www\.facebook\.com\/sharer\//, "facebook"],
  [/^https:\/\/wa\.me\/\?/, "whatsapp"],
];

/** The GA4 event a clicked link stands for, or null for links within the site. */
export function linkEvent(href: string): { name: string; params: Record<string, string> } | null {
  const method = contactMethod(href);
  if (method) return { name: "contact", params: { method } };
  const share = SHARE_TARGETS.find(([re]) => re.test(href))?.[1];
  if (share) return { name: "share", params: { method: share } };
  const file = /\/([^/?#]+\.(pdf|docx?|pptx?|xlsx?|zip))(?:[?#]|$)/i.exec(href);
  if (file) return { name: "file_download", params: { file_name: file[1]!, file_extension: file[2]! } };
  if (!/^https?:\/\//i.test(href)) return null;
  try {
    const url = new URL(href);
    if (/^(www\.)?saadmaz\.com$/.test(url.hostname)) return null;
    // No query string: it can carry personal details.
    const link_url = url.origin + url.pathname;
    return { name: "click", params: { link_domain: url.hostname, link_url, outbound: "true" } };
  } catch {
    return null;
  }
}

function trackLinkClick(e: MouseEvent): void {
  const link = (e.target as Element | null)?.closest?.("a[href]");
  const event = linkEvent(link?.getAttribute("href") ?? "");
  if (event) track(event.name, event.params);
}

const SCROLL_MARK = 0.9;

/** Sends GA4's `scroll` event once, when 90% of the page has been seen. Returns the cleanup. */
export function trackScrollDepth(): () => void {
  const onScroll = () => {
    const seen = window.scrollY + window.innerHeight;
    if (seen < document.documentElement.scrollHeight * SCROLL_MARK) return;
    stop();
    track("scroll", { percent_scrolled: "90" });
  };
  const stop = () => window.removeEventListener("scroll", onScroll);
  window.addEventListener("scroll", onScroll, { passive: true });
  return stop;
}
