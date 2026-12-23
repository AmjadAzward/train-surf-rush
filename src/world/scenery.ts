import { scenicBank } from "./forks";
import { herdBlock } from "../game/encounters";
import { landmark } from "./landmarks";
import { sceneEvents } from "./festivities";
import { expressX } from "./railway";
import { local, platform } from "./island";
import { coast, village, palm } from "./coast";
import { Color } from "three";
import { glow } from "../render/light";
import { sky, fog, part, railBox, curve } from "../render/view";
import { extension } from "./extension";
import { zone, routeIndex } from "../game/track";
const skies = [0x49c3fa, 0x98cec6, 0x89c9eb, 0x7084a1, 0x6297ce, 0x8ab5de].map(
  (c) => new Color(c),
);
const haze = [0xffd499, 0xbadec6, 0xe2f7fc, 0x8393a9, 0xacc3de, 0xffd39f].map(
  (c) => new Color(c),
);
const storm = new Color(0x526b86),
  rainMist = new Color(0x889cb1);
const amber = new Color(0xff9251),
  violet = new Color(0x955582),
  midnight = new Color(0x091438),
  blueHaze = new Color(0x384574);
export function world(
  d: number,
  level: number,
  time: number,
  dark: number,
  warm: number,
  seed: number,
  wet: number,
  opening = false,
  origin = 0,
  fork = 0,
  forkStart = -384,
) {
  const z = zone(d),
    next = (z + 1) % 6,
    m = Math.max(0, ((d % 384) - 330) / 54),
    night = dark > 0.5;
  sky
    .copy(skies[z])
    .lerp(skies[next], m)
    .lerp(violet, warm)
    .lerp(storm, wet * 0.88)
    .lerp(midnight, dark);
  fog.color
    .copy(haze[z])
    .lerp(haze[next], m)
    .lerp(amber, warm)
    .lerp(rainMist, wet)
    .lerp(blueHaze, dark);
  fog.far = z === 3 ? 45 : 65 + level * 11;
  fog.far -= wet * 15;
  fog.near = z === 3 ? 6 : 24;
  // Ease into the tea valley mist without changing obstacle sightlines nearby.
  if (z === 4) {
    const fogBank = Math.max(
      0,
      Math.min(1, ((d % 384) - 14) / 48, (372 - (d % 384)) / 65),
    );
    fog.far -= fogBank * (9 + level * 4);
  }
  if (level === 0 && wet < 0.6)
    part(-14, 18, 79, 16, 16, 4, night ? 0xfffbd7 : 0xffd256, 1);
  for (let j = 0; j < 12; j++) {
    const x = j * 10 - 52;
    if (z === 0 && j % 2 === 0 && (x < -18 || x > 12)) {
      part(x, -0.5, 47, 13, 5, 12, 0x287475, 1);
      part(x, -1.82, 47, 16, 3.2, 14, 0xfbc680, 1);
    }
  }
  part(0, -5, 40, 240, 1, 145, z === 0 ? 0x0494b3 : 0x478e58);
  const first = Math.floor(d / 8) - 2;
  for (let j = first; j < first + 11 + level; j++) {
    const s = j * 8 - d,
      b = zone(j * 8),
      station = j % 48 >= 32 && j % 48 < 39;

    // Keep the departure platform fixed in world space as the train pulls away.
    const atDeparture = opening && j < 4;
    const area = routeIndex(j * 8, origin),
      block = j % 48;
    const detour = fork && j * 8 >= forkStart + 96 && j * 8 < forkStart + 224;
    if (detour) scenicBank(fork, block, s, time, dark);
    const extended = area >= 6;
    const clearing = b === 1 && Math.abs(block - herdBlock(seed)) < 2;
    const festival = b === 2 && block >= 26 && block <= 30;
    if (!extended && !(detour && b === 0)) landmark(j, s, b, time, seed, dark);
    else if (extended && !clearing && !festival && !(detour && b === 0))
      extension(area, block, s, time, dark, level);
    sceneEvents(j, s, b, time, seed, dark, extended);
    if (
      !atDeparture &&
      b !== 3 &&
      !station &&
      j % 2 === 0 &&
      s > -5 &&
      s < 68
    ) {
      const x = 3.45;
      part(x, -0.3, s, 0.12, 8.8, 0.12, 0x344052, 2);
      part(x - 0.34, 4.06, s, 0.82, 0.11, 0.12, 0x364155);
      part(x - 0.7, 3.96, s, 0.62, 0.18, 0.55, 0x15273c);
      part(
        x - 0.7,
        3.83,
        s,
        0.49,
        0.12,
        0.42,
        dark > 0.12 ? 0xffed98 : 0xb4bfca,
        1,
      );
      if (dark > 0.01) {
        glow(x - 0.7 + curve(s), 3.81, s - 0.26, 4.6 * dark, 0xffbf59);
        glow(x - 0.7 + curve(s), 3.81, s - 0.27, 1.55 * dark, 0xfff5c9);
      }
    }
    if (b === 3) {
      for (const side of [-1, 1]) {
        railBox(side * 3.73, 0.56, s, 0.21, 2.72, 8.08, 0x314761);
        railBox(
          side * 3.58,
          1.64,
          s,
          0.12,
          0.114,
          7.92,
          area === 9 ? 0xffaa37 : area === 15 ? 0x90bcff : 0x49e8ca,
        );
      }
      railBox(expressX / 2, 5.92, s, 15, 0.17, 0.42, 0x46546a);
      railBox(expressX / 2, 7, s, 18, 2, 8.1, 0x192032);
      for (let k = -1; k <= 1; k += 2) {
        const wall = expressX / 2 + k * 8.14;
        railBox(
          wall,
          1,
          s,
          1.65,
          12,
          8.1,
          area === 9 ? 0x95654d : area === 15 ? 0x375574 : 0x4c5062,
          s,
          8.1,
          3,
        );
        const face = wall - k * 0.825;
        railBox(face - k * 0.09, 1, s + 3.66, 0.21, 10, 0.46, 0x384153, s, 8.1);
        railBox(face - k * 0.13, 3, s, 0.26, 1.5, 0.72, 0x131c29);
        railBox(face - k * 0.17, 1.22, s, 0.09, 0.13, 8.1, 0x9e7143);
        railBox(face - k * 0.17, 1.48, s, 0.09, 0.1, 8.1, 0x20202a);
        part(face - k * 0.26, 3, s, 0.19, 1.19, 0.46, 0xffb228);
        if (level < 2 && s > 0 && s < 48)
          glow(face - k * 0.26 + curve(s), 3, s - 0.35, 2.4, 0xffb228);
        for (let r = -1; r <= 1; r++)
          railBox(face - k * 0.37, 3 + r * 0.41, s, 0.07, 0.045, 0.5, 0x283447);
        part(
          face - k * 0.66,
          5.32,
          s,
          0.35,
          1.96,
          0.49,
          0x354255,
          0,
          -k * 0.79,
        );
      }
      continue;
    }
    if (b === 0) {
      if (!detour) coast(j, s, time, dark, area);
      if (!station && !atDeparture)
        village(j, s, d, time, dark, area, !!detour);
      part(-11, -4.44, s, 4, 0.08, 0.22, 0x94f7ed);
      if (!detour && !extended && j % 8 === 3) {
        part(-14.46, -4.54, s, 7.75, 3.28, 7.36, 0xe5b672, 1);
        palm(-13.21, s, 4.25 + Math.sin(j), time, level > 1 && s < 42);
      }
      if (!detour && j % 4 === 0 && j % 48 !== 0 && j % 48 !== 40) {
        part(-11.3, -3, s, 0.16, 4, 0.16, 0x603627);
        local(-11.3, s, -1.2, 0, "fisher", d);
        part(-11.3, -1.31, s, 0.97, 0.18, 0.73, 0x8b5429);
        part(-12.3, -1, s, 0.05, 3, 0.05, 0x463134, 0, 1);
      }
    }
    if (b === 2 || (!extended && b === 4 && j % 48 >= 4 && j % 48 <= 12)) {
      for (let t = 0; t < 9; t++) {
        const angle = (Math.PI * t) / 8;
        part(
          expressX / 2,
          -8.4 + 3.7 * Math.sin(angle),
          s + 4 + 4 * Math.cos(angle),
          12.42,
          1,
          1.8,
          0xb66441,
          0,
          0,
          Math.PI / 2 - angle,
        );
      }
      part(expressX / 2, -9, s, 11.8, 8, 2, 0xc48757);
      if (b === 2)
        for (let k = 0; k < 4; k++)
          part(17, -4 + k * 1.8, s, 24 - 4 * k, 2, 8.2, 0x62ac35);
    }
    for (let k = -1; k <= 1; k += 2) {
      if ((detour || b === 0) && k < 0) continue;
      if (k > 0) {
        if (extended && b !== 0 && !station) continue;
        // Leave a clear approach to the landmark and a continuous bank underneath.
        if (
          ((b === 1 || b === 5) &&
            (block <= 5 || (block >= 22 && block <= 30))) ||
          (b === 4 && (block === 17 || block === 18))
        ) {
          part(14, -2.63, s, 21, 5.16, 8.1, 0x5b8645);
          continue;
        }
        if (b === 4 && block >= 4 && block <= 16) {
          part(32, 0, s, 19, 9 + Math.cos(j) * 4, 11, 0x326533, 1);
          part(19, -4.23, s, 18, 3 + Math.sin(j), 11, 0x538f41, 1);
          continue;
        }
        if (b === 1 && Math.abs(block - herdBlock(seed)) < 2) continue;
      }
      const offset = k < 0 ? expressX : 0;
      const x = offset + k * ((b === 0 ? 9.6 : 8) + Math.sin(j * 74) * 2);
      part(offset + k * (atDeparture ? 22 : 17), -4, s, 24, 7, 13, 0x498d41, 1);
      part(offset + k * 26, 0, s, 25, 14 + Math.sin(j) * 5, 22, 0x277651, 1);
      if (station && k === 1) {
        platform(j, s, d);
        if ((seed + b) % 2 === 0 && s < 36)
          for (let n = 0; n < 3; n++)
            local(6.9, s + n * 2 - 2, -0.48, j + n, "passenger", d);
        continue;
      }
      if (j % 3 === 0 && b !== 0) {
        part(offset + k * 4, -0.4, s, 0.16, 10, 0.16, 0x323746);
        part(offset + k * 4, 4, s, 0.1, 0.1, 24, 0x232e45);
        part(offset + k * 4, 3, s, 0.48, 1, 0.48, 0x16243b);
        part(offset + k * 4, 3, s - 0.25, 0.29, 0.32, 0.12, 0x27fbb2, 1);
      }
      if (b === 2 && k === 1 && j % 48 >= 26 && j % 48 <= 30) continue;
      if (b === 2) {
        for (let row = 0; row < 5; row++) {
          const x = offset + k * (7 + row * 2.15),
            y = -0.5 + row * 1.25 + Math.sin(j * 0.5);
          part(x, y - 1.55, s, 2.65, 3, 8.35, row % 2 ? 0x598f29 : 0x80ab38);
          part(x, y, s, 2.08, 1.5, 10, row % 2 ? 0x79c328 : 0x399932, 1);
          if (row === 1 && j % 3 === 0) local(x, s, y + 0.54, j, "picker", d);
        }
        continue;
      }
      const h = 5 + Math.sin(j * 13) * 2;
      if (b === 0) {
        if (j % 3 === 0 || j % 6 === 2) continue;
        palm(9.48, s, 4.43 + 1.11 * Math.sin(j), time, level > 1 && s < 40);
      } else {
        part(x, -2 + h * 0.5, s, 0.5, h + 4, 0.5, 0x74402e, 2);
        // Overlapping crowns and branch forks break up the tree silhouette.
        const wind =
          0.21 * Math.sin(time * 1.65 + j * 0.64) +
          0.08 * Math.sin(time * 3.3 + j);
        const clusters = level > 1 && s < 44 ? 10 : 4;
        for (let n = 0; n < clusters; n++) {
          const angle = j * 4.3 + n * 2.4;
          const reach = n === 0 ? 0 : n < 4 ? 1.35 : 2.18;
          const dx = reach * Math.cos(angle),
            dz = reach * Math.sin(angle);
          const spread = n === 0 ? 4.4 : n < 4 ? 3.6 : 2.2;
          if (n > 0 && n < 4)
            part(
              x + dx * 0.5,
              h - 1.7,
              s + dz * 0.5,
              0.2,
              3,
              0.2,
              0x563728,
              2,
              -dx * 0.42,
              -dz * 0.42,
            );
          part(
            x + dx + wind * (1 + reach * 0.35),
            h +
              1 +
              wind * dx * 0.25 -
              reach * 0.62 +
              Math.cos(angle * 3) * 0.58,
            s + dz,
            spread,
            spread * 0.81,
            spread * 0.95,
            [0x194630, 0x326533, 0x5b842e, 0x267344][n % 4],
            1,
            angle * 0.12,
          );
        }
        if (b === 5) {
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
  if (level >= 2 && z >= 4 && !wet)
    for (let j = 0; j < 120; j++) {
      const s = j % 40,
        x = 14 * Math.sin(j * 83);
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
      if (z === 5) part(x, 10 + 6 * Math.cos(j), s, 0.04, 0.08, 0.05, 0xffefaf);
    }
}
