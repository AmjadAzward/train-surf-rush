import { part, railBox } from "../render/view";
import { local } from "./island";

// Keep the route on the far side of both railway beds, away from platforms.
export function scenicBank(
  side: number,
  block: number,
  s: number,
  time: number,
  night: number,
) {
  if (side < 0) {
    railBox(-30, -3.49, s, 42, 0.25, 8.15, 0x138d98);
    part(-31, -3.6, s, 16, 4, 11, 0x3c773c, 1);
    const wave = Math.sin(time * 2.2 + block);
    for (let n = 0; n < 4; n++)
      part(-12 - n * 2 + wave, -3.34, s + n - 2, 1.75, 0.03, 0.14, 0x9cded3);
    if (block % 4 === 1) {
      const x = -14 + Math.sin(time * 0.52 + block),
        y = -3.05 + 0.09 * wave;
      part(x, y, s, 2, 0.94, 6.6, 0xd55327, 1);
      part(x, y + 0.29, s, 1.86, 0.17, 5.18, 0xffd772, 1);
      local(x, s, y + 0.34, block, "fisher", time * 11);
      part(
        x + 0.92,
        y + 0.84,
        s,
        0.084,
        2.67,
        0.09,
        0x683e2a,
        2,
        0.48,
        0.47 * wave,
      );
      part(x - 0.48, y + 2.54, s, 0.084, 4.7, 0.08, 0x78512b);
      for (let n = 0; n < 7; n++)
        part(
          x - 0.45,
          y + 1.65 + 0.41 * n,
          s - 0.16 * n,
          0.1,
          0.43,
          3.28 - 0.39 * n,
          n === 2 ? 0xd4442b : 0xffedb9,
          0,
          0,
          0,
          0.18,
        );
    }
    if (block % 4 === 3) {
      part(-13, -0.9, s, 5, 0.24, 5, 0x986248);
      for (const k of [-1, 1])
        for (const l of [-1, 1])
          part(-13 + k * 2, -2.61, s + l * 2, 0.26, 4, 0.25, 0x52372a, 2);
      local(-11.4, s, -0.78, 2, "passenger", time * 13);
      part(-14, 1.09, s, 0.12, 4.1, 0.12, 0x633b28);
      part(-14, 3, s, 0.44, 0.69, 0.44, night > 0.2 ? 0xffb228 : 0xffcc71, 2);
    }
  } else {
    railBox(-21, -3.6, s, 23, 5, 8.17, 0x437032);
    part(-20, 1.5, s, 14, 11 + Math.sin(block) * 4, 15, 0x495f43, 1);
    for (let n = 0; n < 3; n++) {
      part(-11.5 - 2 * n, n * 0.85 - 1, s, 2.65, 2.1, 8.2, 0x725537);
      part(
        -11.5 - 2 * n,
        n * 0.85 + 0.16,
        s,
        3,
        0.68,
        8.26,
        n % 2 ? 0x5c9937 : 0x74ac46,
      );
    }
    if (block % 4 === 0) local(-11, s, 0.51, block, "picker", time * 11);
    if (block === 15 || block === 23) {
      for (let k = -2; k <= 2; k++) {
        part(-13.2, 3, s + 0.58 * k, 0.42, 7, 0.69, 0x7dced9, 1);
        part(
          -12.96,
          6 - ((time * 5 + k + 10) % 6),
          s + k * 0.58,
          0.1,
          1.64,
          0.26,
          0xdafafa,
          1,
        );
        part(-12.48, 0.56, s + 0.58 * k, 1.62, 0.57, 0.79, 0xd8f5f5, 1);
      }
    }
  }
}
