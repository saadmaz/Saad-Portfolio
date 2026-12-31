import { describe, expect, it } from "vitest";
import { isInView } from "./inView";

const batch = (...states: boolean[]) => states.map((isIntersecting) => ({ isIntersecting }));

describe("isInView", () => {
  it("goes by the latest change when several arrive at once", () => {
    expect(isInView(batch(false, true))).toBe(true);
    expect(isInView(batch(true, false))).toBe(false);
  });
  it("reads a single change, and none as out of view", () => {
    expect(isInView(batch(true))).toBe(true);
    expect(isInView([])).toBe(false);
  });
});
