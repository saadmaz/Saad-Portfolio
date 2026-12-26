import { Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, useRoutes } from "react-router-dom";
import { ScrollToTop } from "@/hooks/useScrollToTop";
import { GaPageViews } from "@/hooks/useGaPageViews";
import { AnalyticsConsent } from "@/components/layout/AnalyticsConsent";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { seedQueryCache } from "@/lib/querySnapshot";
import { routes } from "./routes";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1, refetchOnWindowFocus: false } },
});
// Content baked into the page at build time renders immediately; live data refreshes it.
seedQueryCache(queryClient);

const Pages = () => useRoutes(routes);

const App = () => (
  <HelmetProvider>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ScrollToTop />
          <GaPageViews />
          <Suspense fallback={<div className="min-h-screen bg-base" />}>
            <Pages />
          </Suspense>
          <AnalyticsConsent />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  </HelmetProvider>
);

export default App;
