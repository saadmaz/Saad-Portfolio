import { describe, expect, it } from "vitest";
import { withFirstPaint, withoutFirstPaint } from "./share-meta";

describe("first paint", () => {
  const page = '<html lang="en"><body><div id="root"><div data-prerendered>copy</div></div></body></html>';
  it("goes in beside the crawler copy and comes out without a trace", () => {
    const drawn = withFirstPaint(page, "<div><main>$& hello</main></div>");
    expect(drawn).toContain('<html lang="en" data-painted>');
    expect(drawn).toContain("$& hello");
    expect(drawn).toContain("<div data-prerendered>copy</div>");
    expect(withoutFirstPaint(drawn)).toBe(page);
  });
  it("leaves other pages alone", () => expect(withoutFirstPaint(page)).toBe(page));
});
