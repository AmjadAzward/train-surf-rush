import { part } from "../render/view";
import { Chunk } from "../game/track";
export function hazard(c: Chunk, s: number) {
  const x = c.lane * 1.75;
  switch (c.kind) {
    case "cargo":
      for (let j = 0; j <= Number(c.double); j++) {
        const p = j === 0 ? x : x === 0 ? 1.75 : 0;
        part(p, 1.44, s, 1.6, 2.86, 1.62, 0xea4824);
        part(p, 1.44, s - 0.82, 1.44, 2.62, 0.05, 0x9b241a);
        for (let i = -3; i <= 3; i++)
          part(p + i * 0.19, 1.44, s - 0.866, 0.118, 2.48, 0.07, 0xea4824);
        for (let i = -1; i <= 1; i += 2) {
          part(p + i * 0.745, 1.44, s - 0.83, 0.123, 2.88, 0.21, 0x26334a);
          part(p + i * 0.57, 1.46, s - 0.92, 0.065, 2.56, 0.08, 0xffbc71);
          part(p + i * 0.636, 2.72, s - 0.947, 0.172, 0.173, 0.09, 0xfff397, 1);
          for (let k = 0; k < 4; k++)
            part(
              p + i * 0.66,
              0.39 + k * 0.62,
              s - 0.97,
              0.183,
              0.088,
              0.08,
              0x2a3243,
            );
        }
        for (let h = 0; h < 2; h++) {
          const y = 0.28 + 2.08 * h;
          part(p, y, s - 0.96, 1.5, 0.27, 0.13, 0xffefe1);
          for (let n = -2; n <= 2; n++)
            part(
              p + n * 0.288,
              y,
              s - 1.04,
              0.152,
              0.31,
              0.025,
              0xda2019,
              0,
              -0.52,
            );
        }
        part(p, 1.37, s - 1, 0.905, 0.905, 0.066, 0x1a2034, 0, 0.785);
        part(p, 1.37, s - 1.05, 0.774, 0.774, 0.068, 0xffb914, 0, 0.785);
        part(p, 1.51, s - 1.11, 0.133, 0.416, 0.05, 0x171e29);
        part(p, 1.144, s - 1.11, 0.139, 0.14, 0.05, 0x171e29);
      }
      break;
    case "signal":
    case "bridge": {
      const full = c.kind === "bridge",
        w = full ? 7.2 : 1.66,
        p = full ? 0 : x,
        lift = full ? 0 : Math.max(0, Math.min(1, (s - 14) / 15)) * 1.34;
      for (let i = -1; i <= 1; i += 2) {
        part(i * 3.36, -0.07, s, 0.43, 8.34, 1.06, 0x28445b);
        part(i * 3.35, 2.92, s - 0.56, 0.25, 1.16, 0.14, 0xff4a25);
        part(i * 3.28, 3.56, s - 0.59, 0.32, 0.32, 0.25, 0xff4c18, 1);
      }
      part(0, 3.84, s, 7.4, 0.38, 0.92, 0x132c42);
      part(p, 2.52 + lift, s, w, 2.36, 0.75, 0x152c41);
      part(p, 2.56 + lift, s - 0.36, w - 0.12, 1.57, 0.13, 0x244b63);
      part(p, 1.51 + lift, s - 0.39, w, 0.478, 0.165, 0x141727);
      for (let j = full ? -7 : -1; j <= (full ? 7 : 1); j++)
        part(
          p + j * 0.46,
          1.51 + lift,
          s - 0.49,
          0.244,
          0.48,
          0.047,
          0xffbc21,
          0,
          -0.52,
        );
      for (let j = full ? -1 : 0; j <= (full ? 1 : 0); j++) {
        const cx = p + j * 1.75;
        part(cx, 2.58 + lift, s - 0.465, 1.36, 1.34, 0.13, 0xb61d21);
        for (let row = 0; row < 2; row++)
          for (let k = -1; k <= 1; k += 2)
            part(
              cx + k * 0.234,
              2.44 + lift + row * 0.43,
              s - 0.56,
              0.62,
              0.163,
              0.045,
              0xfffdeb,
              0,
              k * 0.56,
            );
      }
      break;
    }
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
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j += 2)
          for (let n = 0; n < 2; n++)
            part(
              i * 1.75 + j * 0.31,
              0.093,
              s - c.gap / 2 - 1 - n * 0.67,
              0.78,
              0.045,
              0.23,
              0xffc81a,
              0,
              0,
              0,
              j * 0.58,
            );
      }
      for (let j = -5; j <= 5; j++)
        part(
          j * 0.49,
          0.07,
          s - c.gap / 2 - 0.24,
          0.49,
          0.081,
          0.44,
          j % 2 ? 0xff6c15 : 0x212e40,
        );
  }
}
