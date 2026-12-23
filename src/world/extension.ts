import { part } from "../render/view";
import { local } from "./island";

// One roadside block every eight metres. Reserve the near bank at platforms,
// elephant crossings and processions. The two ports face out over the water.
export function extension(
  area: number,
  i: number,
  s: number,
  time: number,
  dark: number,
  level: number,
) {
  const lamp = dark > 0.18 ? 0xffda80 : 0x488395;
  if (area === 6) {
    if (i % 5 !== 2) return;
    const x = -16 - 3 * Math.sin(i),
      y = -3.94 + 0.17 * Math.sin(time * 1.7 + i);
    part(x, y, s, 2.1, 1.14, 6.2, 0x7d432b, 1);
    part(x, y + 3, s, 0.13, 6, 0.13, 0x663b28, 2);
    for (let n = 0; n < 9; n++) {
      const w = (9 - n) * 0.43;
      part(
        x + w / 2,
        y + 0.85 + n * 0.55,
        s,
        0.01 + w,
        0.56,
        0.089,
        n % 4 ? 0xffebbc : 0xcd4f28,
        0,
        0,
        0,
        0.26,
      );
    }
    part(x - 1.86, y - 0.18, s, 0.4, 0.44, 4.6, 0xb27644, 1);
    for (const k of [-1, 1])
      part(x - 0.9, y + 0.15, s + k, 2.3, 0.1, 0.13, 0x724424);
    return;
  }
  if (area === 12) {
    if (i % 6 === 3) {
      part(-22, -4, s, 16, 4, 11, 0x997b55, 1);
      part(-22, 1, s, 12, 7, 9, 0x384b56, 1);
      part(-22, 4, s, 12, 3, 9, 0x447b44, 1);
      if (i === 15 || i === 39) {
        for (let n = 0; n < 6; n++)
          part(
            -22,
            5 + n,
            s,
            4 - 0.3 * n,
            1.06,
            4 - 0.3 * n,
            n % 2 ? 0xe85332 : 0xffebc7,
            2,
          );
        part(-22, 10.84, s, 2.12, 0.83, 2.12, lamp, 2);
        part(-22, 11.45, s, 2.84, 0.42, 2.84, 0x253c52, 2);
      }
    }
    return;
  }
  if (area === 9 || area === 15) {
    const amber = area === 9;
    for (const side of [-1, 1]) {
      const x = side * 3.56;
      for (let n = 0; n < 3; n++)
        part(
          x,
          1.06,
          s - 2 + n * 0.61,
          0.079,
          0.35,
          0.54,
          amber ? 0xffb945 : 0x88e7ef,
          0,
          side * 0.4,
        );
      if (i % 3 === 1)
        part(x, 3.02, s, 0.18, 3.58, 0.32, amber ? 0xa36533 : 0x488baf);
    }
    return;
  }
  if (i >= 32 && i < 39) return;
  const earth =
    area === 11 || area === 17 ? 0xccaf75 : area === 13 ? 0x977745 : 0x678646;
  part(16, -3.04, s, 25, 6, 8.15, earth);
  const x = 11 + Math.sin(i * 3.7);
  switch (area) {
    case 7:
      if (i === 5 || i === 24 || i === 43) {
        part(13, 0.44, s, 14, 1, 14, 0xd3ad82, 2);
        part(13, 1.25, s, 12, 0.7, 12, 0xf2e4c9, 2);
        part(13, 1.52, s, 10, 9, 10, 0xfff8df, 1);
        part(13, 6, s, 2.6, 1.32, 2.6, 0xe9d9b5);
        for (let n = 0; n < 7; n++)
          part(
            13,
            6.9 + n * 0.48,
            s,
            2.17 - n * 0.31,
            0.5,
            2.17 - n * 0.31,
            0xeaa732,
            2,
          );
      } else if (i % 3 === 0) part(6, 0.46, s, 0.68, 1, 0.68, 0xb7875e, 2);
      break;
    case 8:
      part(17, 1.1, s, 19, 9 + Math.sin(i) * 4, 13, 0x876654, 1);
      part(9, 1.17, s, 3, 4.6, 7.46, 0x413336, 1);
      for (let k = -1; k <= 1; k++)
        part(6.9, 1.16, s + k * 2.78, 0.46, 2.44, 0.46, 0xf4deb3);
      part(7.4, 2.51, s, 2.77, 0.34, 8.06, 0xaf4b31);
      break;
    case 10:
      for (let n = 0; n < 4; n++) {
        part(8 + 4 * n, n - 1.36, s, 4.12, 2.64, 8.1, 0x78512d);
        part(
          8 + 4 * n,
          n + 0.32,
          s,
          4.6,
          1.29,
          10,
          n % 2 ? 0x5d902f : 0x377438,
          1,
        );
      }
      if (i % 4 === 1) local(7, 0.92 + s, 0.76, i, "picker", time * 13);
      if (i % 8 === 3) {
        part(17, 5, s, 7, 3.5, 7, 0xf5edcd);
        part(17, 6.9, s, 7.46, 0.45, 7.6, 0x924e30);
        part(19, 8, s + 2, 0.93, 6, 0.93, 0x914e37, 2);
        for (let n = -2; n <= 2; n++) part(13.45, 5, s + n, 0.15, 1, 0.7, lamp);
      }
      break;
    case 11:
      part(21, 0.012, s, 18, 0.08, 8.1, 0x449eaf);
      if (i % 4 === 1) {
        part(x, 4, s, 0.43, 8, 0.43, 0xdde4df, 2);
        part(x, 8, s, 0.92, 0.95, 0.95, 0xdce6ea, 1);
        for (let n = 0; n < 3; n++) {
          const a = time * 0.92 + (n * Math.PI * 2) / 3;
          part(
            x - 0.51,
            8 + 2 * Math.cos(a),
            s - 2 * Math.sin(a),
            0.16,
            4.1,
            0.29,
            0xfff6de,
            0,
            0,
            a,
          );
        }
      }
      break;
    case 13:
      for (let n = 0; n < 4; n++)
        part(
          x,
          0.29 + n * 0.57,
          s,
          10 - n * 1.3,
          0.59,
          7.4 - n * 0.95,
          0xa35836,
        );
      for (const k of [-1, 1])
        part(
          x,
          3.52,
          s + k * 1.7,
          0.72,
          i % 3 === 0 ? 2.54 : 2.54 + 0.69 * Math.abs(Math.cos(i + k)),
          0.72,
          0x8b7562,
        );
      if (i % 3 === 0) part(x, 5, s, 1, 0.51, 4.46, 0x755642);
      break;
    case 14:
      part(x, 1.6, s, 6, 3.4, 7, 0xf3c27b, 0, 0, 0, 0, 4);
      part(x, 3.4, s, 6.44, 0.33, 7.5, 0x953a26, 0, 0, 0, 0, 5);
      for (let k = -2; k <= 2; k++) {
        part(
          x - 3.8,
          2.28,
          s + k * 1.31,
          2.46,
          0.14,
          1.31,
          k % 2 ? 0xeec04c : 0x28695d,
          0,
          0.2,
        );
        part(x - 3.6, 0.44, s + k * 1.17, 1.12, 0.96, 1.1, 0xa47549, 2);
        part(
          x - 3.6,
          0.96,
          s + k * 1.17,
          1.03,
          0.39,
          1.03,
          [0xb63519, 0xebab24, 0x72452d][(k + 2) % 3],
          1,
        );
      }
      if (i % 2 === 0) local(x - 4.6, s, 0.01, i, "vendor", time * 11);
      break;
    case 16:
      for (let n = 0; n < (level > 1 ? 3 : 2); n++) {
        const px = x + n * 4,
          h = 6 + 2 * Math.sin(i * 17 + n);
        part(px, h * 0.5, s, 0.42, h, 0.42, 0x683e27, 2);
        for (let k = 0; k < 5; k++)
          part(
            px,
            h * 0.48 + k * h * 0.15,
            s,
            4.8 - k,
            0.28 * h,
            4.8 - k,
            k % 2 ? 0x245542 : 0x174835,
            2,
          );
      }
      break;
    case 17:
      part(19, 0, s, 17, 0.12, 8.07, 0x28778e);
      if (i % 5 === 2) {
        for (const k of [-1, 1])
          part(9, 5, s + k * 2, 0.66, 10, 0.66, 0xd6592e);
        part(14, 10, s, 15, 0.73, 5, 0xec692f);
        for (const k of [-1, 1])
          part(18, 8, s + k * 1.52, 0.064, 4, 0.064, 0x303345);
        part(18, 5, s, 4.31, 2, 3.74, 0x0b5d77);
      } else
        for (let n = 0; n < 1 + (i % 3); n++) {
          part(
            8,
            1 + n * 2.04,
            s,
            3.31,
            2,
            6.7,
            [0xb1482d, 0x147785, 0xdfa443][(i + n) % 3],
          );
          if (s < 32)
            for (let r = -3; r <= 3; r++)
              part(
                6.34,
                1 + n * 2.04,
                s + r * 0.83,
                0.09,
                1.88,
                0.12,
                0x623a31,
              );
        }
  }
}
