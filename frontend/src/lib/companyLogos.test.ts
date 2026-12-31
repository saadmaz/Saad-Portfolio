import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { companyLogo } from "./companyLogos";

describe("companyLogo", () => {
  it("uses the white-background logo, whatever the CMS has", () => {
    for (const name of [
      "Team Sudda",
      "Polish Station (PVT) Ltd.",
      "ICTA (Information and Communication Technology Agency of Sri Lanka)",
    ]) {
      const logo = companyLogo(name, "https://cms.example/black.png");
      expect(logo).toMatch(/^\/Logo\/companies\//);
      expect(existsSync(`public${logo}`)).toBe(true);
    }
  });
  it("falls back to the CMS logo, or none", () => {
    expect(companyLogo("Spectrify AI", "https://cms.example/s.png")).toBe("https://cms.example/s.png");
    expect(companyLogo("MyCocoon.life", "")).toBeUndefined();
  });
});
