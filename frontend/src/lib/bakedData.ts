import type { QueryClient } from "@tanstack/react-query";
import { pageDataPath } from "./pageData";

interface Baked {
  builtAt: number;
  data: unknown;
}
type FetchLike = (url: string) => Promise<{ ok: boolean; json(): Promise<unknown> }>;

/**
 * Fills `key` from the site's own copy, unless something is there already. The copy keeps its build time,
 * so it counts as old and the hooks still fetch the live version.
 */
export function loadBaked(client: QueryClient, key: readonly unknown[], get: FetchLike = fetch) {
  const path = pageDataPath(key);
  if (!path || client.getQueryData(key) !== undefined) return Promise.resolve();
  const running = inFlight.get(path) ?? copyInto(client, key, path, get);
  inFlight.set(path, running);
  return running.finally(() => inFlight.delete(path));
}

/** A link about to be pressed, the page it opens and the idle read-ahead can all want the same copy. */
const inFlight = new Map<string, Promise<void>>();

async function copyInto(client: QueryClient, key: readonly unknown[], path: string, get: FetchLike) {
  try {
    const res = await get(path);
    if (!res.ok) return;
    const { builtAt, data } = (await res.json()) as Baked;
    // The live answer may have won the race.
    if (data === undefined || client.getQueryData(key) !== undefined) return;
    client.setQueryData(key, data, { updatedAt: builtAt });
  } catch {
    // No copy: the live request is already under way.
  }
}

/** Whenever a page asks for content it doesn't have yet, show the site's copy until the live one arrives. */
export function backWithBakedData(client: QueryClient, get?: FetchLike) {
  return client.getQueryCache().subscribe((event) => {
    if (event.type !== "updated" || event.action.type !== "fetch") return;
    if (event.query.state.data === undefined) void loadBaked(client, event.query.queryKey, get);
  });
}
