/**
 * Whether the element an IntersectionObserver watches is in view now. A busy
 * page delivers several changes at once, oldest first, so only the last counts:
 * reading the first can leave a section hidden for good. One target per observer.
 */
export const isInView = (entries: Pick<IntersectionObserverEntry, "isIntersecting">[]) =>
  entries[entries.length - 1]?.isIntersecting ?? false;
