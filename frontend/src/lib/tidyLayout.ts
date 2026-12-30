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
