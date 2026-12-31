import type { Config } from "tailwindcss";

// Tokens mirror the Figma "Color" and type variables. Colours are RGB channels
// in index.css so Tailwind's /opacity modifiers work.
const rgb = (v: string) => `rgb(var(${v}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: rgb("--bg"),
        surface: { DEFAULT: rgb("--surface"), 2: rgb("--surface-2"), 3: rgb("--surface-3") },
        fg: { DEFAULT: rgb("--fg"), 2: rgb("--fg-2"), 3: rgb("--fg-3"), inverse: rgb("--fg-inverse") },
        accent: { DEFAULT: rgb("--accent"), hover: rgb("--accent-hover") },
        live: rgb("--live"),
        danger: rgb("--danger"),
        line: {
          DEFAULT: "rgb(var(--ink) / 0.07)",
          2: "rgb(var(--ink) / 0.11)",
          3: "rgb(var(--ink) / 0.2)",
        },
      },
      fontFamily: {
        sans: ["Geist Variable", "Geist", "system-ui", "sans-serif"],
        mono: ["Geist Mono Variable", "Geist Mono", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-xl": ["clamp(3.25rem, 8.6vw, 8.5rem)", { lineHeight: "0.92", letterSpacing: "-0.05em" }],
        // Home hero: scales with height too, so the whole hero fits one screen.
        hero: ["min(12.5vw, 9.5svh, 8.5rem)", { lineHeight: "0.92", letterSpacing: "-0.05em" }],
        // Desktop hero shares the row with the portrait, so it is also capped by column width.
        "hero-lg": ["min(7.2vw, 9.5svh, 6rem)", { lineHeight: "0.92", letterSpacing: "-0.05em" }],
        "display-l": ["clamp(3rem, 6.6vw, 6rem)", { lineHeight: "0.95", letterSpacing: "-0.045em" }],
        "display-m": ["clamp(2.25rem, 4.4vw, 4rem)", { lineHeight: "1", letterSpacing: "-0.035em" }],
        h1: ["clamp(2rem, 3.4vw, 3rem)", { lineHeight: "1.05", letterSpacing: "-0.03em" }],
        h2: ["clamp(1.625rem, 2.5vw, 2.25rem)", { lineHeight: "1.1", letterSpacing: "-0.025em" }],
        h3: ["1.5rem", { lineHeight: "1.25", letterSpacing: "-0.015em" }],
        h4: ["1.1875rem", { lineHeight: "1.3", letterSpacing: "-0.01em" }],
        "body-l": ["1.1875rem", { lineHeight: "1.6", letterSpacing: "-0.005em" }],
        label: ["0.75rem", { lineHeight: "1", letterSpacing: "0.06em" }],
        meta: ["0.8125rem", { lineHeight: "1.4" }],
      },
      maxWidth: { wrap: "75rem", prose: "680px" },
      borderRadius: { card: "16px", media: "20px" },
      transitionTimingFunction: { out: "cubic-bezier(0.16, 1, 0.3, 1)" },
      keyframes: {
        // Photo call: the print leaves the lens, develops, and the photographer feels it.
        print: {
          from: { transform: "translate(-58%, -6%) rotate(-24deg) scale(0.05)" },
          to: { transform: "none" },
        },
        develop: {
          "0%, 18%": { filter: "grayscale(1) brightness(1.7) contrast(0.55)" },
          "55%": { filter: "grayscale(1) brightness(1.05) contrast(1.05)" },
          "100%": { filter: "none" },
        },
        kick: {
          "0%": { transform: "none" },
          "22%": { transform: "translateX(-1.5%) rotate(-2.2deg)" },
          "100%": { transform: "none" },
        },
        // The postmark coming down on the contact postcard.
        postmark: {
          from: { opacity: "0", transform: "scale(2.1) rotate(-32deg)" },
          to: { opacity: "1" },
        },
        flash: {
          "0%": { opacity: "0", transform: "scale(0.3)" },
          "18%, 45%": { opacity: "1", transform: "scale(1)" },
          "100%": { opacity: "0", transform: "scale(1.25)" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "none" },
        },
        "fill-x": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
        "word-in": {
          from: { transform: "translateY(105%)", opacity: "0" },
          to: { transform: "none", opacity: "1" },
        },
        // A tired street lamp: mostly steady, with two quick stutters.
        lamp: {
          "0%, 58%, 61%, 64%, 100%": { opacity: "1" },
          "59.5%": { opacity: "0.35" },
          "62.5%": { opacity: "0.55" },
        },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "react-pop": {
          "0%": { transform: "scale(1) rotate(0deg)" },
          "35%": { transform: "scale(1.32) rotate(-8deg)" },
          "65%": { transform: "scale(0.94) rotate(2deg)" },
          "100%": { transform: "scale(1) rotate(0deg)" },
        },
        "slide-in": { from: { transform: "translateX(100%)" }, to: { transform: "none" } },
        float: {
          from: { transform: "translateY(0) rotate(0deg)" },
          to: { transform: "translateY(-14px) rotate(-1.5deg)" },
        },
        drift: {
          "0%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(-6%,4%,0) scale(1.08)" },
          "100%": { transform: "translate3d(4%,-3%,0) scale(0.96)" },
        },
        // Page hero scenes (src/components/heroes).
        sway: { from: { transform: "rotate(-1.5deg)" }, to: { transform: "rotate(1.5deg)" } },
        "drop-in": {
          from: { opacity: "0", transform: "translateY(-4em)" },
          to: { opacity: "1", transform: "none" },
        },
        sketch: { from: { strokeDashoffset: "1" }, to: { strokeDashoffset: "0" } },
        unroll: { from: { clipPath: "inset(0 0 100% 0)" }, to: { clipPath: "inset(0)" } },
        "unroll-bar": {
          from: { transform: "translateY(-100%)" },
          "99%": { opacity: "1" },
          to: { transform: "none", opacity: "0" },
        },
        trolley: { from: { transform: "translateX(-5em)" }, to: { transform: "translateX(9em)" } },
        window: { "0%, 86%, 100%": { opacity: "1" }, "88%, 98%": { opacity: "0.15" } },
        letter: { from: { transform: "translateY(35%)" }, to: { transform: "none" } },
        flight: {
          "0%": { offsetDistance: "0%", opacity: "0" },
          "6%, 60%": { opacity: "1" },
          "70%, 100%": { offsetDistance: "100%", opacity: "0" },
        },
        caret: { "0%, 49%": { opacity: "1" }, "50%, 100%": { opacity: "0" } },
        "count-in": {
          from: { opacity: "0", transform: "translateY(5px)", filter: "blur(2px)" },
          to: { opacity: "1", transform: "none", filter: "none" },
        },
      },
      animation: {
        rise: "rise 600ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "fill-x": "fill-x 500ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "word-in": "word-in 700ms cubic-bezier(0.16, 1, 0.3, 1) both",
        lamp: "lamp 7s linear infinite",
        marquee: "marquee 48s linear infinite",
        "react-pop": "react-pop 450ms cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-in": "slide-in 350ms cubic-bezier(0.16, 1, 0.3, 1) both",
        float: "float 5s ease-in-out infinite alternate",
        drift: "drift 22s ease-in-out infinite alternate",
        print: "print 750ms cubic-bezier(0.16, 1, 0.3, 1) both",
        develop: "develop 2200ms ease-out both",
        kick: "kick 420ms cubic-bezier(0.16, 1, 0.3, 1)",
        flash: "flash 420ms ease-out both",
        postmark: "postmark 380ms cubic-bezier(0.2, 1.3, 0.4, 1) both",
        sway: "sway 4.5s ease-in-out infinite alternate",
        "drop-in": "drop-in 800ms cubic-bezier(0.2, 1.25, 0.4, 1) both",
        sketch: "sketch 900ms ease-in-out both",
        unroll: "unroll 900ms cubic-bezier(0.65, 0, 0.35, 1) 1900ms both",
        "unroll-bar": "unroll-bar 900ms cubic-bezier(0.65, 0, 0.35, 1) 1900ms both",
        trolley: "trolley 13s ease-in-out infinite alternate",
        window: "window 19s linear infinite",
        letter: "letter 1100ms cubic-bezier(0.16, 1, 0.3, 1) both",
        flight: "flight 11s linear infinite",
        caret: "caret 1.1s linear infinite",
        "count-in": "count-in 320ms cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [
    // Short phones (SE, mini, small Androids): one-screen blades drop secondary content here.
    // A variant, not a raw screen, so the max-* breakpoint variants keep working.
    ({ addVariant }) => addVariant("short", "@media (max-width: 639px) and (max-height: 760px)"),
    // A phone held sideways: wide, but barely taller than the header.
    ({ addVariant }) =>
      addVariant("sideways", "@media (min-width: 640px) and (max-width: 1023px) and (max-height: 500px)"),
    // Landscape screens with room for the About hero's single-composition layout.
    ({ addVariant }) => addVariant("poster", "@media (min-width: 1100px) and (min-aspect-ratio: 3/2)"),
  ],
} satisfies Config;
