import { coast } from "./coast";
import { Color } from "three";
import { sky, fog, part } from "../render/view";
import { zone } from "../game/track";
export const regions = [
  "Sunrise Coast",
  "Jungle Cutting",
  "Hill Country",
  "Echo Tunnels",
  "Midnight Line",
  "Lantern Festival",
];
const skies = [0x49c3fa, 0x98cec6, 0x89c9eb, 0x26344c, 0x141940, 0x49234f].map(
  (c) => new Color(c),
);
const haze = [0xffd499, 0xbadec6, 0xe2f7fc, 0x32244a, 0x352d67, 0xff9565].map(
  (c) => new Color(c),
);
function person(x: number, s: number, y: number) {
  part(x, y + 0.6, s, 0.46, 1, 0.5, 0xff6350);
  part(x, y + 1.3, s, 0.42, 0.48, 0.45, 0x703524, 1);
  part(x, y + 1.5, s, 0.8, 0.12, 0.8, 0xffc738, 2);
}
export function world(d: number, level: number) {
  const z = zone(d),
    next = (z + 1) % 6,
    m = Math.max(0, ((d % 384) - 330) / 54),
    night = z >= 3;
  sky.copy(skies[z]).lerp(skies[next], m);
  fog.color.copy(haze[z]).lerp(haze[next], m);
  fog.far = z === 3 ? 45 : 65 + level * 11;
  fog.near = z === 3 ? 6 : 24;
  if (level === 0) part(-14, 18, 79, 16, 16, 4, night ? 0xfffbd7 : 0xffd256, 1);
  for (let j = 0; j < 12; j++) {
    const x = j * 10 - 52;
    part(
      x,
      1,
      69,
      28,
      12 + 12 * Math.sin(j * 23.7) ** 2,
      23,
      night ? 0x212347 : 0x349192,
      1,
    );
    if (level > 0 && j % 3 !== 0)
      for (let k = -1; k <= 1; k++) {
        part(
          x + k * 3.4,
          15 + 6 * Math.cos(j * 42) - Math.abs(k) * 1.3,
          61,
          9,
          4.3 - Math.abs(k) * 1.8,
          5,
          night ? 0x554672 : 0xfff6e9,
          1,
        );
      }
    if (z === 0 && j % 2 === 0) {
      part(x, -0.5, 47, 13, 5, 12, 0x287475, 1);
      part(x, -1.82, 47, 16, 3.2, 14, 0xfbc680, 1);
    }
  }
  part(
    0,
    -5,
    40,
    240,
    1,
    145,
    z === 0 ? 0x0494b3 : night ? 0x192237 : 0x478e58,
  );
  const first = Math.floor(d / 8) - 1;
  for (let j = first; j < first + 9 + level; j++) {
    const s = j * 8 - d,
      b = zone(j * 8),
      station = j % 48 >= 32 && j % 48 < 39;
    part(0, -3.52, s, 6, 0.4, 8.2, 0x413752);
    if (b === 3) {
      part(0, 7, s, 16, 2, 8.3, 0x192032);
      for (let k = -1; k <= 1; k += 2) {
        part(k * 6, 1, s, 2, 12, 8.3, 0x1f2532);
        part(k * 4.9, 3, s, 0.4, 1.8, 0.6, 0xffb228);
      }
      continue;
    }
    if (b === 0) {
      coast(j, s, d);
      part(-11, -4.44, s, 4, 0.08, 0.22, 0x94f7ed);
      if (j % 4 === 0) {
        part(-8, -3, s, 0.16, 4, 0.16, 0x603627);
        person(-8, s, -1.2);
        part(-9, -1, s, 0.05, 3, 0.05, 0x463134, 0, 1);
      }
    }
    if (b === 2) {
      for (let t = 0; t < 9; t++) {
        const angle = (Math.PI * t) / 8;
        part(
          0,
          -7 + 3.7 * Math.sin(angle),
          s + 4 + 4 * Math.cos(angle),
          5.8,
          1,
          1.8,
          0xb66441,
          0,
          0,
          Math.PI / 2 - angle,
        );
      }
      part(0, -8, s, 4, 10, 2, 0xc48757);
      for (let k = 0; k < 4; k++)
        part(17, -4 + k * 1.8, s, 24 - 4 * k, 2, 8.2, 0x62ac35);
    }
    for (let k = -1; k <= 1; k += 2) {
      if (b === 0 && k < 0) continue;
      const x = k * (8 + Math.sin(j * 74) * 2);
      part(k * 17, -4, s, 24, 7, 13, night ? 0x14263c : 0x498d41, 1);
      part(
        k * 26,
        0,
        s,
        25,
        14 + Math.sin(j) * 5,
        22,
        night ? 0x212842 : 0x277651,
        1,
      );
      if (station && k === 1) {
        part(6, -2, s, 6, 3, 8, 0xc09b78);
        part(7, 1, s, 0.24, 6, 0.24, 0x164264);
        part(6, 4, s, 6, 0.4, 8, 0xc6432d, 0, 0.13);
        person(4, s, -0.5);
        part(5, 2.5, s, 3, 0.7, 0.1, 0x20446c);
        continue;
      }
      if (j % 3 === 0) {
        part(k * 4, -0.4, s, 0.16, 10, 0.16, 0x323746);
        part(k * 4, 4, s, 0.1, 0.1, 24, 0x232e45);
        part(k * 4, 3, s, 0.48, 1, 0.48, 0x16243b);
        part(k * 4, 3, s - 0.25, 0.29, 0.32, 0.12, 0x27fbb2, 1);
      }
      if (b === 2) {
        for (let row = 0; row < 5; row++) {
          const x = k * (7 + row * 2.15),
            y = -0.5 + row * 1.25 + Math.sin(j * 0.5);
          part(x, y - 1.55, s, 2.65, 3, 8.35, row % 2 ? 0x598f29 : 0x80ab38);
          part(x, y, s, 2.08, 1.5, 10, row % 2 ? 0x79c328 : 0x399932, 1);
          if (row === 1 && j % 3 === 0) person(x, s, y + 0.54);
        }
        continue;
      }
      const h = 5 + Math.sin(j * 13) * 2;
      part(x, -2 + h * 0.5, s, 0.5, h + 4, 0.5, 0x74402e, 2);
      if (b === 0) {
        for (let l = 0; l < 7; l++)
          part(
            x + 1.4 * Math.cos(l * 0.9),
            h,
            s + 1.4 * Math.sin(l * 0.9),
            4.5,
            0.51,
            1.16,
            l % 2 ? 0x169149 : 0x056449,
            1,
            -0.28,
            0,
            l * 0.9,
          );
      } else {
        part(x, h, s, 6, 6, 6, night ? 0x162e41 : 0x126343, 1);
        part(x - 1, h + 1, s, 4, 5, 4, night ? 0x26334b : 0x56ad32, 1);

        if (b === 5) {
          for (let l = 1; l <= 4; l++)
            part(
              k * l,
              5 + 0.12 * l * l,
              s,
              0.71,
              1,
              0.71,
              l % 2 ? 0xff4578 : 0xffbd11,
              1,
            );
          for (let l = 0; l < 12; l++)
            part(
              x + Math.sin(l) * (d % 6),
              10 + Math.cos(l) * (d % 6),
              s,
              0.18,
              0.18,
              0.18,
              0xffbf22,
            );
        }
      }
    }
  }
  if (d % 384 < 140) {
    for (let j = 0; j < 6; j++) {
      const s = 2 * (d % 384) - 35 - j * 14;
      if (s < -10 || s > 80) continue;
      part(-6, -1, s, 4, 5, 13.8, 0xb92124);
      part(-6, 0.41, s, 4.04, 1.96, 13.75, 0xffda95);
      part(-6, -0.91, s, 4.06, 0.172, 13.77, 0xffb723);
      part(-6, 1.64, s, 2.11, 0.42, 7.5, 0x879297);
      for (let k = -1; k <= 1; k += 2) {
        part(-6 + k, 0, s + 6.95, 1.64, 1.73, 0.19, 0x124353);
        part(-6 + k * 1.43, -1.21, s + 7, 0.41, 0.42, 0.29, 0xffdd44, 1);
      }

      part(-6, 1.5, s, 4, 0.3, 14, 0xffdbad);
      for (let l = -5; l <= 5; l += 2)
        part(-3.98, 0.34, s + l, 0.08, 1.32, 1.5, 0x182539);
    }
  }
  if (level >= 2 && z >= 4)
    for (let j = 0; j < 120; j++) {
      const s = j % 40,
        x = 14 * Math.sin(j * 83),
        y = (((j * 54.24 - d * 0.7) % 14) + 14) % 14;
      if (z === 4 && j % 4 === 0)
        part(
          x,
          1 + 2 * Math.sin(j + d * 0.07),
          s,
          0.09,
          0.09,
          0.09,
          0xffd345,
          1,
        );
      part(
        x,
        z === 4 ? y + 5 : 10 + 6 * Math.cos(j),
        s,
        0.04,
        z === 4 ? 0.52 : 0.08,
        0.05,
        0xffefaf,
      );
    }
}
