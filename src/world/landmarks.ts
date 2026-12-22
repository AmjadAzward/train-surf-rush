import { part, curve } from "../render/view";
import { glow } from "../render/light";
import { local } from "./island";

// Trackside vignettes on the fictional route. Keep the running lanes clear.
export function landmark(
  j: number,
  s: number,
  b: number,
  t: number,
  seed: number,
  dark: number,
) {
  const i = j % 48;
  if (s < -7 || s > 82) return;
  if (b === 0 && i === 26) {
    for (const k of [-1, 1]) {
      const wave = t * 1.4 + k;
      const x = -13 + k * 1.3 + Math.sin(wave),
        z = s + k * 3 + Math.sin(t * 0.8) * 2,
        y = -3.91 + 0.26 * Math.sin(wave);
      part(x, y - 0.22, z, 2.8, 0.63, 4.1, 0x59d4d7, 1);
      part(x + 0.28, y, z, 1.6, 0.22, 3.2, 0xd9fbfd, 1);
      part(x, y + 0.12, z, 0.68, 0.135, 2.52, 0xff9a20, 1, 0, 0.12);
      part(x, y + 0.91, z, 0.54, 0.74, 0.4, 0x144b72, 1);
      part(x, y + 1.45, z, 0.37, 0.44, 0.38, 0xb96941, 1);
      for (const a of [-1, 1]) {
        part(
          x + a * 0.13,
          y + 0.43,
          z + a * 0.27,
          0.18,
          0.67,
          0.22,
          0x253459,
          1,
          0,
          a * 0.53,
        );
        part(x + a * 0.41, y + 1.07, z, 0.62, 0.14, 0.15, 0xaa5b35, 1, 0.2);
      }
    }
  }
  if (b === 1 && i === 29) {
    for (let k = 0; k < 8; k++) {
      const x = 14 + Math.sin(k * 2) * 0.85;
      part(
        x,
        1 + k * 1.75,
        s,
        17 - k,
        3.6,
        19 - k,
        k % 2 ? 0x985437 : 0xae6742,
        2,
      );
    }
    part(14, 15, s, 10.4, 0.81, 12, 0x738d39, 2);
    for (let k = 0; k < 4; k++)
      part(11 + k, 15.7 + k * 0.21, s, 1.25, 0.56, 5 - k, 0xd69d65);
  }
  if (b === 4 && i === 18) {
    part(10, 1.3, s, 6.6, 3.8, 5, 0xffefc2);
    for (const k of [-1, 1]) {
      part(10 + k * 1.8, 4, s, 4.41, 0.24, 5.8, 0x913b31, 0, -k * 0.45);
      part(
        10 + k * 1.93,
        1.65,
        s - 2.55,
        1.31,
        1.76,
        0.18,
        dark > 0.2 ? 0xffc35b : 0x206173,
      );
      part(10 + k * 1.93, 1.65, s - 2.68, 0.08, 1.78, 0.12, 0xffefc2);
    }
    part(10, 1, s - 2.56, 1.22, 2.83, 0.18, 0x733427);
    part(11.67, 4.96, s + 1, 0.72, 2, 0.73, 0xad6449);
  }
  if (b === 5 && i === 29) {
    const colors = [0xcf664d, 0x219995, 0xd54772, 0x3482a4];
    for (let k = 0; k < 7; k++) {
      const span = 8 - k * 0.82;
      part(11, 1 + 1.45 * k, s, span, 1.55, span, colors[k % 4]);
      part(11, 1.68 + 1.45 * k, s, span + 0.7, 0.29, span + 0.7, 0xffb32e);
      for (const a of [-1, 0, 1])
        part(
          11 + a * span * 0.31,
          1.16 + k * 1.45,
          s - span * 0.5,
          0.47,
          0.75,
          0.31,
          0xffdd94,
          1,
        );
    }
    part(11, 1.48, s - 4.05, 2.31, 3.6, 0.23, 0x342446);
    for (const k of [-1, 0, 1])
      part(11 + k, 11.25, s, 0.49, 1.12, 0.49, 0xffbd3f, 1);
  }
  if (b === 0 && i === 42 && dark > 0.1) {
    for (let k = 0; k < 6; k++) {
      const x = -17 - k * 3;
      part(x, 2, s, 2.51, 12 + (k % 3), 3.1, 0x142b5a);
      const c = k % 2 ? 0xff4081 : 0x4ae8ff;
      part(x, 7.74, s - 1.6, 2.6, 0.21, 0.21, c);
      glow(x + curve(s), 7.74, s - 1.8, 3 * dark, c);
    }
  }
  if ((b === 1 || b === 5) && i === 5 && s < 45) {
    const cricket = (seed + Math.floor(j / 48)) % 2 === 0;
    part(9, -2.34, s, 10, 4.68, 7.92, cricket ? 0x5c963c : 0xb68357);
    if (cricket) {
      part(9, 0.02, s, 8, 0.05, 1.7, 0xdcbc81);
      for (let k = -1; k <= 1; k++)
        part(6, 0.43, s + k * 0.18, 0.066, 0.86, 0.066, 0xfff2cc);
      part(6.6, 0.74, s, 0.17, 1.29, 0.18, 0xffce80, 0, Math.sin(t * 3));
      part(
        8.4 + 2 * Math.cos(t * 3),
        0.33 + Math.abs(Math.sin(t * 3)),
        s,
        0.18,
        0.18,
        0.18,
        0xff3e34,
        1,
      );
    } else {
      for (const side of [-1, 1])
        part(8 + side * 3, 1.57, s, 0.18, 3.14, 0.18, 0xcc7c35);
      for (let k = -3; k <= 3; k++)
        part(
          8 + k,
          3.18 - 0.07 * (9 - k * k),
          s,
          0.85,
          0.48,
          0.44,
          k % 2 ? 0xfe5a59 : 0xffd45b,
          1,
        );
    }
    local(6.56, s - 0.62, 0, 2, "passenger", t * 14);
    local(cricket ? 11 : 9, s, 0, 3, "passenger", t * 12);
  }
}
