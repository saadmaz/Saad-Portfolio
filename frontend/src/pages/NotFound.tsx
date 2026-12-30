import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { LostScene } from "@/components/lost/LostScene";
import { Button } from "@/components/ui";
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

  if (!failed)
    return (
      <Layout hideFooter>
        <SEO title="Page not found" noIndex />
        <section className="relative -mt-[4.5rem] h-[100dvh] min-h-[34rem] overflow-hidden pt-[4.5rem] lg:-mt-[5.5rem] lg:pt-[5.5rem]">
          <p
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-[2%] select-none text-center text-[length:min(46vw,78dvh)] font-medium leading-[0.8] tracking-[-0.06em] text-fg/[0.045]"
          >
            404
          </p>
          <LostScene />
          <div className="wrap pointer-events-none relative pt-[clamp(1.25rem,5dvh,4rem)]">
            <span className="label text-accent">Error 404</span>
            <h1 className="mt-3 max-w-[15ch] text-[clamp(2rem,min(4.6vw,8dvh),4.75rem)] font-medium leading-[1] tracking-[-0.04em]">
              Even the delivery rider can’t find this one.
            </h1>
            <p className="mt-4 max-w-[24rem] text-fg-2">
              This page has moved or never existed. The signs still work, though.
            </p>
          </div>
        </section>
      </Layout>
    );

  return (
    <Layout hideFooter>
      <SEO title="Page unavailable" url={`${BASE_URL}${pathname}`} />
      {/* One screen, no footer. --n sizes the numerals by width and height so numerals + card always fit. */}
      <section className="relative -mt-[4.5rem] flex h-[100dvh] flex-col overflow-hidden pt-[4.5rem] [--n:min(50vw,40svh,28rem)] [@media(max-height:500px)]:[--n:24svh] lg:-mt-[5.5rem] lg:pt-[5.5rem]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_50%_at_50%_45%,rgb(255_95_0/0.16),transparent_70%)]"
        />
        <div className="wrap relative flex flex-1 flex-col items-center justify-center py-6 text-center md:py-8 [@media(max-height:500px)]:py-2">
          {/* The glass card overlaps the numerals' lower part so the blur has something to frost. */}
          <div aria-hidden className="relative select-none">
            <div className="pointer-events-none absolute left-1/2 top-[55%] h-[45%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 blur-[90px]" />
            <p className="relative bg-gradient-to-br from-fg via-fg/70 to-fg/15 bg-clip-text text-[length:var(--n)] font-normal leading-[0.85] tracking-[-0.06em] text-transparent">
              Oops
            </p>
          </div>

          <div className="relative mt-[calc(var(--n)*-0.18)] w-full max-w-[35rem] rounded-[28px] border border-fg/10 bg-surface/40 px-6 py-8 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-2xl sm:px-10 md:py-10 [@media(max-height:500px)]:py-5">
            <span className="label text-accent [@media(max-height:500px)]:hidden">Connection problem</span>
            <h1 className="mt-4 text-h2 font-medium [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-h3">
              This page didn’t load
            </h1>
            <p className="mx-auto mt-3 max-w-[25rem] text-fg-2 [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:text-sm">
              The content couldn’t be reached. Check your connection and reload the page.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row [@media(max-height:500px)]:mt-4">
              <Button to="/">Back to homepage</Button>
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
