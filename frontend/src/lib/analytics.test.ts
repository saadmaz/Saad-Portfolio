import { afterEach, describe, expect, it, vi } from "vitest";
import {
  contactMethod,
  isLiveHost,
  linkEvent,
  readConsent,
  saveConsent,
  startAnalytics,
  stopAnalytics,
} from "./analytics";

function stubBrowser(hostname: string) {
  const saved = new Map<string, string>();
  const scripts: string[] = [];
  const cookies: string[] = [];
  const reload = vi.fn();
  let onClick: (e: unknown) => void = () => {};
  const doc = {
    readyState: "complete",
    head: { appendChild: (el: { src: string }) => scripts.push(el.src) },
    createElement: () => ({}),
    addEventListener: (_: string, listener: typeof onClick) => (onClick = listener),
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
  const clickLink = (href: string) => onClick({ target: { closest: () => ({ getAttribute: () => href }) } });
  const lastCall = () =>
    Array.from((window as Window & { dataLayer?: IArguments[] }).dataLayer?.at(-1) ?? []);
  return { scripts, cookies, reload, clickLink, lastCall };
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

  it("turns Google Analytics back on when a visitor accepts after the banner was shown", () => {
    stubBrowser("www.saadmaz.com");
    stopAnalytics(); // what the page runs while no choice has been made
    startAnalytics();
    expect((window as unknown as Record<string, unknown>)["ga-disable-G-B9DKBTHYF6"]).toBe(false);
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

describe("contactMethod", () => {
  it("counts links that reach us, not share links or pages", () => {
    expect(contactMethod("tel:+94112223344")).toBe("phone");
    expect(contactMethod("https://wa.me/94112223344?text=Hi")).toBe("whatsapp");
    expect(contactMethod("mailto:hello@example.com")).toBe("email");
    expect(contactMethod("https://calendly.com/saadmaz/30min")).toBe("booking");
    for (const href of ["https://wa.me/?text=Hi", "mailto:?subject=Hi", "/contact", ""]) {
      expect(contactMethod(href)).toBeNull();
    }
  });
});

describe("linkEvent", () => {
  it("names shares, downloads and outbound links the way GA4 does", () => {
    expect(linkEvent("https://wa.me/?text=Hi")).toEqual({ name: "share", params: { method: "whatsapp" } });
    expect(linkEvent("https://x.com/intent/post?url=u")?.params.method).toBe("x");
    expect(linkEvent("/files/cv.pdf")).toEqual({
      name: "file_download",
      params: { file_name: "cv.pdf", file_extension: "pdf" },
    });
    expect(linkEvent("https://tanksudda.com/shop?email=a@b.c")).toEqual({
      name: "click",
      params: { link_domain: "tanksudda.com", link_url: "https://tanksudda.com/shop", outbound: "true" },
    });
  });

  it("ignores links within the site", () => {
    for (const href of ["/about", "#main", "https://www.saadmaz.com/blog", "https://saadmaz.com", ""]) {
      expect(linkEvent(href)).toBeNull();
    }
  });
});

describe("contact clicks", () => {
  it("sends only the method, never the address", () => {
    const { clickLink, lastCall } = stubBrowser("www.saadmaz.com");
    startAnalytics();
    clickLink("https://wa.me/94112223344?text=My%20name");
    clickLink("/about");
    expect(lastCall()).toEqual(["event", "contact", { method: "whatsapp" }]);
  });
});
