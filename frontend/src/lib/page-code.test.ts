import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";
import { pageCodeFinder } from "../../scripts/page-code.mjs";

const manifest = {
  "index.html": { file: "assets/app.js", isEntry: true, imports: ["_react.js"] },
  "_react.js": { file: "assets/react.js" },
  "_cards.js": { file: "assets/cards.js", imports: ["_react.js"] },
  "src/pages/Index.tsx": { file: "assets/Index.js", imports: ["index.html", "_cards.js"] },
  "src/pages/ProjectDetailPage.tsx": { file: "assets/Project.js", imports: ["_react.js"] },
};
const find = pageCodeFinder({ app: readFileSync("src/app/routes.tsx", "utf-8"), manifest });

describe("pageCodeFinder", () => {
  it("names the page's scripts and what they share, without the ones index.html has", () => {
    expect(find("/")).toEqual(["assets/Index.js", "assets/cards.js"]);
  });

  it("matches pages with a slug", () => {
    expect(find("/projects/tank-sudda")).toEqual(["assets/Project.js"]);
  });

  it("names nothing for an unknown path", () => {
    expect(find("/no/such/page")).toEqual([]);
  });
});
