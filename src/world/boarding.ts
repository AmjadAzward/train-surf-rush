import { part, railBox } from "../render/view";
import { local } from "./island";
export function smooth(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}
// Camera and train share a moving frame. The platform slides past after boarding.
export function boarding(t: number) {
  const shift = 7.5 * Math.max(0, t - 2.7) ** 2;
  for (let j = -2; j < 6; j++) {
    const s = j * 7 - shift;
    if (s < -12) continue;
    railBox(6.4, -2.91, s, 6.76, 3.62, 7.05, 0xba9266);
    railBox(3.31, -1.065, s, 0.19, 0.066, 7.05, 0xffc742);
    railBox(8, 1.98, s, 5.3, 0.22, 7.08, 0x9f4329);
    part(8.34, 0.5, s, 0.17, 3.24, 0.17, 0x147575);
    part(7.33, 1.73, s, 0.23, 0.12, 3, 0xffedaa);
    local(7.12, s + 1.2, -1.09, j + 3, "passenger", t * 11);
    local(7.7, s - 1, -1.09, j + 6, "vendor", t * 11);
    if (j === 1) {
      part(6.41, 1.17, s, 3.19, 0.76, 0.15, 0x724039);
      part(6.41, 1.16, s - 0.1, 2.43, 0.12, 0.05, 0xffebbc);
    }
  }
  const door = 3;

  const close = smooth((t - 2.1) / 0.6);
  part(2.79, -1.91, door, 0.11, 2.8, 1.66, 0x0d2132);
  part(2.98, -1.39, door, 0.65, 0.12, 1.5, 0xe3b948);
  for (let j = 0; j < 2; j++) {
    const u = smooth((t - 0.58 * j) / 1.5);
    if (u < 1)
      local(
        5.8 - 3.38 * u,
        door + (0.58 + j) * (1 - u),
        -1.1 - 0.26 * u + 0.04 * Math.sin(u * 25),
        j + 2,
        "passenger",
        t * 14,
      );
  }
  part(2.9, -1.92, door - 1.59 * (1 - close), 0.09, 2.74, 1.58, 0x11636f);
  part(2.96, -1.35, door - 1.59 * (1 - close), 0.09, 1.08, 1.25, 0x263b56);
}
