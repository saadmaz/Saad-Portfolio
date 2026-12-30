import { describe, expect, it } from "vitest";
import { wrapScroll } from "./driftWrap";

describe("wrapScroll", () => {
  it("moves a full round at either edge and leaves the middle alone", () => {
    expect(wrapScroll(0, 4000)).toBe(4000);
    expect(wrapScroll(4100, 4000)).toBe(100);
    expect(wrapScroll(2000, 4000)).toBe(2000);
  });

  it("settles after one move, so the edges can't bounce off each other", () => {
    for (const left of [0, 0.5, 4009, 4500]) {
      const once = wrapScroll(left, 4000);
      expect(wrapScroll(once, 4000)).toBe(once);
    }
  });

  it("waits until the row has been measured", () => {
    expect(wrapScroll(0, 0)).toBe(0);
  });
});
