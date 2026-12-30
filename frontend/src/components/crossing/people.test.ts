import { describe, expect, it } from "vitest";
import { ATLAS, cast, FULL_HEIGHT, PEOPLE } from "./people";

describe("crossing crowd", () => {
  it("keeps every drawing inside the sheet", () => {
    for (const { frame } of PEOPLE) {
      const [x, y, w, h] = frame;
      expect(x + w).toBeLessThanOrEqual(ATLAS.w);
      expect(y + h).toBeLessThanOrEqual(ATLAS.h);
      expect(h).toBeLessThanOrEqual(FULL_HEIGHT);
    }
  });

  it("does not overlap drawings on the sheet", () => {
    PEOPLE.forEach(({ frame: a }, i) =>
      PEOPLE.slice(i + 1).forEach(({ frame: b }) => {
        const apart =
          a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1];
        expect(apart).toBe(true);
      }),
    );
  });

  it("shows everyone in a row before repeating anyone", () => {
    for (let row = 0; row < 3; row++) {
      const names = PEOPLE.map((_, place) => cast(row, place).name);
      expect(new Set(names).size).toBe(PEOPLE.length);
    }
  });
});
