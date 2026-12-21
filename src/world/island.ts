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
  const wave = role === "passenger" && n % 2 === 0;
  part(x, y + 0.47, s, 0.54, 0.91, 0.49, wrap, 2);
  part(x, y + 0.98, s, 0.6, 0.62, 0.38, shirts[n], 1);
  part(x, y + 1.47, s, 0.436, 0.52, 0.44, skin, 1);
  part(x, y + 1.59, s + 0.025, 0.47, 0.34, 0.49, ink, 1);
  if (s > 43) return;
  for (let k = -1; k <= 1; k += 2) {
    part(x + k * 0.134, y + 0.062, s - 0.06, 0.193, 0.126, 0.33, 0x4b2c21, 1);
    part(x + k * 0.089, y + 1.477, s - 0.207, 0.042, 0.057, 0.027, ink, 1);
    const up = wave && k === -1;
    part(
      x + k * 0.302,
      y + (up ? 1.35 : 0.94),
      s,
      0.127,
      0.56,
      0.14,
      skin,
      1,
      up ? 0.6 + 0.3 * Math.sin(d * 0.32) : k * 0.17,
    );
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
export function tuk(x: number, s: number, y: number, c: number) {
  part(x, y + 0.51, s, 1.67, 0.49, 2.56, c);
  part(x, y + 1.95, s + 0.13, 1.86, 0.266, 2.49, ink);
  part(x, y + 2.065, s + 0.13, 1.65, 0.158, 2.19, ink, 1);
  part(x, y + 1.29, s + 1.23, 1.75, 1.37, 0.28, ink);
  part(x, y + 0.86, s + 0.36, 1.54, 0.24, 1.21, 0x512d26);
  part(x, y + 1.43, s - 1.04, 1.49, 0.876, 0.116, 0x19556b, 0, 0, -0.17);
  part(x, y + 1.57, s - 1.131, 1.39, 0.22, 0.08, 0x61aac0);
  part(x, y + 0.795, s - 1.224, 1.579, 0.477, 0.27, c);
  part(x, y + 0.46, s - 1.32, 0.675, 0.471, 0.71, c, 1);
  part(x, y + 0.857, s - 1.392, 0.336, 0.336, 0.138, cream, 1);
  part(x, y + 0.24, s - 1.277, 0.655, 0.278, 0.655, ink, 2, 1.571);
  for (let k = -1; k <= 1; k += 2) {
    part(
      x + k * 0.771,
      y + 0.266,
      s + 0.82,
      0.627,
      0.273,
      0.627,
      ink,
      2,
      1.571,
    );
    part(
      x + k * 0.898,
      y + 0.266,
      s + 0.82,
      0.305,
      0.063,
      0.305,
      cream,
      2,
      1.571,
    );
    part(x + k * 0.79, y + 1.38, s - 1, 0.087, 1.18, 0.118, c, 0, 0, -0.17);
    part(x + k * 0.824, y + 1.48, s + 0.42, 0.096, 1.084, 0.09, ink);
    part(x + k * 0.97, y + 1.429, s - 0.952, 0.19, 0.281, 0.12, ink, 1);
    part(x + k * 0.615, y + 0.886, s - 1.39, 0.166, 0.11, 0.092, gold);
    part(x + k * 0.84, y + 0.65, s + 0.24, 0.046, 0.091, 2.09, cream);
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
export function lantern(
  x: number,
  s: number,
  y: number,
  d: number,
  bright: boolean,
) {
  const c = bright ? 0xff4578 : 0xffbd11;
  part(x, y, s, 0.81, 0.81, 0.81, c, 0, 0.785);
  part(x, y, s - 0.422, 0.59, 0.59, 0.047, cream, 0, 0.785);
  part(x, y, s - 0.46, 0.345, 0.345, 0.05, c, 0, 0.785);
  part(x, y + 0.784, s, 0.031, 0.623, 0.031, ink);
  for (let k = -2; k <= 2; k++) {
    const a = 0.16 * Math.sin(k + 0.21 * d);
    part(
      x + k * 0.136 + a,
      y - 0.763 + 0.06 * Math.abs(k),
      s,
      0.103,
      0.82 - 0.132 * Math.abs(k),
      0.069,
      k % 2 ? cream : c,
      0,
      a * 2,
    );
  }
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
