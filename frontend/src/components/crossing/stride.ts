/** Share of a drawing above the hips. */
const HIPS = 0.53;

type Surface = HTMLCanvasElement | OffscreenCanvas;
type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface StripSpec {
  /** Where the drawing sits in the source image: x, y, width, height. */
  frame: readonly [number, number, number, number];
  /** Finished pixels per source pixel. */
  scale: number;
  /** The point between the feet, as a share of the width. */
  axis: number;
  /** Leg positions to draw, from closed to open. */
  poses: number;
  /** How dark the ink is; the rest washes out to white. */
  ink?: number;
  /** Sideways motion blur, as a share of the width. */
  smear?: number;
}

/** One person, ready to walk: the body, with every leg position stacked underneath it. */
export interface Strip<T extends CanvasImageSource = CanvasImageSource> {
  image: T;
  width: number;
  /** Height of the whole figure, and of the part above the hips. */
  height: number;
  hips: number;
  axis: number;
  poses: number;
}

/**
 * Each person is a single drawing in mid-stride. Narrowing it from the hips down, more towards the feet,
 * brings the legs together and apart again, which reads as walking. That takes a line of pixels at a time
 * to keep edges smooth, so it is all done once, up front and on the processor: the same work on a
 * graphics-backed canvas can lock the whole page up.
 */
export function buildStrip<T extends Surface>(
  source: CanvasImageSource,
  spec: StripSpec,
  surface: (w: number, h: number) => T,
): Strip<T> {
  const { frame, scale: s, poses, ink = 1, smear = 0 } = spec;
  const [x, y, w, h] = frame;
  const reach = w * s * smear;
  const width = Math.ceil(w * s + reach * 2);
  const height = Math.ceil(h * s);
  const hips = Math.round(height * HIPS);
  const legs = height - hips;
  const axis = reach + w * s * spec.axis;
  const context = (canvas: Surface) =>
    canvas.getContext("2d", { willReadFrequently: true }) as unknown as Context;

  const figure = surface(width, height);
  const f = context(figure);
  f.imageSmoothingQuality = "high";
  // Motion blur is a running average of copies, each nudged sideways.
  const copies = smear ? 20 : 1;
  for (let i = 0; i < copies; i++) {
    f.globalAlpha = 1 / (i + 1);
    f.drawImage(source, x, y, w, h, (reach * 2 * (i + 0.5)) / copies, 0, w * s, h * s);
  }
  f.globalAlpha = 1 - ink;
  f.globalCompositeOperation = "source-atop";
  f.fillStyle = "#fff";
  f.fillRect(0, 0, width, height);

  const image = surface(width, hips + 1 + legs * poses);
  const c = context(image);
  c.drawImage(figure, 0, 0, width, hips + 1, 0, 0, width, hips + 1);
  for (let pose = 0; pose < poses; pose++) {
    const closed = 0.6 * (1 - pose / (poses - 1));
    const top = hips + 1 + legs * pose;
    for (let line = 0; line < legs; line++) {
      const squeeze = 1 - closed * (line / legs) ** 0.8;
      c.drawImage(figure, 0, hips + line, width, 1, axis * (1 - squeeze), top + line, width * squeeze, 1);
    }
  }
  return { image, width, height, hips, axis, poses };
}

/** Draws someone with their feet on the origin. `phase` moves on by π with every step. */
export function drawStrip(c: CanvasRenderingContext2D, strip: Strip, phase: number) {
  const { image, width, height, hips, axis, poses } = strip;
  const pose = Math.round(Math.abs(Math.cos(phase)) * (poses - 1));
  const legs = height - hips;
  c.drawImage(image, 0, hips + 1 + legs * pose, width, legs, -axis, -legs, width, legs);
  // One shared line of pixels hides the join.
  c.drawImage(image, 0, 0, width, hips + 1, -axis, -height, width, hips + 1);
}
