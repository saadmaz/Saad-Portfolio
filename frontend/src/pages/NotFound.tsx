import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { LostScene } from "@/components/lost/LostScene";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { BASE_URL } from "@/lib/seo-content";
import { track } from "@/services/track-service";

/**
 * `failed`: the content couldn't be loaded, so whether the page exists is
 * unknown. It must not say 404, tell crawlers noindex or log a missing page.
 */
const NotFound = ({ failed = false }: { failed?: boolean }) => {
  const { pathname } = useLocation();
  // Feeds the CMS's 404 monitor (path + referrer host only).
  useEffect(() => {
    if (failed) return;
    track({ t: "404", path: pathname, ref: document.referrer || undefined });
  }, [pathname, failed]);

  return (
    <Layout hideFooter>
      {failed ? (
        <SEO title="Page unavailable" url={`${BASE_URL}${pathname}`} />
      ) : (
        <SEO title="Page not found" noIndex />
      )}
      {/* One screen, no footer. --n sizes the numerals by width and height so numerals + card always fit. */}
      <section className="relative -mt-[4.5rem] flex h-[100dvh] flex-col overflow-hidden pt-[4.5rem] [--n:min(50vw,40svh,28rem)] short:[--n:21svh] [@media(max-height:500px)]:[--n:24svh] lg:-mt-[5.5rem] lg:pt-[5.5rem]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_50%_at_50%_45%,rgb(255_95_0/0.16),transparent_70%)]"
        />
        {!failed && <LostScene />}
        {/* Clicks and the pointer pass through to the street, except on the card itself. */}
        <div
          className={cn(
            "wrap pointer-events-none relative flex flex-1 flex-col items-center justify-center py-6 text-center md:py-8 [@media(max-height:500px)]:py-2",
            !failed && "max-lg:pb-[27dvh] short:pb-[23dvh] short:pt-0",
          )}
        >
          {/* The glass card overlaps the numerals' lower part so the blur has something to frost. */}
          <div aria-hidden className="relative select-none">
            <div className="pointer-events-none absolute left-1/2 top-[55%] h-[45%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 blur-[90px]" />
            <p className="relative bg-gradient-to-br from-fg via-fg/70 to-fg/15 bg-clip-text text-[length:var(--n)] font-normal leading-[0.85] tracking-[-0.06em] text-transparent">
              {failed ? "Oops" : "404"}
            </p>
          </div>

          <div className="pointer-events-auto relative mt-[calc(var(--n)*-0.18)] w-full max-w-[35rem] rounded-[28px] border border-fg/10 bg-surface/40 px-6 py-8 short:py-5 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-2xl sm:px-10 md:py-10 [@media(max-height:500px)]:py-5">
            <span className="label text-accent [@media(max-height:500px)]:hidden">
              {failed ? "Connection problem" : "Error 404"}
            </span>
            <h1 className="mt-4 text-h2 font-medium [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-h3">
              {failed ? "This page didn’t load" : "Oops! Page not found"}
            </h1>
            <p className="mx-auto mt-3 max-w-[25rem] text-fg-2 [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:text-sm">
              {failed
                ? "The content couldn’t be reached. Check your connection and reload the page."
                : "Even the delivery rider can’t find this one. It has moved, or it never existed."}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 short:mt-4 short:flex-row short:gap-2 sm:flex-row [@media(max-height:500px)]:mt-4">
              <Button to="/">Take me home</Button>
              <Button to="/projects" variant="secondary" icon={false}>
                See my work
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
