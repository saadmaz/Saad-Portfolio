import { Suspense } from "react";
import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRoutes } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server";
import { preloadRoute, routes } from "./routes";

// Image addresses must match what the live site will ask for (see lib/images.ts).
(globalThis as { location?: unknown }).location ??= { hostname: "www.saadmaz.com" };

// Only runs in the build, never in the dev server.
// eslint-disable-next-line react-refresh/only-export-components
const Pages = () => useRoutes(routes);

/**
 * A page as HTML, drawn at build time by scripts/prerender.mjs with the data that page carries. The
 * browser can show it before any script has loaded; the app then takes its place.
 */
export async function render(path: string, entries: [readonly unknown[], unknown][]): Promise<string> {
  await preloadRoute(path);
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity, staleTime: Infinity } } });
  for (const [key, data] of entries) client.setQueryData(key, data);
  return renderToString(
    <HelmetProvider context={{}}>
      <QueryClientProvider client={client}>
        <StaticRouter location={path}>
          <Suspense fallback={null}>
            <Pages />
          </Suspense>
        </StaticRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}
