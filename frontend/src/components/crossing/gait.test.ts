import { describe, expect, it } from "vitest";
import { CYCLE, leg } from "./gait";

describe("walk cycle", () => {
  it("keeps a planted foot fixed on the ground as the body moves over it", () => {
    const world = [0.12, 0.2, 0.3].map((t) => leg(t, { x: 0, y: -149 }).ankle.x + t * CYCLE);
    expect(world[1]).toBeCloseTo(world[0], 5);
    expect(world[2]).toBeCloseTo(world[0], 5);
  });

  it("loops without a jump", () => {
    const [a, b] = [leg(0.9999, { x: 0, y: -149 }), leg(1, { x: 0, y: -149 })];
    expect(a.ankle.x).toBeCloseTo(b.ankle.x, 1);
    expect(a.ankle.y).toBeCloseTo(b.ankle.y, 1);
  });
});
