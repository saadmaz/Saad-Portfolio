type Hair = "short" | "afro" | "hijab" | "ponytail" | "bun" | "long" | "cap" | "headphones" | "curls";
const HAIR: Hair[] = [
  "short",
  "hijab",
  "afro",
  "ponytail",
  "short",
  "bun",
  "headphones",
  "long",
  "cap",
  "curls",
];

/** Heads and shoulders are drawn in a 200 × 210 box, seen from behind, with the neck on x = 100. */
const BOX = { w: 200, h: 210 };
/** Rows from the screen to the camera: size as a share of the hall height, and how far heads rise. */
const ROWS = [
  { size: 0.2, top: 0.705, gap: 0.62 },
  { size: 0.29, top: 0.745, gap: 0.64 },
  { size: 0.43, top: 0.8, gap: 0.68 },
];
const CLAP_SECONDS = 3.4;

type Seat = { row: number; x: number; hair: Hair; shade: number; phase: number; phone: boolean };
type Look = { cloth: string; hair: string; skin: string; line: string; rim: string };

const DARK: Look = {
  cloth: "#0c0c0e",
  hair: "#070708",
  skin: "#121214",
  line: "rgb(255 255 255 / 0.05)",
  rim: "rgb(255 178 120 / 0.55)",
};
/** In the spotlight people turn into the ink sketches from the crowd at the bottom of the page. */
const LIT: Look = { cloth: "#faf9f5", hair: "#111113", skin: "#faf9f5", line: "#111113", rim: "#111113" };

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const HEAD = "M100 22C76 22 66 42 67 64C68 86 78 104 100 104C122 104 132 86 133 64C134 42 124 22 100 22Z";
const BODY =
  "M4 210C6 168 18 146 46 136C66 129 82 126 86 116L87 96H113L114 116C118 126 134 129 154 136C182 146 194 168 196 210Z";
const SCALP =
  "M100 18C72 18 62 42 65 66C67 84 74 96 84 101C94 97 106 97 116 101C126 96 133 84 135 66C138 42 128 18 100 18Z";

const HAIR_SHAPES: Record<Hair, string[]> = {
  short: [SCALP],
  headphones: [SCALP],
  curls: [
    "M100 14C90 8 78 14 76 22C64 24 60 36 64 44C56 52 58 64 64 70C62 82 70 92 80 94C90 102 110 102 120 94C130 92 138 82 136 70C142 64 144 52 136 44C140 36 136 24 124 22C122 14 110 8 100 14Z",
  ],
  afro: [
    "M100 2C84 -3 66 6 60 18C46 24 42 42 47 54C41 68 48 84 60 89C68 101 86 104 100 100C114 104 132 101 140 89C152 84 159 68 153 54C158 42 154 24 140 18C134 6 116 -3 100 2Z",
  ],
  hijab: [
    "M100 14C70 14 58 40 62 68C64 88 60 104 48 120C36 134 40 150 58 154C82 160 118 160 142 154C160 150 164 134 152 120C140 104 136 88 138 68C142 40 130 14 100 14Z",
  ],
  ponytail: [SCALP, "M92 58C84 82 82 118 90 150C94 160 106 160 110 150C118 118 116 82 108 58Z"],
  bun: [SCALP, "M100 2C86 2 80 12 82 22C84 32 92 35 100 35C108 35 116 32 118 22C120 12 114 2 100 2Z"],
  long: [
    "M100 16C70 16 60 42 62 70C62 100 56 126 60 146C84 154 116 154 140 146C144 126 138 100 138 70C140 42 130 16 100 16Z",
  ],
  cap: [SCALP, "M66 54C64 28 80 14 100 14C120 14 136 28 134 54C112 60 88 60 66 54Z"],
};
/** Ink detail: strands, folds and seams. */
const HAIR_LINES: Record<Hair, string> = {
  short:
    "M84 30C78 44 78 60 82 76M100 26V90M116 30C122 44 122 60 118 76M92 28C88 48 89 68 91 84M108 28C112 48 111 68 109 84",
  headphones: "M100 26V90M88 30C84 48 85 66 88 82M112 30C116 48 115 66 112 82",
  curls:
    "M80 34C88 30 92 38 86 42M104 28C112 26 114 34 108 38M118 48C126 46 128 54 121 58M74 58C82 54 86 62 80 66M96 52C104 48 108 56 101 60M88 78C96 74 100 82 93 86M112 74C120 72 122 80 115 84",
  afro: "M66 30C74 26 78 34 72 38M92 16C100 12 104 20 97 24M122 24C130 22 132 30 126 34M56 58C64 54 68 62 61 66M84 46C92 42 96 50 89 54M112 50C120 46 124 54 117 58M138 58C144 56 147 63 141 67M74 80C82 76 86 84 79 88M102 78C110 74 114 82 107 86M126 82C133 79 136 86 130 90",
  hijab:
    "M78 34C68 58 74 92 62 124M122 34C132 58 126 92 138 124M100 24C96 60 104 100 98 150M70 110C88 122 112 122 130 110M62 134C86 146 114 146 138 134",
  ponytail:
    "M80 32C84 46 92 54 98 58M120 32C116 46 108 54 102 58M72 60C82 62 92 60 98 58M128 60C118 62 108 60 102 58M97 74C93 100 94 126 98 148M104 74C107 100 106 126 103 148",
  bun: "M90 14C96 8 108 10 112 18M88 24C96 28 106 28 112 24M76 48C86 40 96 36 100 36C104 36 114 40 124 48M72 68C84 54 94 44 100 38C106 44 116 54 128 68",
  long: "M100 22V148M86 26C76 62 80 104 74 146M114 26C124 62 120 104 126 146M92 24C88 66 90 108 87 150M108 24C112 66 110 108 113 150",
  cap: "M100 14V56M84 18C78 30 76 42 77 56M116 18C122 30 124 42 123 56M88 57C92 47 108 47 112 57M84 72V88M100 70V92M116 72V88",
};

/** Draws the audience of House Lights, seen from the back of the room. */
export class Audience {
  private c: CanvasRenderingContext2D;
  private lit: CanvasRenderingContext2D;
  private sprites = new Map<string, HTMLCanvasElement>();
  private seats: Seat[] = [];
  private w = 0;
  private h = 0;
  private dpr = 1;
  private clapping = CLAP_SECONDS;
  /** Where the canvas starts, measured from the top of the hall. */
  private offset = 0;
  private thumb: HTMLCanvasElement | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.c = canvas.getContext("2d")!;
    this.lit = document.createElement("canvas").getContext("2d")!;
  }

  /** The picture on the big screen, which people are also filming on their phones. */
  show(photo: HTMLImageElement) {
    const { naturalWidth: w, naturalHeight: h } = photo;
    if (!w) return;
    // One small copy, so the phones never have to shrink the full photo again.
    this.thumb = document.createElement("canvas");
    this.thumb.width = 186;
    this.thumb.height = 108;
    const cut = Math.min(h, (w * 108) / 186);
    this.thumb.getContext("2d")!.drawImage(photo, 0, (h - cut) * 0.3, w, cut, 0, 0, 186, 108);
  }
  applaud() {
    this.clapping = 0;
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    this.w = w;
    this.h = h;
    this.offset = Math.round(h * 0.5);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const { canvas } of [this.c, this.lit]) {
      canvas.width = Math.round(w * this.dpr);
      canvas.height = Math.round((h - this.offset) * this.dpr);
    }
    this.sprites.clear();
    const rand = seeded(11);
    this.seats = ROWS.flatMap((r, row) => {
      const wide = this.tall(row) * (BOX.w / BOX.h);
      const count = Math.ceil(w / (wide * r.gap)) + 1;
      const step = w / (count - 1);
      return Array.from({ length: count }, (_, i) => ({
        row,
        x: (i + (row % 2 ? 0.5 : 0) + (rand() - 0.5) * 0.22) * step,
        hair: HAIR[(i * 3 + row * 4) % HAIR.length],
        shade: rand(),
        phase: rand() * 20,
        phone: row > 0 && rand() < 0.2,
      }));
    });
  }

  private tall(row: number) {
    return Math.min(this.h, this.w * 1.1) * ROWS[row].size;
  }

  private sprite(seat: Seat, lit: boolean) {
    const key = `${seat.row}${seat.hair}${lit}`;
    let sprite = this.sprites.get(key);
    if (sprite) return sprite;
    const s = (this.tall(seat.row) / BOX.h) * this.dpr;
    sprite = document.createElement("canvas");
    sprite.width = Math.ceil(BOX.w * s);
    sprite.height = Math.ceil((BOX.h + 10) * s);
    const c = sprite.getContext("2d")!;
    c.setTransform(s, 0, 0, s, 0, 10 * s);
    c.lineJoin = c.lineCap = "round";
    const look = lit ? LIT : DARK;
    const outline = c.createLinearGradient(0, 0, 0, BOX.h);
    outline.addColorStop(0, look.rim);
    outline.addColorStop(1, lit ? look.rim : "rgb(255 178 120 / 0)");
    const shape = (d: string, fill: string) => {
      const p = new Path2D(d);
      if (lit) {
        // A pale edge keeps dark hair readable against a dark room.
        c.strokeStyle = LIT.cloth;
        c.lineWidth = 9;
        c.stroke(p);
      }
      c.fillStyle = fill;
      c.fill(p);
      c.strokeStyle = outline;
      c.lineWidth = lit ? 3 : 1.8;
      c.stroke(p);
    };
    const lines = (d: string, color: string, width = 1.5) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(new Path2D(d));
    };
    shape(BODY, look.cloth);
    lines(
      "M30 160C38 176 40 192 40 210M170 160C162 176 160 192 160 210M72 134C84 142 116 142 128 134",
      look.line,
      2,
    );
    if (lit)
      lines(
        "M52 150L42 166M60 150L46 174M68 152L52 180M148 150L158 166M140 150L154 174M100 150V206M88 200L80 210M120 196L110 210M132 196L122 210",
        look.line,
        1.1,
      );
    // Ears, then the head itself.
    if (seat.hair !== "hijab" && seat.hair !== "afro" && seat.hair !== "long") {
      shape("M67 60C58 56 56 72 68 80Z", look.skin);
      shape("M133 60C142 56 144 72 132 80Z", look.skin);
    }
    shape(HEAD, look.skin);
    const cloth = seat.hair === "hijab";
    HAIR_SHAPES[seat.hair].forEach((d, i) =>
      shape(d, cloth || (seat.hair === "cap" && i) ? look.cloth : look.hair),
    );
    lines(
      HAIR_LINES[seat.hair],
      cloth || !lit || seat.hair === "cap" ? look.line : "rgb(255 255 255 / 0.4)",
      1.4,
    );
    if (seat.hair === "headphones") {
      c.lineWidth = 7;
      c.strokeStyle = lit ? "#ff5f00" : "#1a1a1d";
      c.stroke(new Path2D("M64 66C58 20 80 8 100 8C120 8 142 20 136 66"));
      shape("M56 56H68V86H56Z", lit ? "#ff5f00" : "#1a1a1d");
      shape("M132 56H144V86H132Z", lit ? "#ff5f00" : "#1a1a1d");
    }
    this.sprites.set(key, sprite);
    return sprite;
  }

  /** One raised arm ending in a flat hand; `side` is -1 or 1 and `gap` is how far apart the hands are. */
  private arm(c: CanvasRenderingContext2D, side: 1 | -1, gap: number, up: number, lit: boolean) {
    const look = lit ? LIT : DARK;
    const hand = { x: 100 + side * (9 + gap * 26), y: 150 - up * 150 };
    const elbow = { x: 100 + side * (92 + gap * 6), y: 160 - up * 60 };
    const limb = new Path2D(
      `M${100 + side * 76} 176Q${elbow.x} ${elbow.y} ${hand.x + side * 6} ${hand.y + 26}`,
    );
    c.lineCap = "round";
    c.strokeStyle = look.rim;
    c.lineWidth = lit ? 28 : 25;
    c.stroke(limb);
    c.strokeStyle = look.cloth;
    c.lineWidth = 22;
    c.stroke(limb);
    c.save();
    c.translate(hand.x, hand.y);
    c.rotate(side * (0.1 + gap * 0.3));
    c.scale(side, 1);
    const palm = new Path2D(
      "M-9 30C-11 18 -12 8 -11 -2L-10 -22C-10 -27 -4 -27 -4 -22L-4 -29C-4 -34 3 -34 3 -29L3 -26C4 -31 10 -30 10 -25L10 -17C12 -21 17 -19 16 -14C15 0 14 16 11 30Z",
    );
    c.fillStyle = look.skin;
    c.fill(palm);
    c.strokeStyle = look.rim;
    c.lineWidth = lit ? 2.6 : 1.6;
    c.stroke(palm);
    c.lineWidth = lit ? 1.6 : 1;
    c.stroke(new Path2D("M-4 -20V-5M3 -24V-5M10 -17V-4"));
    c.restore();
  }

  private person(c: CanvasRenderingContext2D, seat: Seat, time: number, lit: boolean) {
    const r = ROWS[seat.row];
    const tall = this.tall(seat.row);
    const s = (tall / BOX.h) * this.dpr;
    // Small shifts in the seat, and now and then a longer lean to whisper to a neighbour.
    const whisper = Math.max(0, Math.sin(time * 0.35 + seat.phase) - 0.86) * 7;
    const lean = Math.sin(time * 0.6 + seat.phase * 3) * 0.012 + whisper * 0.09;
    // Applause travels from the front rows back to the screen.
    const t = this.clapping - (ROWS.length - 1 - seat.row) * 0.28 - seat.shade * 0.25;
    const up = t > 0 ? Math.min(1, t * 4) * Math.min(1, Math.max(0, (CLAP_SECONDS - 0.9 - t) * 3)) : 0;
    const bob = up * Math.abs(Math.sin(t * 13)) * 3;
    const cos = Math.cos(lean) * s;
    const sin = Math.sin(lean) * s;
    const top = Math.max(r.top * this.h, this.h - tall * 0.94) + seat.shade * tall * 0.08;
    const footY = (top + tall - this.offset) * this.dpr;
    c.setTransform(
      cos,
      sin,
      -sin,
      cos,
      seat.x * this.dpr - 100 * cos + 210 * sin,
      footY - 210 * cos - 100 * sin - bob * s,
    );
    c.drawImage(this.sprite(seat, lit), 0, -10, BOX.w, BOX.h + 10);
    if (up > 0.02) {
      const gap = Math.abs(Math.sin(t * 13 + seat.phase));
      this.arm(c, -1, gap, up, lit);
      this.arm(c, 1, gap, up, lit);
    } else if (seat.phone) this.phone(c, seat, time, lit);
  }

  private phone(c: CanvasRenderingContext2D, seat: Seat, time: number, lit: boolean) {
    const y = 6 + Math.sin(time * 0.9 + seat.phase) * 3;
    this.arm(c, 1, 1.35, 0.72, lit);
    c.save();
    c.translate(140, y - 18);
    c.rotate(-0.05);
    c.shadowColor = "rgb(255 120 30 / 0.9)";
    c.shadowBlur = 26 * this.dpr;
    c.fillStyle = "#ff7a1f";
    c.beginPath();
    c.roundRect(-34, -20, 68, 42, 5);
    c.fill();
    c.shadowBlur = 0;
    if (this.thumb) c.drawImage(this.thumb, -31, -17, 62, 36);
    c.strokeStyle = "#050506";
    c.lineWidth = 4;
    c.stroke();
    c.restore();
  }

  /** `light` is where the spotlight falls, in CSS pixels. */
  draw(time: number, dt: number, light: { x: number; y: number }) {
    if (!this.w) return;
    this.clapping += dt;
    const { c, lit, dpr } = this;
    const reach = Math.max(120, this.h * 0.32) * dpr;
    for (const x of [c, lit]) {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = "source-over";
      x.clearRect(0, 0, x.canvas.width, x.canvas.height);
    }
    for (const seat of this.seats) this.person(c, seat, time, false);

    // The lit version is only drawn where the light falls, then feathered into the dark one.
    const lx = light.x * dpr;
    const ly = (light.y - this.offset) * dpr;
    lit.save();
    lit.beginPath();
    lit.rect(lx - reach, ly - reach, reach * 2, reach * 2);
    lit.clip();
    for (const seat of this.seats) {
      const near = this.tall(seat.row) * dpr;
      if (Math.abs(seat.x * dpr - lx) < reach + near) this.person(lit, seat, time, true);
    }
    lit.setTransform(1, 0, 0, 1, 0, 0);
    const pool = lit.createRadialGradient(lx, ly, reach * 0.45, lx, ly, reach);
    pool.addColorStop(0, "rgb(0 0 0 / 1)");
    pool.addColorStop(1, "rgb(0 0 0 / 0)");
    lit.globalCompositeOperation = "destination-in";
    lit.fillStyle = pool;
    lit.fillRect(lx - reach, ly - reach, reach * 2, reach * 2);
    lit.restore();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(lit.canvas, 0, 0);
  }
}
