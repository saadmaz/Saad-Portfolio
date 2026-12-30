/**
 * Copies of the site's content, written next to the pages at build time (/data/*.json) and served from the
 * same place. A page opened from a link shows these at once while the live data is on its way.
 * Shared by scripts/prerender.mjs (writes them) and src/lib/bakedData.ts (reads them).
 */

/** Never copied: private, or different on every request. */
const LIVE_ONLY = new Set(["reactions", "redirect", "preview"]);

/** ["blog", "detail", "my-post"] → "/data/blog.detail.my-post.json", or null when there is no copy. */
export function pageDataPath(key) {
  if (!Array.isArray(key) || !key.length || key.some((k) => typeof k !== "string" || !k)) return null;
  if (key[0] === "blog" && LIVE_ONLY.has(key[1])) return null;
  const name = key.join(".");
  // Anything else would need escaping in a file name.
  return /^[A-Za-z0-9_.-]{1,180}$/.test(name) && !name.includes("..") ? `/data/${name}.json` : null;
}
