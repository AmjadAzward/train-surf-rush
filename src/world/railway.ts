import { quality } from "../render/quality";
import { part, railBox } from "../render/view";

// Both lines share the same rail height and gauge, including taller coaches.
export const expressX = -6.4,
  gaugeHalf = 1.38,
  railTop = -3.94,
  radius = 0.365;
const steel = 0x8999a4,
  dark = 0x1e2833,
  beam = 0x37434d;
const bedTop = railTop - 0.37;
export function track(d: number, level: number) {
  const start = Math.floor((d - 16) / 4) * 4;
  for (let at = start; at < d + 108; at += 4) {
    const s = at + 2 - d;
    railBox(expressX / 2, bedTop - 0.46, s, 12.46, 0.92, 4.01, 0x53565a);
    for (let line = 0; line < 2; line++) {
      const x = line * expressX;
      railBox(x, bedTop + 0.035, s, 4.95, 0.07, 4.01, 0x756e65, s, 4.01, 2);
      const stride = s < 36 + level * 5 ? 1 : 2;
      for (let j = 0; j < 4; j += stride) {
        railBox(x, bedTop + 0.135, s + j - 1.5, 4.02, 0.13, 0.324, 0x4d392c);
      }
      for (let side = -1; side <= 1; side += 2) {
        const rx = x + side * gaugeHalf;
        railBox(rx, railTop - 0.106, s, 0.135, 0.128, 4.005, beam);
        railBox(rx, railTop - 0.021, s, 0.187, 0.042, 4.005, 0xd5dce0);
      }
    }
    // Raised kerbs along the outer edges of the embankment.
    for (let k = -1; k <= 1; k += 2)
      railBox(
        expressX / 2 + k * 6.07,
        bedTop + 0.111,
        s,
        0.29,
        0.222,
        4.01,
        0xb5a790,
      );
  }
}
export function chassis(x: number, s: number, length: number) {
  railBox(x, -3.195, s, 3.74, 0.215, length - 0.1, dark);
  railBox(x, -3.376, s, 1.5, 0.28, length + 0.25, beam);
  // Distant bogies are hidden below the carriage sill in the chase view.
  if (s > (quality.tier < 2 ? 21 : 42)) return;
  for (let end = -1; end <= 1; end += 2) {
    const pivot = s + end * (length / 2 - 2.32);
    railBox(x, -3.38, pivot, 3.46, 0.29, 2.61, dark);
    for (let k = -1; k <= 1; k += 2) {
      const axle = pivot + k * 0.803;
      railBox(x, railTop + radius, axle, 2 * gaugeHalf, 0.151, 0.148, beam);
      for (let side = -1; side <= 1; side += 2) {
        const wheel = x + side * gaugeHalf;
        part(
          wheel,
          railTop + radius,
          axle,
          radius * 2,
          0.31,
          radius * 2,
          dark,
          2,
          Math.PI / 2,
        );
        if (s < 24)
          part(
            wheel + side * 0.169,
            railTop + radius,
            axle,
            0.422,
            0.058,
            0.422,
            steel,
            2,
            Math.PI / 2,
          );
      }
    }
  }
}
export function passingTrain(d: number) {
  const x = expressX;
  const lead = 2 * (d % 384) - 35;
  for (let j = 0; j < 6; j++) {
    const s = lead - j * 14;
    if (s < -16 || s > 118) continue;
    chassis(x, s, 13.76);
    railBox(x, -0.83, s, 4, 4.7, 13.76, 0xae2021);
    railBox(x, 0.38, s, 4.04, 1.93, 13.77, 0xffda95);
    railBox(x, -0.91, s, 4.06, 0.172, 13.78, 0xffb723);
    railBox(x, 1.53, s, 4.13, 0.286, 13.94, 0xffdeae);
    railBox(x, 1.73, s, 2.1, 0.276, 7.5, steel);
    for (let k = -1; k <= 1; k += 2) {
      for (let l = -5; l <= 5; l += 2) {
        railBox(
          x + k * 2.033,
          0.34,
          s + l,
          0.08,
          1.31,
          1.5,
          0x182539,
          s,
          13.77,
        );
        if (s < 36) {
          if (k === 1 && s < 24) {
            const px = x + 2.114;
            part(
              px,
              0.19,
              s + l + 0.26,
              0.12,
              0.53,
              0.48,
              l % 3 ? 0x427c91 : 0xb15e39,
              1,
            );
            part(px, 0.58, s + l + 0.26, 0.14, 0.34, 0.31, 0xbc7947, 1);
            part(px, 0.72, s + l + 0.26, 0.15, 0.15, 0.34, 0x291c27, 1);
          }
          railBox(
            x + k * 2.078,
            0.76,
            s + l,
            0.03,
            0.29,
            1.46,
            0x3b697b,
            s,
            13.77,
          );
          railBox(
            x + k * 2.078,
            0.34,
            s + l,
            0.045,
            1.32,
            0.065,
            steel,
            s,
            13.77,
          );
        }
      }
      if (j === 0 || j === 5)
        railBox(x + k * 2.04, -1.75, s, 0.116, 0.2, 13.75, 0xfcb339, s, 13.76);
      const face = s + k * 6.915;
      for (let side = -1; side <= 1; side += 2) {
        railBox(x + side * 0.96, 0.3, face, 1.6, 1.41, 0.105, 0x124353);
        railBox(
          x + side * 1.48,
          -1.34,
          face,
          0.314,
          0.32,
          0.154,
          j === 5 && k === -1 ? 0xff3212 : 0xffdd44,
        );
      }
      railBox(x, -2.58, face, 3.94, 0.27, 0.113, beam);
      railBox(x, -1.35, face, 1.04, 0.36, 0.131, 0x291e22);
    }
  }
}
