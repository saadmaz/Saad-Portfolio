import { describe, expect, it } from "vitest";
import { OPENERS, mailLink } from "./postcard";

describe("mailLink", () => {
  it("carries the message, safely escaped", () => {
    expect(mailLink("a@b.co", " Tea & cake?\nSoon ")).toBe(
      "mailto:a@b.co?subject=A%20postcard%20from%20your%20website&body=Tea%20%26%20cake%3F%0ASoon",
    );
  });
  it("takes the subject from the opener that was used", () => {
    expect(mailLink("a@b.co", `${OPENERS[0].text} It sorts photos.`)).toContain(
      "subject=AI%20%26%20product%20craft&",
    );
  });
  it("leaves an empty card's body out", () => expect(mailLink("a@b.co", "  ")).not.toContain("body="));
});
