import { ARM, INK, type Figure, type Pen } from "./rig";

// One orange family, light to dark, plus cream for the few things that are always white.
const O = "#ff5f00";
const AMBER = "#ff8a3d";
const PEACH = "#ffb98f";
const RUST = "#c24700";
const BROWN = "#7a2f06";
const DEEP = "#5a2508";
const CREAM = "#f5f5f2";
const SKIN = ["#f2a477", "#d07a45", "#9c4f22"] as const;

const shortHair = (c: string) => (p: Pen) =>
  p.shape(c, "M17 -13C10 -16 4 -14 1 -8L-5 -7L-7 3L-15 6C-23 -12 -18 -30 1 -31C14 -32 21 -24 17 -13Z");
const curls = (c: string) => (p: Pen) =>
  p.shape(
    c,
    "M17 -14C10 -14 3 -14 0 -7L-6 -6L-8 4C-16 9 -22 3 -20 -3C-27 -9 -24 -18 -19 -20C-19 -30 -9 -35 -3 -32C4 -39 15 -35 16 -29C24 -28 23 -17 17 -14Z",
  );
const bun = (c: string) => (p: Pen) => {
  p.shape(c, "M-27 -22C-36 -24 -37 -10 -28 -8C-19 -8 -17 -20 -27 -22Z");
  p.shape(c, "M17 -13C8 -16 2 -13 -1 -7L-6 -4L-14 6C-23 -10 -19 -29 0 -30C13 -31 20 -23 17 -13Z");
};
const ponytail = (c: string) => (p: Pen, s: number) => {
  p.at({ x: -17, y: -16 }, s * 0.14, () =>
    p.shape(c, "M0 -7C-16 -11 -25 2 -22 20C-21 30 -26 34 -30 36C-16 39 -8 28 -9 16C-9 8 -4 6 2 6Z"),
  );
  p.shape(c, "M17 -13C8 -16 2 -13 -1 -7L-6 -4L-14 6C-23 -10 -19 -29 0 -30C13 -31 20 -23 17 -13Z");
};
const beard = (p: Pen, c: string) => p.shape(c, "M-4 1C0 8 9 6 18 5L19 8L17 10L18 15C15 24 4 22 -3 14Z", 1.6);
const glasses = (p: Pen) => p.line(INK, "M7 -8L18 -8L17 0L9 0ZM7 -6L-4 -5", 1.8);
const collar = (p: Pen, c: string) => p.shape(c, "M-8 -101L4 -93L13 -101L15 -91L6 -84L-9 -92Z", 1.8);
const strap = (p: Pen, c: string) =>
  p.shape(c, "M-8 -98L-1 -98C10 -82 8 -58 -8 -42L-13 -46C1 -60 2 -80 -8 -98Z", 1.8);
const belt = (p: Pen, c = INK) => p.shape(c, "M-19 -7L19 -7L19 1L-19 1Z", 1.4);

export const PEOPLE: Figure[] = [
  {
    name: "Doctor",
    going: "to the morning ward round",
    skin: SKIN[1],
    top: CREAM,
    bottom: RUST,
    shoes: DEEP,
    coat: 52,
    near: ARM.swing,
    far: ARM.hold,
    farHand: (p) => {
      p.shape(O, "M-4 -30L22 -26L16 12L-10 8Z");
      p.shape(CREAM, "M0 -24L18 -21L13 7L-5 4Z", 1.6);
      p.line(RUST, "M3 -16L13 -14M2 -9L12 -7M1 -2L8 -1", 1.8);
    },
    torso: (p) => {
      p.shape(AMBER, "M3 -98L13 -98L17 -62Z", 1.8);
      p.line(INK, "M17 -62C19 -30 18 0 21 50", 2);
      p.line(O, "M-7 -98C-2 -72 12 -76 12 -56", 3.6);
      p.shape(O, "M12 -56C6 -56 6 -46 12 -46C18 -46 18 -56 12 -56Z", 1.6);
      p.line(INK, "M-6 8L10 8L10 26L-6 26Z", 1.8);
    },
    head: (p) => {
      shortHair(DEEP)(p);
      glasses(p);
    },
  },
  {
    name: "Police officer",
    going: "to the next junction",
    height: 1.04,
    build: 1.08,
    skin: SKIN[2],
    top: BROWN,
    bottom: DEEP,
    shoes: RUST,
    near: ARM.swing,
    far: ARM.swing,
    torso: (p) => {
      collar(p, RUST);
      p.shape(PEACH, "M12 -78L19 -76L18 -67L12 -62L8 -68Z", 1.6);
      p.shape(O, "M-14 -90L-2 -93L0 -86L-13 -83Z", 1.6);
      belt(p, RUST);
      p.shape(INK, "M-14 -9L-4 -9L-5 16L-13 16Z", 0);
      p.shape(PEACH, "M11 -8L19 -8L19 2L11 2Z", 1.4);
    },
    head: (p) => {
      shortHair(INK)(p);
      p.shape(BROWN, "M-20 -21C-28 -36 -8 -42 6 -41C20 -40 24 -30 19 -21Z");
      p.shape(O, "M-20 -23L19 -23L19 -16L-19 -16Z", 1.8);
      p.shape(INK, "M14 -17C22 -18 30 -15 32 -10C26 -12 20 -12 14 -12Z", 0);
      p.shape(PEACH, "M9 -36L15 -34L13 -26L8 -27Z", 1.4);
    },
  },
  {
    name: "Student",
    going: "to a 9 a.m. lecture, at 9:10",
    height: 0.94,
    build: 0.92,
    skin: SKIN[0],
    top: O,
    bottom: BROWN,
    shoes: CREAM,
    near: ARM.strap,
    far: ARM.swing,
    back: (p, s) =>
      p.at({ x: -18, y: -58 }, s * 0.03, () => {
        p.shape(PEACH, "M4 -36C-24 -40 -36 -26 -35 -2L-35 34C-34 42 -12 44 4 40Z");
        p.shape(AMBER, "M-34 6L-10 6L-10 34L-33 36Z");
        p.line(INK, "M-30 14L-14 14", 2);
      }),
    torso: (p) => {
      p.shape(RUST, "M-12 -104C-20 -96 -16 -86 -6 -86C6 -86 16 -90 14 -100Z", 2);
      strap(p, PEACH);
      p.line(CREAM, "M9 -88L10 -72M14 -88L15 -74", 1.8);
    },
    head: (p) => {
      curls(DEEP)(p);
      p.line(CREAM, "M-3 -4C-11 -22 -8 -38 4 -39", 4.5);
      p.shape(CREAM, "M-9 -11C-1 -14 5 -7 2 3C-1 8 -9 7 -10 1Z");
    },
  },
  {
    name: "Teacher",
    going: "to class 7B, with the marked papers",
    height: 0.97,
    skin: SKIN[1],
    top: AMBER,
    bottom: RUST,
    legs: "skirt",
    shoes: PEACH,
    coat: 16,
    near: ARM.hold,
    far: ARM.carry,
    farHand: (p, s) =>
      p.at({ x: 0, y: 8 }, s * 0.06, () => {
        p.line(PEACH, "M-9 18C-8 -4 8 -4 9 18", 3);
        p.shape(PEACH, "M-20 16L20 16L17 58L-17 58Z");
        p.shape(O, "M0 44L-8 36C-12 30 -3 26 0 32C3 26 12 30 8 36Z", 1.4);
      }),
    hand: (p) => {
      p.shape(CREAM, "M-22 -40L10 -40L10 4L-22 4Z");
      p.shape(O, "M-17 -46L15 -46L15 -1L-17 -1Z");
      p.line(INK, "M-9 -36L7 -36M-9 -29L3 -29", 2);
    },
    // Hijab: drapes over the shoulders, so it is drawn with the head.
    head: (p) => {
      p.shape(
        PEACH,
        "M16 -19C10 -36 -22 -36 -23 -8C-24 12 -28 24 -30 36C-10 46 14 44 20 32C16 26 14 20 13 15C2 14 -1 4 1 -6C3 -14 9 -18 16 -19Z",
      );
      p.line(INK, "M-14 10C-6 24 6 28 16 27M-20 20C-12 30 -4 34 4 35", 1.8);
      glasses(p);
    },
  },
  {
    name: "Chef",
    going: "to the lunch rush",
    build: 1.14,
    belly: 9,
    skin: SKIN[0],
    top: CREAM,
    bottom: BROWN,
    shoes: RUST,
    near: ARM.tray,
    far: ARM.swing,
    hand: (p) => {
      p.shape(PEACH, "M-34 -10L38 -10L30 -3L-26 -3Z");
      p.shape(AMBER, "M-22 -11C-22 -38 26 -38 26 -11Z");
      p.shape(O, "M-3 -31C-3 -38 7 -38 7 -31Z", 1.8);
    },
    torso: (p) => {
      p.shape(O, "M-20 -6C-6 -14 14 -14 27 -8C30 14 28 36 24 54L-16 52C-20 30 -20 12 -20 -6Z");
      p.line(INK, "M4 -92L8 -14", 2);
      for (const y of [-78, -60, -42, -24]) p.shape(O, `M12 ${y}h4v4h-4Z`, 1.2);
      p.shape(O, "M-10 -103L12 -103L14 -92L2 -88L-10 -93Z", 1.8);
    },
    head: (p) => {
      shortHair(DEEP)(p);
      p.line(DEEP, "M12 6C15 3 19 4 21 7", 4.5);
      p.shape(CREAM, "M-18 -30C-36 -40 -24 -62 -10 -56C-4 -70 16 -68 18 -56C32 -58 34 -40 20 -30Z");
      p.shape(PEACH, "M-19 -32L20 -32L19 -17L-19 -17Z");
    },
  },
  {
    name: "Site engineer",
    going: "to floor 14, stairs only",
    height: 1.03,
    build: 1.08,
    skin: SKIN[1],
    top: O,
    sleeve: BROWN,
    bottom: RUST,
    shoes: PEACH,
    near: ARM.carry,
    far: ARM.hold,
    farHand: (p) =>
      p.at({ x: 2, y: 2 }, -0.5, () => {
        p.shape(CREAM, "M-9 -44L7 -44L7 26L-9 26Z");
        p.line(RUST, "M-9 -10L7 -10", 3);
      }),
    hand: (p, s) =>
      p.at({ x: 0, y: 8 }, s * 0.05, () => {
        p.line(PEACH, "M-12 14L-12 2L12 2L12 14", 4);
        p.shape(AMBER, "M-32 14L32 14L34 44L-34 44Z");
        p.line(INK, "M-33 24L33 24", 2);
        p.shape(CREAM, "M-6 20L6 20L6 29L-6 29Z", 1.6);
      }),
    torso: (p) => {
      p.shape(CREAM, "M-12 -97L-4 -97L-3 4L-13 4Z", 1.6);
      p.shape(CREAM, "M-22 -40L24 -40L23 -28L-20 -28Z", 1.6);
    },
    head: (p) => {
      shortHair(DEEP)(p);
      beard(p, DEEP);
      p.shape(AMBER, "M-22 -16C-24 -42 20 -46 21 -18L33 -14C34 -11 30 -10 26 -10L-22 -13Z");
      p.line(INK, "M-4 -37C0 -30 0 -24 -1 -17", 2);
    },
  },
  {
    name: "Nurse",
    going: "to the end of a double shift",
    height: 0.95,
    skin: SKIN[2],
    top: PEACH,
    shortSleeves: true,
    bottom: PEACH,
    shoes: CREAM,
    coat: 20,
    near: ARM.carry,
    far: ARM.swing,
    hand: (p, s) =>
      p.at({ x: 0, y: 8 }, s * 0.05, () => {
        p.line(CREAM, "M-9 12L-9 2L9 2L9 12", 3.6);
        p.shape(O, "M-26 12L26 12L26 46L-26 46Z");
        p.shape(CREAM, "M-4 17h8v8h8v8h-8v8h-8v-8h-8v-8h8Z", 1.2);
      }),
    torso: (p) => {
      p.shape(SKIN[2], "M2 -98L14 -98L15 -82Z", 1.8);
      p.line(INK, "M6 -66L18 -66L17 -52L7 -52Z", 1.8);
      p.line(O, "M9 -70L9 -58", 3);
    },
    head: (p) => {
      bun(DEEP)(p);
      p.shape(O, "M-19 -14C-24 -34 14 -40 18 -17C8 -21 -8 -20 -19 -9Z");
    },
  },
  {
    name: "Delivery rider",
    going: "to your neighbour, two minutes away",
    skin: SKIN[1],
    top: RUST,
    bottom: DEEP,
    shoes: O,
    near: ARM.swing,
    far: ARM.phone,
    farHand: (p) => p.shape(CREAM, "M-5 -16L6 -14L3 8L-8 6Z", 1.8),
    back: (p, s) =>
      p.at({ x: -18, y: -60 }, s * 0.02, () => {
        p.shape(O, "M2 -46L-60 -46L-60 32L2 32Z");
        p.shape(AMBER, "M2 -46L-60 -46L-52 -56L6 -56Z");
        p.line(INK, "M-60 -28L2 -28", 2);
        p.shape(CREAM, "M-42 -14L-18 -14L-20 14L-40 14Z", 1.8);
        p.line(INK, "M-36 -6C-34 4 -26 4 -24 -6", 2);
      }),
    torso: (p) => {
      strap(p, AMBER);
      p.shape(PEACH, "M-20 -36L22 -36L21 -29L-19 -29Z", 1.4);
    },
    head: (p) => {
      p.shape(O, "M-20 10C-32 -20 -16 -40 4 -39C22 -38 26 -24 23 -14L4 -12L0 14C-6 16 -14 14 -20 10Z");
      p.line(CREAM, "M-22 -20C-8 -28 8 -28 22 -22", 4);
      p.shape(DEEP, "M4 -14L27 -18C31 -10 29 -2 25 0L6 -2Z");
    },
  },
  {
    name: "Lawyer",
    going: "to court, rehearsing the opening line",
    height: 1.02,
    skin: SKIN[0],
    top: RUST,
    bottom: RUST,
    shoes: PEACH,
    coat: 24,
    near: ARM.carry,
    far: ARM.phone,
    farHand: (p) => p.shape(PEACH, "M-5 -16L6 -14L3 8L-8 6Z", 1.8),
    hand: (p, s) =>
      p.at({ x: 0, y: 8 }, s * 0.06, () => {
        p.line(PEACH, "M-10 12L-10 2L10 2L10 12", 4);
        p.shape(AMBER, "M-34 12L34 12L34 54L-34 54Z");
        p.line(INK, "M-34 28L34 28", 2);
        p.shape(CREAM, "M-5 24L5 24L5 33L-5 33Z", 1.6);
      }),
    torso: (p) => {
      p.shape(CREAM, "M0 -99L14 -99L20 -56Z", 1.8);
      p.shape(O, "M10 -94L16 -94L20 -58L15 -66Z", 1.4);
      p.line(AMBER, "M-2 -97C2 -80 12 -64 20 -52L21 20", 2.2);
    },
    head: (p) => {
      shortHair(BROWN)(p);
    },
  },
  {
    name: "Firefighter",
    going: "to wherever everyone else is leaving",
    height: 1.05,
    build: 1.18,
    skin: SKIN[2],
    top: AMBER,
    bottom: AMBER,
    shoes: DEEP,
    coat: 26,
    near: ARM.swing,
    far: ARM.swing,
    back: (p) => {
      p.shape(CREAM, "M-22 -86C-42 -88 -42 -76 -42 -70L-42 -24C-40 -14 -24 -14 -22 -22Z");
      p.line(INK, "M-42 -60L-22 -60M-42 -36L-22 -36", 2);
    },
    torso: (p) => {
      p.shape(CREAM, "M-24 -46L26 -46L25 -36L-23 -36Z", 1.6);
      p.shape(CREAM, "M-24 8L25 8L26 18L-25 18Z", 1.6);
      p.shape(BROWN, "M-12 -106L13 -106L16 -90L-12 -90Z", 2);
    },
    head: (p) => {
      p.shape(
        O,
        "M-18 -14C-20 -40 -2 -47 6 -45C20 -42 22 -28 20 -18L32 -11L18 -11L-16 -11L-36 2C-36 -8 -28 -14 -18 -14Z",
      );
      p.line(INK, "M-14 -20C-2 -26 10 -26 20 -20M4 -45C10 -36 10 -30 9 -24", 2);
      p.shape(CREAM, "M13 -36L22 -34L22 -23L14 -24Z", 1.6);
    },
  },
  {
    name: "Tea picker",
    going: "to the top of the estate",
    height: 0.92,
    skin: SKIN[2],
    top: RUST,
    shortSleeves: true,
    bottom: O,
    legs: "skirt",
    shoes: BROWN,
    near: ARM.strap,
    far: ARM.swing,
    back: (p) => {
      p.shape(PEACH, "M-16 -78L-66 -84C-62 -46 -56 -22 -48 -4L-18 -6Z");
      p.line(INK, "M-64 -66L-17 -62M-60 -46L-17 -44M-55 -26L-18 -24M-50 -82L-38 -5M-32 -80L-27 -5", 1.6);
      p.shape(AMBER, "M-66 -84C-70 -96 -58 -98 -54 -94C-52 -106 -38 -104 -36 -97C-30 -104 -14 -98 -16 -78Z");
    },
    torso: (p) => {
      p.shape(AMBER, "M-10 -99C2 -92 14 -60 22 -20L20 8L-19 8C-10 -10 8 -30 -12 -92Z", 2);
    },
    head: (p) => {
      bun(INK)(p);
      p.shape(AMBER, "M17 -17C10 -36 -22 -34 -24 -6C-26 8 -30 16 -32 24L-14 20C-12 6 -8 -8 -2 -11Z");
      p.line(CREAM, "M-14 -30C-22 -22 -22 -12 -22 -2", 2.4);
    },
  },
  {
    name: "Photographer",
    going: "to catch the light",
    height: 0.98,
    build: 1.02,
    skin: SKIN[0],
    top: PEACH,
    bottom: RUST,
    legs: "shorts",
    shoes: CREAM,
    near: ARM.hold,
    far: ARM.hold,
    back: (p, s) =>
      p.at({ x: -14, y: -8 }, s * 0.05, () => {
        p.shape(BROWN, "M-30 -12L14 -12L14 24L-30 24Z");
        p.shape(RUST, "M-32 -14L14 -14L14 2L-31 2Z", 2);
      }),
    torso: (p) => {
      strap(p, BROWN);
    },
    hand: (p) => {
      p.shape(DEEP, "M-20 -20L10 -20L10 6L-20 6Z");
      p.shape(DEEP, "M-14 -27L0 -27L2 -20L-16 -20Z", 2);
      p.shape(AMBER, "M10 -16L28 -18L28 4L10 2Z");
      p.line(CREAM, "M24 -14L24 0", 2.4);
    },
    head: (p) => {
      ponytail(BROWN)(p, 0);
      p.shape(O, "M-20 -15C-22 -38 16 -40 18 -18L-20 -13Z");
      p.shape(RUST, "M12 -20C22 -22 32 -18 35 -13L14 -14Z");
    },
  },
  {
    name: "Pilot",
    going: "to gate 22, final call",
    height: 1.04,
    skin: SKIN[1],
    top: CREAM,
    bottom: BROWN,
    shoes: O,
    near: ARM.pull,
    far: ARM.swing,
    // Counter the body lean so the case stays on the floor.
    hand: (p) => {
      p.line(PEACH, "M-2 2L-36 92", 4);
      p.at({ x: -36, y: 90 }, 0.27, () => {
        p.shape(O, "M-20 0L20 0L20 66L-20 66Z");
        p.line(INK, "M-10 8L-10 58M0 8L0 58M10 8L10 58", 2);
        p.shape(CREAM, "M10 66C10 60 20 60 20 66C20 74 10 74 10 66Z", 1.8);
      });
    },
    torso: (p) => {
      p.shape(O, "M10 -96L16 -94L20 -40L13 -44Z", 1.6);
      p.shape(BROWN, "M-14 -92L0 -95L1 -87L-13 -84Z", 1.6);
      p.line(AMBER, "M-9 -92L-8 -86M-4 -93L-3 -87", 2);
      belt(p);
    },
    head: (p) => {
      shortHair(INK)(p);
      p.shape(CREAM, "M-20 -22C-30 -36 -8 -43 8 -42C22 -40 25 -30 19 -22Z");
      p.shape(BROWN, "M-20 -24L19 -24L19 -16L-19 -16Z", 1.8);
      p.shape(O, "M14 -17C22 -18 30 -15 32 -10C26 -12 20 -12 14 -12Z", 1.6);
    },
  },
  {
    name: "Musician",
    going: "to soundcheck",
    build: 0.94,
    skin: SKIN[2],
    top: DEEP,
    bottom: AMBER,
    shoes: CREAM,
    coat: 14,
    near: ARM.strap,
    far: ARM.swing,
    back: (p, s) =>
      p.at({ x: -26, y: -40 }, -0.16 + s * 0.02, () => {
        p.shape(
          O,
          "M-6 -112L6 -112L8 -48C24 -42 22 -20 14 -8C28 6 28 46 0 46C-28 46 -28 6 -14 -8C-22 -20 -24 -42 -8 -48Z",
        );
        p.line(INK, "M-14 -8C-6 -4 6 -4 14 -8", 2);
        p.shape(PEACH, "M-6 10h12v12h-12Z", 1.8);
      }),
    torso: (p) => {
      p.shape(CREAM, "M3 -98L13 -98L20 -40L20 8L9 8Z", 1.8);
      strap(p, AMBER);
    },
    head: (p) => {
      p.shape(
        DEEP,
        "M17 -14C10 -14 2 -14 0 -7L-6 -4L-8 6C-20 14 -34 4 -30 -10C-38 -24 -26 -40 -14 -40C-6 -50 16 -48 19 -36C28 -32 26 -18 17 -14Z",
      );
      p.line(O, "M-30 -16C-10 -24 6 -24 22 -20", 4.5);
      beard(p, DEEP);
    },
  },
  {
    name: "Cricketer",
    going: "to the crease, seven needed off four",
    height: 1.02,
    skin: SKIN[2],
    top: O,
    shortSleeves: true,
    bottom: CREAM,
    shoes: PEACH,
    near: ARM.carry,
    far: ARM.swing,
    hand: (p, s) =>
      p.at({ x: 0, y: 2 }, 0.95 + s * 0.08, () => {
        p.shape(DEEP, "M-4 -14L4 -14L4 20L-4 20Z", 1.8);
        p.shape(PEACH, "M-10 22C-10 16 10 16 10 22L11 92L-11 92Z");
        p.line(RUST, "M0 24L0 88", 2);
        p.shape(O, "M-10 40h21v14h-21Z", 1.4);
      }),
    torso: (p) => {
      p.line(CREAM, "M-20 -50L22 -50", 4);
      belt(p, CREAM);
    },
    head: (p) => {
      shortHair(INK)(p);
      p.shape(BROWN, "M-20 -12C-24 -38 18 -42 21 -18L33 -13L20 -12L-8 -12L-12 6C-18 4 -20 -4 -20 -12Z");
      p.line(PEACH, "M20 -8L30 -7M19 0L29 1M18 8L27 9M30 -9L27 10", 2.2);
    },
  },
];
