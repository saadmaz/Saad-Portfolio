import { describe, expect, it } from "vitest";
import { fitShelf, tidyLayout } from "./tidyLayout";

const groups = [
  { label: "Frontend", count: 9 },
  { label: "Backend", count: 4 },
  { label: "Design", count: 1 },
  { label: "Cloud", count: 6 },
];

describe("tidyLayout", () => {
  it.each([320, 700, 1300])("keeps every tile inside a %ipx stage without overlaps", (width) => {
    const { groups: placed, height } = tidyLayout(groups, width, 60, 10);
    const tiles = placed.flatMap((g) => g.tiles);
    expect(tiles).toHaveLength(20);
    tiles.forEach((a, i) => {
      expect(a.x - 30).toBeGreaterThanOrEqual(0);
      expect(a.x + 30).toBeLessThanOrEqual(width);
      expect(a.y + 30).toBeLessThanOrEqual(height);
      tiles.slice(i + 1).forEach((b) => {
        expect(Math.abs(a.x - b.x) >= 60 || Math.abs(a.y - b.y) >= 60).toBe(true);
      });
    });
  });
});

describe("fitShelf", () => {
  const groups = Array.from({ length: 9 }, (_, i) => ({ label: `Group ${i}`, count: 9 }));
  it("leaves the tiles alone when they already fit", () => {
    expect(fitShelf([{ label: "One", count: 4 }], 800, 400, 60)).toMatchObject({ side: 60, wide: false });
  });
  it("uses smaller tiles before running past the screen", () => {
    const shelf = fitShelf(groups, 1100, 440, 60);
    expect(shelf.wide).toBe(false);
    expect(shelf.side).toBeLessThan(60);
    expect(shelf.height).toBeLessThanOrEqual(440);
  });
  it("runs sideways on a phone, never taller than the stage", () => {
    const shelf = fitShelf(groups, 350, 200, 44);
    expect(shelf.wide).toBe(true);
    expect(shelf.height).toBeLessThanOrEqual(200);
  });
});
