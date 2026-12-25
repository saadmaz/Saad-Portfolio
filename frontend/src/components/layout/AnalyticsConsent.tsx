import { useEffect, useSyncExternalStore } from "react";
import {
  type Consent,
  readConsent,
  saveConsent,
  startAnalytics,
  stopAnalytics,
  subscribeToConsent,
} from "@/lib/analytics";

// The server cannot know the choice, so it renders neither the banner nor any analytics.
const useConsent = () => useSyncExternalStore<Consent | null>(subscribeToConsent, readConsent, () => null);

const button =
  "min-h-11 cursor-pointer rounded-full border border-fg-3 text-fg hover:border-fg px-5 py-2.5 text-sm font-semibold transition-colors";

function Choices() {
  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" className={button} onClick={() => saveConsent("denied")}>
        Decline
      </button>
      <button type="button" className={button} onClick={() => saveConsent("granted")}>
        Accept
      </button>
    </div>
  );
}

/** Asks once, and runs Google Analytics and Microsoft Clarity only for visitors who accepted. */
export function AnalyticsConsent() {
  const consent = useConsent();

  useEffect(() => {
    if (consent === "granted") startAnalytics();
    else if (consent) stopAnalytics();
  }, [consent]);

  if (consent !== "unset") return null;
  return (
    <section
      aria-label="Analytics cookies"
      className="fixed inset-x-0 bottom-0 z-[45] border-t border-line bg-surface text-fg"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <p className="max-w-2xl text-sm">
          May I use Google Analytics and Microsoft Clarity cookies to count visits and see how pages are used,
          including recordings of clicks and scrolling? You can change this later under Cookie settings in the
          footer.
        </p>
        <Choices />
      </div>
    </section>
  );
}

/** Asks again, so visitors can change their choice. In the footer. */
export function CookieSettings() {
  return (
    <button type="button" className="tap underline hover:text-fg" onClick={() => saveConsent("unset")}>
      Cookie settings
    </button>
  );
}
