/** Past a full round before wrapping back, so landing on one edge never trips the other. */
const SLACK = 8;

/**
 * Where a looping row should scroll to so it never runs out: one round on at the left
 * edge, one round back once it's a full round along. `round` is one copy's width.
 */
export function wrapScroll(left: number, round: number): number {
  if (round <= 0) return left;
  if (left < 1) return left + round;
  if (left > round + SLACK) return left - round;
  return left;
}
