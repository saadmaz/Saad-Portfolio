import { afterEach, describe, expect, it, vi } from "vitest";
import { isLiveHost, readConsent, saveConsent, startAnalytics, stopAnalytics } from "./analytics";

function stubBrowser(hostname: string) {
  const saved = new Map<string, string>();
  const scripts: string[] = [];
  const cookies: string[] = [];
  const reload = vi.fn();
  const doc = {
    readyState: "complete",
    head: { appendChild: (el: { src: string }) => scripts.push(el.src) },
    createElement: () => ({}),
    get cookie() {
      return "_ga=1; other=2; _clck=3";
    },
    set cookie(value: string) {
      cookies.push(value);
    },
  };
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", {
    document: doc,
    location: { hostname, reload },
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    },
  });
  return { scripts, cookies, reload };
}

afterEach(() => vi.unstubAllGlobals());

describe("analytics", () => {
  it("recognises only the live domain", () => {
    expect(isLiveHost("www.saadmaz.com")).toBe(true);
    expect(isLiveHost("localhost")).toBe(false);
    expect(isLiveHost("notsaadmaz.com")).toBe(false);
  });

  it("loads nothing away from the live site", () => {
    const { scripts } = stubBrowser("localhost");
    startAnalytics();
    expect(scripts).toEqual([]);
  });

  it("loads each tool once", () => {
    const { scripts } = stubBrowser("www.saadmaz.com");
    startAnalytics();
    startAnalytics();
    expect(scripts).toEqual([
      "https://www.googletagmanager.com/gtag/js?id=G-B9DKBTHYF6",
      "https://www.clarity.ms/tag/zjtyglo1nd",
    ]);
  });

  it("remembers the choice until the visitor asks to choose again", () => {
    stubBrowser("www.saadmaz.com");
    expect(readConsent()).toBe("unset");
    saveConsent("granted");
    expect(readConsent()).toBe("granted");
    saveConsent("unset");
    expect(readConsent()).toBe("unset");
  });

  it("deletes only its own cookies when stopped, and reloads if it was running", () => {
    const { cookies, reload } = stubBrowser("www.saadmaz.com");
    stopAnalytics();
    expect(cookies).toEqual([
      "_ga=; Max-Age=0; path=/",
      "_ga=; Max-Age=0; path=/; domain=.saadmaz.com",
      "_clck=; Max-Age=0; path=/",
      "_clck=; Max-Age=0; path=/; domain=.saadmaz.com",
    ]);
    expect(reload).not.toHaveBeenCalled();
    startAnalytics();
    stopAnalytics();
    expect(reload).toHaveBeenCalledOnce();
  });
});
