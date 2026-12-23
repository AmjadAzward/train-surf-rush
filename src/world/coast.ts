import { street } from "./street";
import { beacon, glow } from "../render/light";
import { part, railBox, curve } from "../render/view";
export function coast(
  j: number,
  s: number,
  time: number,
  dark: number,
  area = 0,
) {
  for (let k = 0; k < 8; k++) {
    const x = -6 - ((j * 17 + k * 13) ** 2 % 43);
    part(
      x,
      -4.39 + 0.08 * Math.cos(j + time * 1.4 + k),
      s + k - 4,
      1 + (k % 4),
      0.04,
      0.122,
      k % 3 === 0 ? 0xffe7ae : 0x73ebec,
    );
  }
  if (s < 40 && s > 0) {
    const tide = time * 1.6 + j * 0.8;
    for (let n = 0; n < 3; n++) {
      const crest = Math.max(0, Math.sin(tide + n * 0.45));
      part(
        -10.6 - n * 0.3,
        -4.39 + crest * 0.28,
        s + n * 1.5 - 2,
        0.33 + crest * 0.5,
        0.06 + crest * 0.5,
        2.1,
        0xc5f7ed,
        1,
      );
    }
  }
  if (!area && j % 8 === 5 && s > 0 && s < 65) {
    const x = -18 + Math.sin(time * 0.23 + j) * 3;
    part(x, -3.98, s, 1.82, 0.93, 5.1, 0x90462d, 1);
    part(x, -3.55, s, 1.93, 0.24, 4.85, 0xffdb67, 1);
    part(x, -3, s + 0.45, 1.12, 1.05, 1.73, 0x147187);
    part(x, -2.73, s - 0.42, 0.84, 0.41, 0.04, 0x173651);
    part(x, -2.37, s + 0.45, 1.64, 0.13, 2.15, 0xf4faf2);
    part(x, -1.66, s + 0.9, 0.09, 1.52, 0.09, 0x56322b);
    part(
      x + 0.36,
      -1.18,
      s + 0.9,
      0.71,
      0.38,
      0.08,
      0xf55127,
      0,
      Math.sin(time * 4) * 0.12,
    );
  }
  if (j % 6 === 2 && s > 3) {
    for (let n = 0; n < 3; n++)
      for (const side of [-1, 1]) {
        const a = Math.sin(time * 5 + n) * 0.54;
        part(
          -10 + Math.sin(time * 0.5 + j) * 4 + n * 1.48 + side * 0.31,
          5 + Math.cos(n + time * 0.47) + 0.3 * a,
          s + 3 * n,
          0.73,
          0.08,
          0.24,
          0xf1ecde,
          1,
          side * a,
        );
      }
  }
  if (!area && j % 5 === 1 && j % 8 !== 3 && ![6, 22, 41].includes(j % 48)) {
    const phase = time * 0.19 + j * 1.7;
    const x = -20 + Math.sin(phase) * 6;
    const y = -4.04 + 0.14 * Math.sin(time * 2.1 + j);
    const roll = 0.055 * Math.sin(time * 1.8 + j);
    part(x, y, s, 5.96, 1.2, 2.2, 0xa54227, 1, roll);
    part(x, y + 0.3, s, 5.68, 0.7, 2.17, 0xffce4e, 1, roll);
    part(x - 2.48 * roll, y + 2.48, s, 0.102, 5, 0.126, 0x51302a, 0, roll);
    for (let i = 0; i < 9; i++) {
      const height = 0.76 + i * 0.464;
      const offset = -0.17 - (8 - i) * 0.13;
      part(
        x + offset - height * roll,
        y + height + offset * roll,
        s,
        0.35 + (8 - i) * 0.26,
        0.483,
        0.102,
        i === 5 ? 0xf54426 : 0xfff1cc,
        0,
        roll,
      );
    }
    const velocity = Math.cos(phase);
    for (const side of [-1, 1])
      part(
        x - velocity * 3,
        -4.43,
        s + side * 1.22,
        Math.max(0.01, 4.8 * Math.abs(velocity)),
        0.045,
        0.16,
        0xb9f5eb,
        0,
        0,
        0,
        side * 0.19 * velocity,
      );
    if (dark > 0.1) glow(x + curve(s) - 5 * roll, y + 5, s, 2 * dark, 0xffb654);
  }
  if (area && j % 3 === 0) {
    const x = 12;
    if (area === 6) {
      // Open-sided fish market, ice boxes and striped corrugated roof.
      for (const k of [-1, 1]) {
        for (const l of [-1, 1])
          part(x + 1.94 * k, 1.62, s + 2.86 * l, 0.14, 3.24, 0.14, 0x78533a);
        part(x + 1.33 * k, 3.44, s, 2.94, 0.21, 7.35, 0x2b8c96, 0, -k * 0.26);
        part(
          x - 0.46,
          0.56,
          s + k * 1.39,
          2.77,
          0.98,
          2.55,
          k === 1 ? 0x325993 : 0xd65b28,
        );
        part(x - 0.46, 1.09, s + k * 1.39, 2.86, 0.11, 2.66, 0xe6f5f1);
        for (let n = -2; n <= 2; n++)
          part(
            x - 0.63,
            1.24,
            s + k * 1.39 + n * 0.43,
            1.54,
            0.19,
            0.33,
            n % 2 ? 0x83aabc : 0x55798f,
            1,
          );
      }
    } else {
      // Harbourfront blocks with deep balconies.
      const floors = 2 + (j % 4);
      part(
        x,
        floors * 1.3,
        s,
        5,
        2.6 * floors,
        6.6,
        j % 2 ? 0xf4d390 : 0xfff4de,
        0,
        0,
        0,
        0,
        4,
      );
      for (let n = 0; n < floors; n++) {
        const y = n * 2.6;
        part(
          x - 2.51,
          y + 1.25,
          s,
          0.07,
          1.77,
          5.7,
          dark > 0.2 ? 0xffc375 : 0x214860,
        );
        for (const k of [-1, 0, 1])
          part(x - 2.6, y + 1.25, s + k * 1.86, 0.24, 2.5, 0.2, 0xe7e4c6);
        part(x - 0.56, y + 2.5, s, 6.29, 0.25, 7.17, 0x4ba4aa);
        if (n) part(x - 3.58, y + 0.42, s, 0.11, 0.81, 6.7, 0x74b6c6);
      }
    }
    return;
  }
  if (j % 3 === 0) {
    const x = 12.3 + Math.sin(j) * 0.4;
    part(x, 1.12, s, 6, 4.8, 6, j % 2 ? 0xffd580 : 0xfff2c1, 0, 0, 0, 0, 4);
    // Close the gable under both pitches, with a shaded ridge and fascia.
    part(x, 3.8, s, 3.02, 0.63, 6, 0xe5bf83, 0, 0, 0, 0, 4);
    part(x, 4.22, s, 1.39, 0.38, 6, 0xe5bf83, 0, 0, 0, 0, 4);
    part(x, 4.69, s, 0.28, 0.27, 6.83, 0x99391c);
    for (let i = -1; i <= 1; i += 2) {
      part(x + i * 3.38, 3.27, s, 0.15, 0.23, 6.68, 0x653526);
      part(
        x + i * 1.66,
        4,
        s,
        3.91,
        0.256,
        6.7,
        0xb83a24,
        0,
        -i * 0.366,
        0,
        0,
        5,
      );
      for (let n = 0; n < 2; n++) {
        if (s < 36) {
          const px = x + i * 1.47,
            py = 0.61 + 1.81 * n;
          part(px, py, s - 3.05, 1.11, 1.39, 0.094, 0xf5dfaf);
          part(px, py + 0.236, s - 3.15, 0.97, 0.055, 0.045, 0xf5dfaf);
          part(px, py - 0.63, s - 3.14, 1.18, 0.094, 0.35, 0xb6855e);
        }
        part(
          x + i * 1.47,
          0.61 + 1.81 * n,
          s - 3,
          0.91,
          1.23,
          0.23,
          dark > 0.24 ? 0xffdb87 : 0x185863,
        );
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
        part(
          wall - 0.12,
          2.57,
          along,
          0.08,
          1.13,
          1.03,
          dark > 0.24 ? 0xffdb87 : 0x173e50,
        );
        part(wall - 0.18, 2.57, along, 0.07, 1.15, 0.055, 0xf9ddaa);
        part(wall - 0.2, 1.94, along, 0.34, 0.13, 1.34, 0xf9ddaa);
        if (s < 32) {
          part(wall - 0.18, 2.78, along, 0.07, 0.055, 1.07, 0xf9ddaa);
          part(wall - 0.18, 1.51, along, 0.06, 0.314, 0.91, 0x142e36);
          part(wall - 0.2, 1.3, along, 0.09, 0.055, 0.99, 0xc9945c);
          for (const side of [-1, 1]) {
            part(
              wall - 0.17,
              0.725,
              along + side * 0.236,
              0.056,
              0.95,
              0.402,
              0x694332,
            );
            part(
              wall - 0.208,
              0.84,
              along + side * 0.078,
              0.053,
              0.124,
              0.032,
              0xe3b061,
            );
          }
        }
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

export function village(
  j: number,
  s: number,
  d: number,
  time: number,
  dark: number,
  area = 0,
  detour = false,
) {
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
  street(i, s, d);
  if (!detour && !area && (i === 6 || i === 22 || i === 41)) {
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
    const angle = time * 1.13 + i;
    const dx = Math.cos(angle),
      forward = Math.sin(angle);
    part(
      -15.1 + 0.92 * dx,
      10.53,
      s - 0.92 * forward,
      0.48,
      0.88,
      0.48,
      0xfff6c4,
      1,
    );
    if (s > 0 && s < 85) {
      const center = -15.1 + curve(s);
      glow(center + dx, 10.53, s - forward, 2.6 + dark * 3, 0xffdf90);
      beacon(center, 10.53, s, angle, dark);
    }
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
  time: number,
  detail: boolean,
) {
  const phase = time * 1.7 + h * 3.7;
  const tilt =
    (x < 0 ? -0.92 : 0.84) +
    0.24 * Math.sin(phase) +
    0.06 * Math.sin(phase * 2.6);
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
    const sway = 0.32 * Math.sin(phase * 1.47 + i);
    const count = detail ? 3 : 1;
    for (let k = 0; k < count; k++) {
      const u = (k + 0.5) / count;
      const span = 3.08 * u;
      part(
        x + Math.sin(a) * span,
        h + 0.65 * Math.sin(u * 3.74) + sway * u,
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
