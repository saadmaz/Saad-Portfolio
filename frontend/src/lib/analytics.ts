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
  document.addEventListener("click", trackContactClick, { capture: true });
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

function trackContactClick(e: MouseEvent): void {
  const link = (e.target as Element | null)?.closest?.("a[href]");
  const method = contactMethod(link?.getAttribute("href") ?? "");
  if (method) track("contact", { method });
}
