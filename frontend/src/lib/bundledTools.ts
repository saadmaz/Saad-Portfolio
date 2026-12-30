import type { Tool } from "@/components/toolbox/Toolbox";

// Logos from Devicon (MIT), bundled locally so the section never waits on a CDN.
const files = import.meta.glob<string>("@/assets/tools/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

const LABELS: Record<string, string> = {
  amazonwebservices: "AWS",
  androidstudio: "Android Studio",
  cloudflare: "Cloudflare",
  css3: "CSS3",
  docker: "Docker",
  express: "Express",
  figma: "Figma",
  firebase: "Firebase",
  github: "GitHub",
  html5: "HTML5",
  intellij: "IntelliJ IDEA",
  java: "Java",
  javascript: "JavaScript",
  jest: "Jest",
  jupyter: "Jupyter",
  mongodb: "MongoDB",
  mysql: "MySQL",
  nextjs: "Next.js",
  nodejs: "Node.js",
  playwright: "Playwright",
  postgresql: "PostgreSQL",
  postman: "Postman",
  python: "Python",
  react: "React",
  rust: "Rust",
  supabase: "Supabase",
  tailwindcss: "Tailwind CSS",
  typescript: "TypeScript",
  vercel: "Vercel",
  vitejs: "Vite",
  vitest: "Vitest",
  vscode: "VS Code",
  vuejs: "Vue.js",
  web3js: "Web3.js",
};

/** Bundled fallback, used only until the CMS has tools with logos. */
export const BUNDLED_TOOLS: Tool[] = Object.entries(files)
  .map(([path, src]) => {
    const id = path.split("/").pop()!.split("-")[0].replace(".svg", "");
    return { id, src, label: LABELS[id] ?? id, group: "Tools" };
  })
  .sort((a, b) => a.label.localeCompare(b.label));
