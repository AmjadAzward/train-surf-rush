import { part } from "../render/view";
import { Chunk } from "../game/track";
export function hazard(c: Chunk, s: number) {
  const x = c.lane * 1.75;
  switch (c.kind) {
    case "cargo":
      for (let j = 0; j < 1 + Number(c.double); j++) {
        const p = j === 0 ? x : x === 0 ? 1.75 : 0;
        part(p, 1.55, s, 1.58, 3, 1.4, 0xea4824);
        for (let i = 0; i < 4; i++)
          part(p, 0.55 + i * 0.66, s - 0.72, 1.46, 0.19, 0.05, 0x592437);
      }
      break;
    case "signal":
      part(x, 2, s, 1.6, 1.54, 0.6, 0x182941);
      part(x, 1.8, s - 0.31, 0.66, 0.66, 0.15, 0xff3322, 1);
      break;
    case "bridge":
      for (let i = -3; i <= 3; i += 6) part(i, 1, s, 0.4, 5, 1, 0x284359);
      part(0, 2.6, s, 7, 2.8, 1, 0x284359);
      for (let j = -4; j <= 4; j++)
        part(j * 0.7, 1.56, s - 0.53, 0.45, 0.7, 0.08, 0xffbd14, 0, 0.45);
      break;
    case "rock":
      part(x, 1 + Math.max(0, s - 3) * 0.6, s, 1.8, 2, 2, 0x593c44, 1);
      break;

    case "vine":
      part(0, 2, s, 7, 0.52, 0.54, 0x643924, 2, 1.57);
      for (let j = -3; j <= 3; j++) {
        part(j, 1.74, s, 0.32, 0.92, 0.32, 0x13502e, 2, 0.13);
        part(j + 0.24, 1.61, s, 0.65, 0.25, 0.33, 0x67bb24, 1, 0.5);
      }
      break;
    case "birds":
      for (let j = -3; j <= 3; j++) {
        const px = j + Math.sin(s * 0.25),
          py = 1.74 + 0.15 * Math.sin(j + s);
        part(px, py, s, 0.52, 0.46, 0.68, 0x201e38, 1);
        part(px, py, s - 0.3, 0.15, 0.19, 0.19, 0xffad11);
        for (let k = -1; k <= 1; k += 2)
          part(
            px + k * 0.41,
            py + 0.08,
            s,
            0.72,
            0.11,
            0.42,
            0x14132b,
            1,
            k * Math.sin(s + j) * 0.86,
          );
      }
      break;
    case "monkey":
      part(0, 4.6, s, 10, 0.2, 0.22, 0x253827);
      for (let j = -2; j <= 2; j += 2) {
        const offset = Math.sin(s * 0.4 + j) * 1.2,
          px = j + offset;
        part(
          j + offset * 0.5,
          3.4,
          s,
          0.1,
          2.8,
          0.1,
          0x263c1d,
          0,
          offset * 0.38,
        );
        part(px, 1.81, s, 0.83, 1.17, 0.68, 0x803914, 1);
        part(px, 2.31, s, 0.92, 0.8, 0.72, 0x50241a, 1);
        part(px, 2.25, s - 0.26, 0.76, 0.5, 0.35, 0xffbe78, 1);
        for (let k = -1; k <= 1; k += 2) {
          part(px + 0.44 * k, 2.3, s, 0.29, 0.32, 0.24, 0xa35029, 1);
          part(px + k * 0.16, 2.38, s - 0.42, 0.1, 0.12, 0.06, 0x241311, 1);
        }
      }
      break;
    case "step":
    case "gap":
      for (let j = -2; j <= 2; j++)
        part(j, 0.07, s - (c.gap / 2 + 0.2), 0.87, 0.075, 0.34, 0xfa4715);
  }
}
