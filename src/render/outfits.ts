import { part } from "./view";
const saffron = 0xffba14,
  white = 0xfff6d7,
  ink = 0x12203b,
  maroon = 0x872038;
export function headwear(
  x: number,
  y: number,
  s: number,
  t: number,
  hat: number,
  style: number,
  place: typeof part,
) {
  if (style === 1) {
    for (let j = 0; j < 5; j++) {
      const wave = Math.sin(t * 0.175 - j * 0.45);
      place(
        x + 0.287 + 0.042 * wave,
        y + 0.06 - j * 0.099,
        s - 0.223 - j * 0.06,
        0.163,
        0.181,
        0.155,
        j === 4 ? saffron : 0x251329,
        1,
      );
    }
  }
  if (style === 2) {
    place(x, y + 0.281, s, 0.75, 0.291, 0.76, hat, 1);
    place(x, y + 0.166, s, 0.91, 0.078, 0.914, hat, 2);
    place(x, y + 0.22, s, 0.746, 0.083, 0.752, maroon, 2);
    return;
  }
  place(x, y + 0.239, s, 0.714, 0.16, 0.765, hat, 2);
  if (style === 0) {
    place(x, y + 0.267, s, 0.73, 0.357, 0.761, hat, 1);
    place(x, y + 0.18, s + 0.244, 0.75, 0.073, 0.647, hat, 1);
    place(x, y + 0.25, s - 0.366, 0.284, 0.083, 0.046, ink);
    place(x, y + 0.445, s, 0.103, 0.066, 0.102, white, 1);
  } else {
    place(x, y + 0.314, s, 0.728, 0.042, 0.766, white, 2);
    place(x - 0.254, y + 0.18, s - 0.317, 0.18, 0.185, 0.168, hat, 1);
    for (let i = 0; i < 5; i++)
      place(
        x - 0.275 - i * 0.046,
        y + 0.147 - i * 0.024 + Math.sin(t * 0.22 - i * 0.65) * 0.062,
        s - 0.346 - i * 0.083,
        0.118,
        0.048,
        0.19,
        hat,
        0,
        0.24,
        0.22,
        0.47,
      );
  }
}
export function outfit(
  style: number,
  x: number,
  y: number,
  s: number,
  hipX: number,
  hip: number,
  z: number,
  lean: number,
  beat: number,
) {
  if (style === 12) {
    part(x, y - 0.12, s - 0.22, 0.57, 0.55, 0.125, 0x093654, 1);
    for (let i = -2; i <= 2; i++)
      part(
        x + i * 0.095,
        y - 0.13 + Math.sin(i * 1.7 + beat * 0.15) * 0.065,
        s - 0.297,
        0.134,
        0.072,
        0.04,
        0x4bffeb,
        1,
      );
    part(hipX, hip, z - 0.19, 0.51, 0.19, 0.13, 0xff7248, 1);
    return;
  }
  if (style === 0) {
    // A fictional club jersey. The seven is built into the mesh.
    part(
      x,
      y - 0.105,
      s - 0.196,
      0.543,
      0.551,
      0.137,
      0x1254b5,
      0,
      -lean * 0.23,
    );
    part(x, y + 0.115, s - 0.245, 0.555, 0.077, 0.071, saffron);
    part(x, y + 0.007, s - 0.289, 0.245, 0.069, 0.039, white);
    part(x + 0.02, y - 0.134, s - 0.292, 0.071, 0.283, 0.043, white, 0, -0.443);
    for (let i = -1; i <= 1; i += 2) {
      part(
        x + i * 0.314,
        y + 0.047,
        s - 0.116,
        0.17,
        0.102,
        0.338,
        saffron,
        1,
        i * -0.35,
      );
      part(
        x + i * 0.238,
        y - 0.25,
        s - 0.241,
        0.043,
        0.226,
        0.058,
        0x29d2e5,
        0,
        i * -0.27,
      );
    }
    part(hipX, hip + 0.027, z - 0.191, 0.52, 0.09, 0.12, saffron, 1);
  } else if (style === 1) {
    part(x, y - 0.105, s - 0.192, 0.547, 0.49, 0.142, 0x681769);
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const px = x + 0.169 * i,
          py = y - 0.104 + 0.147 * j;
        part(
          px,
          py,
          s - 0.279,
          0.089,
          0.089,
          0.035,
          (j + i) % 2 ? white : saffron,
          0,
          0.785,
        );
      }
    part(x, y - 0.102, s - 0.33, 0.117, 0.771, 0.057, 0xea265c, 0, -0.691);
    part(
      x + 0.058,
      y - 0.102,
      s - 0.371,
      0.032,
      0.77,
      0.043,
      saffron,
      0,
      -0.691,
    );
    part(hipX - 0.187, hip, z - 0.227, 0.419, 0.315, 0.169, maroon, 1);
    part(hipX - 0.187, hip + 0.056, z - 0.322, 0.316, 0.061, 0.043, saffron);
  } else {
    // A folded check wrap over shorts, leaving the knees clear.
    const centre = hip - 0.063 + 0.025 * beat;
    part(hipX, centre, z, 0.681, 0.435, 0.561, 0x076069, 2);
    for (let i = 0; i < 4; i++)
      part(
        hipX,
        centre - 0.167 + i * 0.105,
        z,
        0.697,
        0.032,
        0.573,
        i % 2 ? saffron : white,
        2,
      );
    for (let i = -2; i <= 2; i++)
      part(
        hipX + 0.121 * i,
        centre,
        z - 0.29 + 0.021 * i * i,
        0.036,
        0.411,
        0.035,
        white,
      );
    part(
      hipX + 0.25,
      centre + 0.039,
      z - 0.227,
      0.148,
      0.47,
      0.093,
      0x00b392,
      0,
      0.22,
    );
    part(x, y - 0.127, s - 0.245, 0.387, 0.403, 0.2, 0xad482a, 1);
    part(x, y - 0.13, s - 0.344, 0.132, 0.131, 0.031, saffron, 0, 0.785);
  }
}
