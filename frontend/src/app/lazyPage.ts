import { isValidElement, lazy, type ComponentType, type ReactNode } from "react";

type PageModule = { default: ComponentType };

const preloaders = new Map<unknown, () => Promise<void>>();

/**
 * React.lazy for a page, which can also be fetched ahead with preloadPage(). A page fetched ahead
 * is there at the first render; plain lazy() would still draw the empty fallback first, and on a
 * slow phone the page itself followed seconds later.
 */
export function lazyPage(load: () => Promise<PageModule>) {
  let ready: PageModule | undefined;
  const Page = lazy(() => {
    if (!ready) return load();
    const page = ready;
    // Calls back at once, unlike a promise, so React does not have to wait.
    return { then: (done: (page: PageModule) => void) => done(page) } as Promise<PageModule>;
  });
  preloaders.set(Page, async () => {
    ready = await load();
  });
  return Page;
}

export async function preloadPage(element: ReactNode): Promise<void> {
  if (isValidElement(element)) await preloaders.get(element.type)?.();
}
