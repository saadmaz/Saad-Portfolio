/** Share of a drawing above the hips. */
export const HIPS = 0.53;
/** Leg positions drawn per person, from closed to open. */
export const POSES = 7;

/**
 * Each person is a single drawing in mid-stride. Narrowing it from the hips down, more towards the feet,
 * brings the legs together and apart again, which reads as walking. Works a line of pixels at a time so
 * edges stay smooth.
 */
export function drawLegs(image: HTMLCanvasElement, axis: number, hips: number, pose: number) {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height - hips;
  const c = canvas.getContext("2d")!;
  const closed = 0.6 * (1 - pose / (POSES - 1));
  for (let y = 0; y < canvas.height; y++) {
    const squeeze = 1 - closed * (y / canvas.height) ** 0.8;
    c.drawImage(image, 0, hips + y, image.width, 1, axis * (1 - squeeze), y, image.width * squeeze, 1);
  }
  return canvas;
}
