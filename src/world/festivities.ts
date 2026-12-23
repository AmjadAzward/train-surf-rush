import { herdBlock } from "../game/encounters";
import { part, curve } from "../render/view";
import { glow } from "../render/light";
import { local } from "./island";

export function rain(time: number, amount: number, level: number, x: number) {
  if (!amount || (level === 0 && amount < 0.95)) return;
  for (let i = 0; i < (level > 2 ? 88 : level ? 42 : 18) * amount; i++) {
    const y = 10 - ((time * 15 + i * 71.83) % 12);
    part(
      x + Math.sin(i * 47) * (level ? 8 : 4) + y * 0.14,
      y,
      -3 + ((i * 11.73) % 28),
      level ? 0.021 : 0.042,
      0.55,
      level ? 0.021 : 0.042,
      0xc1deea,
      0,
      -0.14,
    );
  }
}
function elephant(
  x: number,
  s: number,
  y: number,
  t: number,
  festival: boolean,
) {
  const grey = 0x64606a;
  const call = Math.max(0, 1 - Math.abs(s - 6) / 14);
  const flap = 0.5 + 0.5 * Math.sin(t * 4);
  const nod = 0.07 * Math.sin(3 * t) + call * 0.14;
  part(x, 0.012 + y, s, 3.25, 0.035, 1.8, 0x594735, 1);
  part(
    x + 1.76,
    y + 1.17,
    s + 0.31 * Math.sin(t * 2),
    0.085,
    1.21,
    0.09,
    grey,
    2,
    0,
    0.35 * Math.sin(t * 2),
  );
  part(x, y + 1.65, s, 3.52, 2.06, 1.94, grey, 1);
  for (const i of [-1, 1])
    for (const k of [-1, 1]) {
      const phase = t * 3 + (i === 1 ? Math.PI : 0) + k * 0.88;
      const swing = festival ? 0 : Math.sin(phase) * 0.21;
      const lift = festival ? 0 : 0.13 * Math.max(0, Math.cos(phase));
      part(
        x + i * 0.95 + 2 * swing,
        y + 0.12 + lift,
        s + k * 0.53,
        0.63,
        0.25,
        0.64,
        0x504f56,
        2,
      );
      part(
        x + i * 0.95 + swing,
        y + 0.86 + lift * 0.5,
        s + k * 0.53,
        0.57,
        1.54 - lift,
        0.58,
        grey,
        2,
        swing,
      );
    }
  y += nod;
  part(x - 1.54, y + 1.86, s, 1.6, 1.62, 1.6, grey, 1);
  for (const k of [-1, 1]) {
    part(
      x - 1.2,
      y + 1.83,
      s + k * (0.76 + flap * 0.12),
      1.17,
      1.57,
      0.25,
      0x706978,
      1,
      0,
      0,
      k * (0.16 + flap * 0.44),
    );
    part(x - 1.94, y + 1.98, s + k * 0.65, 0.12, 0.12, 0.12, 0x14121c, 1);
    part(
      x - 2.33,
      y + 1.31,
      s + k * 0.42,
      1.12,
      0.13,
      0.14,
      0xfff3ce,
      1,
      -0.22,
    );
  }
  // Integrate the bend so the trunk stays connected as the tip lifts.
  let tx = x - 2.16,
    ty = y + 1.76;
  for (let n = 0; n < 7; n++) {
    const angle = 0.16 + 0.16 * Math.sin(t * 2) + call * (0.47 + n * 0.34);
    if (n) {
      tx -= 0.232 * Math.sin(angle);
      ty -= 0.232 * Math.cos(angle);
    }
    part(tx, ty, s, 0.48 - n * 0.035, 0.48, 0.47 - n * 0.032, grey, 1);
  }
  if (festival) {
    part(x, y + 2.38, s, 2.54, 0.76, 2.09, 0xa52139, 1);
    for (let n = -3; n <= 3; n++)
      part(x + n * 0.31, y + 2.12, s - 1, 0.17, 0.24, 0.12, 0xffd65c, 0, 0.78);
  }
}
export function sceneEvents(
  j: number,
  s: number,
  b: number,
  time: number,
  seed: number,
  night: number,
  extended = false,
) {
  const i = j % 48;
  if (s < -10 || s > 90) return;
  if (b !== 0 && b !== 3 && i === 8 && night < 0.55) {
    // A pair of mynas lift from the trees as the train approaches.
    const fly = Math.max(0, Math.min(1, (36 - s) / 38));
    for (const k of [-1, 1]) {
      const x = -10 + fly * 9 + k * 0.61,
        h = 3.6 + fly * 3.5 + k * 0.27,
        z = s + k * 1.6 + fly * 4;
      const beat = Math.sin(time * 14 + k);
      part(x, h, z, 0.48, 0.19, 0.21, 0x392d28, 1);
      part(x + 0.21, h + 0.06, z, 0.19, 0.19, 0.18, 0x201d18, 1);
      part(x + 0.34, h + 0.05, z, 0.115, 0.05, 0.055, 0xffba34);
      for (const side of [-1, 1])
        part(
          x,
          h + 0.19 * beat,
          z + side * 0.26,
          0.25,
          0.055,
          0.54,
          0x302b2a,
          0,
          0,
          side * beat * 0.78,
        );
    }
  }
  if (extended && (b === 0 || b === 4)) return;
  if (b === 0 && i === 11) {
    // Ramparts, arched gateway and the fort clock tower.
    part(-21, -2.7, s, 19, 5, 16, 0xb29770);
    for (let n = -3; n <= 3; n++) {
      part(-21 + n * 2.57, 0.32, s - 7.8, 2.1, 1.1, 1.05, 0xc2a579);
      if (n) part(-21 + n * 2.57, -1.8, s - 8.1, 0.38, 1.25, 0.11, 0x44372e);
    }
    part(-21, 4, s, 3.2, 9, 3.2, 0xb89670);
    part(-21, 6.84, s - 1.66, 2.13, 0.14, 2.13, 0xffffed, 2, 0, 1.57);
    part(-21, 7.17, s - 1.78, 0.09, 0.82, 0.07, 0x201720);
    part(-20.77, 6.84, s - 1.78, 0.55, 0.1, 0.07, 0x201720);
    part(-21, 8.68, s, 3.86, 0.45, 3.86, 0x775540);
  }
  if (b === 0 && i === 44) {
    // Colombo skyline and Lotus Tower.
    for (let n = 0; n < 10; n++) {
      const h = 6 + Math.sin(n * 53) * 4;
      part(-45 + n * 3, h / 2 - 4, s, 2.76, h, 4, 0x496582);
      for (let f = 0; f < h - 1; f += 2)
        part(
          -45 + n * 3,
          f - 3,
          s - 2.07,
          2.27,
          0.41,
          0.09,
          night > 0.2 ? 0xffda89 : 0x9bcacf,
        );
    }
    part(-26, 5, s, 1.07, 20, 1.07, 0x539488, 2);
    part(-26, 15, s, 4.2, 3.4, 4.2, 0x9b387e, 1);
    for (let n = 0; n < 10; n++) {
      const a = (n * Math.PI) / 5;
      part(
        -26 + Math.cos(a) * 1.94,
        15.34,
        s + Math.sin(a) * 1.94,
        1.2,
        3.69,
        1.21,
        n % 2 ? 0xed5689 : 0xbd3672,
        1,
        -0.36 * Math.cos(a),
        -0.36 * Math.sin(a),
      );
    }
    part(-26, 17.2, s, 3.37, 0.54, 3.37, 0xffd989, 2);
    part(-26, 20, s, 0.24, 6, 0.24, 0xc6d5df, 2);
    glow(-26 + curve(s), 23, s, 1.9, 0xff4948);
  }
  // A two-tier cascade on the right bank of the Ella viaduct.
  if (b === 4 && i === 10) {
    for (let bank = 0; bank < 2; bank++) {
      const x = bank ? 11 : 14,
        base = bank ? -3.7 : 1.8,
        h = bank ? 5.6 : 7;
      part(x + 2.6, base + h / 2, s, 5, h, 8, 0x495e56, 1);
      part(x + 0.3, base + h, s, 2.6, 0.48, 6.2, 0x598d54, 1);
      for (let n = 0; n < 7; n++) {
        const z = s + (n - 3) * 0.62,
          cycle = (time * 1.3 + n * 0.31) % 1;
        part(
          x - 0.4,
          base + h * 0.5,
          z,
          0.46,
          h,
          0.72,
          n % 2 ? 0x71bacc : 0x93d6e7,
          1,
        );
        part(
          x - 0.7,
          base + h * (0.88 - cycle * 0.76),
          z,
          0.15,
          h * 0.23,
          0.3,
          0xe3f8ff,
          1,
        );
        part(
          x - 0.8 - cycle,
          base + 0.25,
          z,
          1 + cycle,
          0.64,
          0.95,
          0xc6f4fa,
          1,
        );
      }
    }
  }
  // The return leg of the viaduct curves across the Ella hillside.
  if (b === 4 && i === 14) {
    for (let n = 0; n < 9; n++) {
      const x = 9 + n * 4.6,
        z = s + Math.sin(n * 0.49) * 4;
      part(x, 3.1, z, 4.66, 0.81, 3, 0xb77146);
      part(x, 3.68, z, 4.68, 0.29, 3.2, 0x694330);
      part(x - 2.3, -1, z, 0.74, 7.6, 2.84, 0x9c5f41);
      for (let k = 0; k < 7; k++) {
        const a = (Math.PI * k) / 6;
        part(
          x + 2.13 * Math.cos(a),
          0.54 + 1.96 * Math.sin(a),
          z,
          1.33,
          0.79,
          2.93,
          0xc28a61,
          0,
          a - 1.57,
        );
      }
    }
  }
  if (b === 1 && i === herdBlock(seed)) {
    // Extend the verge to meet both neighbouring banks behind the herd.
    part(16, -3.05, s, 25, 6, 24.1, 0x577737);
    part(12, -0.082, s, 17, 0.16, 9.8, 0x92724b, 1);
    part(25, 1, s, 16, 11, 26, 0x306b36, 1);
    for (const side of [-1, 1]) {
      part(14, -2.5, s + side * 8, 21, 5.7, 9, 0x519543, 1);
      for (let n = 0; n < 8; n++) {
        const px = 4.2 + n * 1.82,
          pz = s + side * (3.7 + Math.sin(n * 7) * 0.72);
        part(px, -0.21, pz, 2.65, 0.85, 2.4, 0x708c39, 1);
        part(px + 0.26, 0.13, pz, 0.74, 0.51, 0.6, 0x777366, 1);
        for (let blade = -1; blade <= 1; blade++)
          part(
            px + blade * 0.13,
            0.26,
            pz - 0.28,
            0.071,
            0.64 + 0.16 * Math.cos(n),
            0.093,
            0x86ae41,
            1,
            -blade * 0.49,
          );
      }
    }
    const herd = 8.6 + Math.max(-8, Math.min(40, s)) * 0.066;
    elephant(herd, s, 0, time, false);
    elephant(herd + 4.6, s + 2.6, 0, time + 0.64, false);
  }
  if (b === 2 && i >= 26 && i <= 30) {
    part(8, -2.54, s, 9, 5, 8.1, 0x885840);
    for (const side of [-1, 1]) {
      const x = 8 + side * 2.43;
      part(x, 1.39, s - 2, 0.09, 2.78, 0.09, 0x69311f);
      part(x, 2.9, s - 2, 0.19, 0.6, 0.19, 0xffb337, 1);
      if (night > 0.1)
        glow(x + curve(s - 2), 2.9, s - 2, night * 2.2, 0xffac35);
    }
    if (i === 28) elephant(8, s, 0, time, true);
    else
      for (let k = 0; k < 3; k++) {
        const x = 5.1 + k * 1.25;
        local(x, s, 0, i + k, "passenger", time * 14);
        part(x, 1.78, s, 0.46, 0.24, 0.43, 0xfff1c9, 1);
        part(x, 0.93, s - 0.34, 0.58, 0.55, 0.59, 0xa44427, 2, 0, 1.57);
        part(x, 0.93, s - 0.66, 0.48, 0.04, 0.48, 0xffda8a, 2, 0, 1.57);
        part(
          x + 0.18,
          1.32 + Math.sin(time * 9 + k) * 0.1,
          s - 0.48,
          0.08,
          0.5,
          0.08,
          0xffcf97,
          0,
          0.4,
        );
      }
  }
  if (b === 0 && i === 16 + Math.abs(seed % 7)) {
    for (let k = -3; k <= 3; k++)
      part(5.4, 0.026, s + k * 0.51, 3.19, 0.025, 0.21, 0xfff3df);
    part(7.11, 1.35, s + 2, 0.11, 2.7, 0.11, 0x252e36);
    part(7.11, 2.5, s + 2, 0.38, 0.84, 0.38, 0x142235);
    part(7.11, 2.62, s + 1.78, 0.24, 0.24, 0.1, 0xff5035, 1);
    local(5.42 + 1.42 * Math.sin(time), s, 0.06, i, "passenger", time * 16);
  }
}
