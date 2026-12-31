import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { iconOnWhite } from "./toolIcons";

describe("iconOnWhite", () => {
  it("swaps a white logo for its dark version", () => {
    const icon = iconOnWhite("Railway", "https://cms.example/railway.svg");
    expect(existsSync(`public${icon}`)).toBe(true);
  });
  it("leaves every other icon alone", () => {
    expect(iconOnWhite("Docker", "https://cms.example/docker.svg")).toBe("https://cms.example/docker.svg");
  });
});
