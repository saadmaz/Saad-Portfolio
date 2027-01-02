export interface TidyGroup {
  label: string;
  /** Left edge and top of the label. */
  x: number;
  y: number;
  /** Centres of the group's tiles, in order. */
  tiles: { x: number; y: number }[];
}

const LABEL = 30;
const GROUP_GAP = 36;
const LINE_GAP = 22;

/** Lays groups of square tiles out like words on a page: side by side, wrapping when a line is full. */
export function tidyLayout(
  groups: { label: string; count: number }[],
  width: number,
  tile: number,
  gap: number,
): { groups: TidyGroup[]; height: number } {
  const cell = tile + gap;
  const perLine = Math.max(1, Math.floor((width + gap) / cell));
  const placed: TidyGroup[] = [];
  let x = 0;
  let y = 0;
  let lineHeight = 0;
  for (const { label, count } of groups) {
    const cols = Math.min(count, perLine);
    const wide = cols * cell - gap;
    if (x > 0 && x + wide > width) {
      x = 0;
      y += lineHeight + LINE_GAP;
      lineHeight = 0;
    }
    placed.push({
      label,
      x,
      y,
      tiles: Array.from({ length: count }, (_, i) => ({
        x: x + (i % perLine) * cell + tile / 2,
        y: y + LABEL + Math.floor(i / perLine) * cell + tile / 2,
      })),
    });
    lineHeight = Math.max(lineHeight, LABEL + Math.ceil(count / perLine) * cell - gap);
    x += wide + GROUP_GAP;
  }
  return { groups: placed, height: y + lineHeight };
}

/** Smallest tiles a shelf is allowed, and the size it uses once it has to run past the screen. */
const SMALL = 34;
const SWIPED = 42;

/**
 * A shelf no taller than `height`: smaller tiles first, and when even those don't fit, a shelf that runs
 * past the right edge (`wide`) for the visitor to swipe along.
 */
export function fitShelf(
  groups: { label: string; count: number }[],
  width: number,
  height: number,
  tile: number,
): ReturnType<typeof tidyLayout> & { side: number; wide: boolean } {
  const lay = (w: number, side: number) => tidyLayout(groups, w, side, Math.max(6, side * 0.14));
  for (let side = tile; side >= SMALL; side -= 2) {
    const layout = lay(width, side);
    if (layout.height <= height) return { ...layout, side, wide: false };
  }
  const side = Math.min(tile, SWIPED);
  // One row of everything is as low as it gets.
  const longest = groups.reduce((sum, g) => sum + g.count * side * 1.2 + 200, 0);
  let w = width;
  while (w < longest && lay(w, side).height > height) w += side;
  return { ...lay(w, side), side, wide: true };
}
