import { tuk } from "./threeWheeler";

import { stall } from "./island";
import { curve, part, railBox } from "../render/view";
export function coast(j: number, s: number, d: number) {
  for (let k = 0; k < 8; k++) {
    const x = -6 - ((j * 17 + k * 13) ** 2 % 43);
    part(
      x,
      -4.39 + 0.08 * Math.cos(j + d * 0.063 + k),
      s + k - 4,
      1 + (k % 4),
      0.04,
      0.122,
      k % 3 === 0 ? 0xffe7ae : 0x73ebec,
    );
  }
  if (j % 5 === 1 && j % 48 !== 6 && j % 48 !== 41) {
    const y = -4.05 + 0.13 * Math.sin(d * 0.07);
    part(-14, y, s, 5.96, 1.2, 2.2, 0xa54227, 1);
    part(-14, y + 0.3, s, 5.68, 0.7, 2.17, 0xffce4e, 1);
    part(-14, y + 2.48, s, 0.102, 5, 0.126, 0x51302a);
    for (let i = 0; i < 9; i++)
      part(
        -14.17 - (8 - i) * 0.13,
        y + 0.76 + i * 0.464,
        s,
        0.35 + (8 - i) * 0.26,
        0.483,
        0.102,
        i === 5 ? 0xf54426 : 0xfff1cc,
      );
  }
  if (j % 3 === 0) {
    const x = 12.3 + Math.sin(j) * 0.4;
    part(x, 1.12, s, 6, 4.8, 6, j % 2 ? 0xffd580 : 0xfff2c1);
    for (let i = -1; i <= 1; i += 2) {
      part(x + i * 1.66, 4, s, 3.91, 0.256, 6.7, 0xb83a24, 0, -i * 0.366);
      for (let n = 0; n < 2; n++) {
        part(x + i * 1.47, 0.61 + 1.81 * n, s - 3, 0.91, 1.23, 0.23, 0x185863);
        part(
          x + i * 1.47,
          0.61 + 1.81 * n,
          s - 3.15,
          0.067,
          1.2,
          0.05,
          0xffd493,
        );
        part(
          x + i * 1.47,
          1.26 + 1.81 * n,
          s - 3.17,
          1.31,
          0.122,
          0.43,
          0x923b29,
        );
      }
    }
    if (s < 44) {
      const wall = x - 3;
      // Shuttered windows, tiled eaves and a shaded street verandah.
      for (let k = -1; k <= 1; k++) {
        const along = s + k * 1.84;
        part(wall - 0.04, 2.57, along, 0.13, 1.37, 1.23, 0xf9e8bb);
        part(wall - 0.12, 2.57, along, 0.08, 1.13, 1.03, 0x173e50);
        part(wall - 0.18, 2.57, along, 0.07, 1.15, 0.055, 0xf9ddaa);
        part(wall - 0.2, 1.94, along, 0.34, 0.13, 1.34, 0xf9ddaa);
        part(wall - 0.08, 0.92, along, 0.16, 1.74, 1.21, 0x4d3023);
        for (const side of [-1, 1]) {
          part(
            wall - 0.16,
            2.55,
            along + side * 0.68,
            0.12,
            1.18,
            0.27,
            0x106161,
          );
          part(
            wall - 0.2,
            0.91,
            along + side * 0.52,
            0.12,
            1.74,
            0.067,
            0xc9945c,
          );
        }
      }
      part(wall - 0.48, 1.89, s, 1.23, 0.13, 6.24, 0xb7432a, 0, 0.16);
      part(wall - 0.99, 1.74, s, 0.14, 0.16, 6.23, 0xffd593);
      for (let k = -2; k <= 2; k++) {
        const along = s + k * 1.42;
        part(wall - 0.97, 0.92, along, 0.135, 1.66, 0.135, 0xefe2c6, 2);
        part(wall - 0.97, 1.61, along, 0.24, 0.16, 0.24, 0xffffff);
      }
      for (let k = -9; k <= 9; k++)
        part(
          wall - 0.48,
          1.968,
          s + k * 0.33,
          1.25,
          0.061,
          0.08,
          0xdf7142,
          0,
          0.16,
        );
    }
    part(x, 0.72, s - 3.12, 1.1, 2.26, 0.36, 0x6a3921);
  }
}

export function village(j: number, s: number, d: number) {
  const i = j % 48;
  railBox(7.17, -2.52, s, 7.26, 4.99, 8.27, 0xc99969);
  railBox(5.38, -0.06, s, 3.51, 0.08, 8.24, 0x575963, s, 8.24, 2);
  for (let k = -1; k <= 1; k += 2)
    railBox(5.38 + 1.63 * k, 0, s, 0.087, 0.064, 8.12, 0xffdd9b);
  railBox(8.95, 0.03, s, 3.53, 0.11, 8, 0xd8be9e);
  for (let p = -3.5; p < 4; p++) {
    railBox(
      7.24,
      0.077,
      s + p,
      0.23,
      0.16,
      0.98,
      (p + 3.5) % 2 === 0 ? 0xf5e6cc : 0x39424c,
      s,
      8,
    );
    if (s < 36) railBox(8.97, 0.09, s + p, 3.21, 0.025, 0.976, 0xc39778, s, 8);
  }
  if (i % 6 === 4 || i % 6 === 1)
    tuk(
      5.368 + curve(s),
      s,
      -Math.atan((curve(s + 1) - curve(s - 1)) / 2),
      [0xffc414, 0x20a263, 0xe72c28][Math.floor(i / 3) % 3],
    );
  if (i % 6 === 2) stall(8.66, s, 0, d);
  if (i === 6 || i === 22 || i === 41) {
    part(-15.1, -3.71, s, 9, 4, 8, 0x816754, 1);
    for (let n = 0; n < 8; n++)
      part(
        -15.1,
        -1.49 + n * 1.42,
        s,
        3.57 - 0.182 * n,
        1.445,
        3.57 - 0.182 * n,
        n === 3 || n === 6 ? 0xc93630 : 0xfff4dc,
        2,
      );
    part(-15.1, 9.72, s, 3.44, 0.3, 3.44, 0x242931, 2);
    part(-15.1, 10.53, s, 1.76, 1.52, 1.76, 0xffcd4b, 2);
    part(-15.1, 11.327, s, 2.55, 0.486, 2.55, 0xbe2632, 2);
    part(-15.1, 11.806, s, 1.816, 0.918, 1.816, 0xa52426, 1);
    for (let i = -1; i <= 1; i += 2)
      part(-15.1 + i * 0.683, 10.56, s - 0.64, 0.135, 1.539, 0.144, 0x2e3238);
  }
}

// Fronds arch out from a curved trunk. Leave the train silhouette clear.
export function palm(
  x: number,
  s: number,
  h: number,
  d: number,
  detail: boolean,
) {
  const tilt = x < 0 ? -0.92 : 0.84;
  for (let i = 0; i < 5; i++) {
    const f = (i + 0.5) / 5;
    part(
      x + tilt * f * f,
      -4 + (h + 4) * f,
      s,
      0.51 - 0.15 * f,
      (h + 4) * 0.216,
      0.51 - 0.15 * f,
      i % 2 ? 0x7c482d : 0x965834,
      2,
      (-2 * tilt * f) / (h + 4),
    );
  }
  x += tilt;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.34;
    const sway = 0.098 * Math.sin(d * 0.06 + s * 0.02 + i);
    const count = detail ? 3 : 1;
    for (let k = 0; k < count; k++) {
      const u = (k + 0.5) / count;
      const span = 3.08 * u;
      part(
        x + Math.sin(a) * span,
        h + 0.65 * Math.sin(u * 3.74) + sway,
        s + Math.cos(a) * span,
        0.89 - u * 0.35,
        0.238,
        4.43 / count,
        i % 2 ? (k === 0 ? 0x399735 : 0x67ae2a) : 0x007349,
        1,
        0,
        0.64 * Math.cos(u * 3.74) * Math.cos(a),
        -a,
      );
    }
  }
  for (let n = -1; n <= 1; n++)
    part(
      x + n * 0.29,
      h - 0.17 + 0.1 * n,
      s - 0.216,
      0.492,
      0.586,
      0.49,
      0xa8b52f,
      1,
    );
}
