/**
 * Which script files a page needs besides the ones index.html already names. Read from the routes
 * in src/app/routes.tsx and Vite's build manifest, so a new page needs no change here.
 */
export function pageCodeFinder({ app, manifest }) {
  const sources = Object.fromEntries(
    [...app.matchAll(/const (\w+) = lazyPage\(\(\) => import\("\.\.\/pages\/(\w+)"\)\)/g)].map((m) => [
      m[1],
      `src/pages/${m[2]}.tsx`,
    ]),
  );
  const routes = [...app.matchAll(/<Route path="([^"*]+)" element={<(\w+) \/>} \/>/g)]
    .filter((m) => sources[m[2]])
    // "/projects/:slug" matches one more path segment; exact paths come first.
    .map((m) => ({
      pattern: new RegExp(`^${m[1].replace(/:\w+/g, "[^/]+")}$`),
      exact: !m[1].includes(":"),
      source: sources[m[2]],
    }))
    .sort((a, b) => Number(b.exact) - Number(a.exact));

  const collect = (key, into) => {
    const chunk = manifest[key];
    if (!chunk || into.has(chunk.file)) return into;
    into.add(chunk.file);
    (chunk.imports ?? []).forEach((next) => collect(next, into));
    return into;
  };
  const entry = Object.keys(manifest).find((key) => manifest[key].isEntry);
  const shared = collect(entry, new Set());

  return (routePath) => {
    const route = routes.find((r) => r.pattern.test(routePath));
    return route ? [...collect(route.source, new Set())].filter((file) => !shared.has(file)) : [];
  };
}
