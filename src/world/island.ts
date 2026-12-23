import { part } from "../render/view";
const cream = 0xffefc5,
  maroon = 0x97223c,
  teal = 0x00777d,
  ink = 0x202237,
  gold = 0xffbd35;
const shirts = [cream, 0xef5a52, 0x18b7af, 0xfba635, 0x594792];
const cloth = [teal, 0xb32258, 0x563590, 0x136da1, 0x8b2432];
export function local(
  x: number,
  s: number,
  y: number,
  id: number,
  role: "passenger" | "fisher" | "picker" | "vendor",
  d: number,
) {
  const n = Math.abs(id) % 5,
    skin = n % 2 ? 0x974628 : 0xbd683b,
    wrap = cloth[n],
    dress = role === "picker" || (role === "passenger" && n % 2 === 1);
  const greeting = Math.max(0, Math.min(1, (33 - s) / 12, (s + 4) / 8));
  const wave = role === "passenger" && n % 2 === 0;
  const turn = role === "passenger" ? -Math.sign(x) * greeting * 0.065 : 0;
  const look = role === "passenger" ? greeting * 0.078 : 0;
  part(x, y + 0.47, s, 0.54, 0.91, 0.49, wrap, 2);
  part(x, y + 0.98, s, 0.6, 0.62, 0.38, shirts[n], 1);
  part(x + turn * 0.53, y + 1.47, s - look * 0.31, 0.436, 0.52, 0.44, skin, 1);
  part(
    x + turn * 0.53,
    y + 1.59,
    s - look * 0.31 + 0.025,
    0.47,
    0.34,
    0.49,
    ink,
    1,
  );
  if (s > 43) return;
  if (s < 15) {
    part(x + turn, y + 1.383, s - 0.193, 0.087, 0.018, 0.023, 0x783329, 1);
    part(x + turn, y + 1.433, s - 0.212, 0.052, 0.067, 0.042, skin, 1);
    for (const side of [-1, 1]) {
      part(
        x + turn + side * 0.086,
        y + 1.521,
        s - 0.212,
        0.084,
        0.022,
        0.018,
        ink,
        1,
        side * 0.11,
      );
      part(x + side * 0.202, y + 1.424, s, 0.07, 0.103, 0.073, skin, 1);
      part(
        x + side * 0.072,
        y + 1.208,
        s - 0.122,
        0.19,
        0.06,
        0.083,
        cream,
        1,
        side * 0.5,
      );
    }
    if (dress) part(x + 0.15, y + 1.52, s + 0.209, 0.29, 0.28, 0.28, ink, 1);
  }
  for (let k = -1; k <= 1; k += 2) {
    part(x + k * 0.134, y + 0.062, s - 0.06, 0.193, 0.126, 0.33, 0x4b2c21, 1);
    part(
      x + turn + k * 0.089,
      y + 1.477,
      s - 0.207,
      0.042,
      0.057,
      0.027,
      ink,
      1,
    );
    if (role === "vendor" && k === -1) {
      const offer = greeting * (0.65 + 0.35 * Math.sin(d * 0.23));
      part(x - 0.3, y + 1.18, s - 0.195, 0.145, 0.156, 0.53, skin, 1, 0, 0.32);
      part(
        x - 0.3,
        y + 1.09 + offer * 0.1,
        s - 0.54,
        0.134,
        0.153,
        0.36,
        skin,
        1,
        0,
        -offer * 0.56,
      );
      part(
        x - 0.3,
        y + 1.19 + offer * 0.13,
        s - 0.71,
        0.245,
        0.27,
        0.24,
        0xff9a16,
        1,
      );
      part(
        x - 0.3,
        y + 1.395 + offer * 0.13,
        s - 0.71,
        0.019,
        0.2,
        0.019,
        cream,
        2,
        0.14,
      );
      continue;
    }
    if (wave && k === -1) {
      const angle = greeting * (2.47 + 0.32 * Math.sin(d * 0.41));
      const dx = Math.sin(angle),
        dy = Math.cos(angle);
      part(
        x - 0.29 - 0.26 * dx,
        y + 1.15 - 0.26 * dy,
        s,
        0.135,
        0.62,
        0.15,
        skin,
        6,
        -angle,
      );
      part(
        x - 0.29 - 0.55 * dx,
        y + 1.15 - 0.55 * dy,
        s,
        0.153,
        0.2,
        0.15,
        skin,
        1,
      );
      continue;
    }
    part(x + k * 0.302, y + 0.94, s, 0.127, 0.56, 0.14, skin, 1, k * 0.17);
    part(x + k * 0.25, y + 1.154, s, 0.195, 0.25, 0.244, shirts[n], 1);
  }
  for (let k = 0; k < 3; k++)
    part(
      x,
      y + 0.158 + k * 0.138,
      s,
      0.555,
      0.041,
      0.503,
      k === 1 ? cream : gold,
      2,
    );
  if (dress) {
    part(x, y + 1.03, s - 0.181, 0.19, 0.702, 0.12, wrap, 0, 0.64);
    part(x + 0.102, y + 1.03, s - 0.225, 0.034, 0.684, 0.04, gold, 0, 0.64);
    part(x - 0.184, y + 1.63, s + 0.09, 0.237, 0.23, 0.28, ink, 1);
    if (role === "picker") {
      part(x, y + 1.69, s, 0.542, 0.226, 0.58, shirts[n], 1);
      part(x + 0.395, y + 1.018, s + 0.14, 0.56, 0.82, 0.55, 0xbe763b, 2);
      for (let j = 0; j < 4; j++)
        part(
          x + 0.395,
          y + 0.722 + j * 0.21,
          s + 0.14,
          0.58,
          0.045,
          0.58,
          0x82462c,
          2,
        );
      part(x + 0.395, y + 1.45, s + 0.14, 0.54, 0.28, 0.56, 0x5cac37, 1);
    }
  } else {
    for (let i = -1; i <= 1; i++)
      part(
        x + i * 0.139,
        y + 0.469,
        s - (i ? 0.216 : 0.248),
        0.032,
        0.74,
        0.036,
        cream,
      );
    if (role === "fisher" || role === "vendor") {
      part(x, y + 1.665, s, 0.49, 0.12, 0.51, cream, 2);
      part(x + 0.23, y + 1.54, s, 0.12, 0.356, 0.163, cream, 1, 0.3);
    } else part(x + 0.365, y + 0.552, s - 0.09, 0.33, 0.384, 0.254, 0xa64a24);
  }
}
export function stall(x: number, s: number, y: number, d: number) {
  for (let k = -1; k <= 1; k += 2)
    part(x + k * 1.18, y + 1.25, s, 0.105, 2.5, 0.11, 0x824425);
  for (let n = -4; n <= 4; n++) {
    part(
      x + n * 0.341,
      y + 2.49,
      s,
      0.351,
      0.147,
      2.26,
      n % 2 ? cream : maroon,
      0,
      0,
      -0.18,
    );
    part(
      x + n * 0.341,
      y + 2.12,
      s - 1.084,
      0.36,
      0.401,
      0.137,
      n % 2 ? cream : maroon,
      1,
    );
  }
  part(x, y + 0.46, s - 0.4, 2.54, 0.877, 0.91, 0xa86532);
  part(x, y + 0.9, s - 0.4, 2.71, 0.153, 1.105, 0xf4b755);
  local(x + 0.16, s + 0.379, y, 2, "vendor", d);
  if (s < 30) {
    for (let row = 0; row < 4; row++)
      part(x, y + 0.19 + row * 0.2, s - 0.865, 2.51, 0.016, 0.018, 0x603621);
    for (const side of [-1, 1])
      part(x + side * 1.11, y + 0.45, s - 0.89, 0.091, 0.84, 0.065, 0x734023);
    part(x + 0.78, y + 1.12, s - 0.22, 0.22, 0.3, 0.22, 0xa8bdbe, 2);
    part(x + 0.78, y + 1.27, s - 0.22, 0.24, 0.039, 0.24, 0xe0eeee, 2);
  }
  for (let n = -3; n <= 3; n++) {
    part(x + n * 0.345, y + 1.115, s - 0.67, 0.33, 0.344, 0.33, 0xff920a, 1);
    part(x + n * 0.345, y + 1.275, s - 0.67, 0.073, 0.12, 0.096, 0x566c29, 1);
  }
  for (let n = 0; n < 5; n++)
    part(
      x - 0.8 + 0.138 * Math.sin(n * 2.4),
      y + 2 - 0.133 * n,
      s - 0.32,
      0.32,
      0.334,
      0.33,
      0x87bb2b,
      1,
    );
}
export function platform(j: number, s: number, d: number) {
  const i = (j % 48) - 32;
  part(6, -2, s, 6, 3, 8.12, 0xc09b78);
  part(3.155, -0.462, s, 0.28, 0.117, 8.1, cream);
  part(7, 1, s, 0.24, 6, 0.24, teal);
  part(6, 4, s, 6, 0.4, 8.2, 0xb03421, 0, 0.13);
  part(3.13, 3.54, s, 0.174, 0.27, 8.2, cream);
  part(4.22, 2.907, s, 0.139, 2.55, 0.176, teal, 0, 0.99);
  if (i === 1 || i === 5) {
    part(4.92, 2.53, s, 3.41, 1.146, 0.175, cream);
    part(4.92, 2.53, s - 0.113, 3.27, 0.978, 0.079, maroon);
    part(4.92, 2.53, s - 0.204, 2.72, 0.123, 0.094, cream);
    for (let k = -1; k <= 1; k += 2)
      part(4.92 + k * 1.26, 2.53, s - 0.25, 0.389, 0.389, 0.12, gold, 0, 0.785);
  }
  if (i === 3) stall(5.74, s, -0.485, d);
  else {
    local(4.05, s, -0.48, j, "passenger", d);
    local(5.13, s + 1.34, -0.48, j + 1, "passenger", d);
    part(5.27, -0.058, s - 1.92, 2.13, 0.135, 0.699, 0x8a3921);
    for (let k = -1; k <= 1; k += 2)
      part(5.27 + 0.8 * k, -0.28, s - 1.92, 0.128, 0.451, 0.535, ink);
  }
}
