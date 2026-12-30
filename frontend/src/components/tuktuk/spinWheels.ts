/** Turns the wheels to match the distance covered, in pixels at the drawn size. */
export function spinWheels(svg: SVGSVGElement, distance: number, width: number) {
  const angle = (distance / ((11.5 * width) / 128)) * (180 / Math.PI);
  svg.querySelectorAll("[data-wheel]").forEach((w) => w.setAttribute("transform", `rotate(${angle % 360})`));
}
