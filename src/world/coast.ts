import { part } from "../render/view";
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
  if (j % 5 === 1) {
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
    const x = 11 + Math.sin(j) * 1.8;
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
    part(x, 0.72, s - 3.12, 1.1, 2.26, 0.36, 0x6a3921);
  }
}
