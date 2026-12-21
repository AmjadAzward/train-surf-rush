import { profile, palette } from "../game/progress";
import { Run } from "../game/run";
import { part } from "./view";
import { quality } from "./quality";

const ink = 0x162340,
  white = 0xfff9e7,
  skin = 0xb96138,
  gold = 0xffb112;
// Limb endpoints are in world height and forward distance. Rotate each segment about the hip or shoulder.
function limb(
  x: number,
  y: number,
  z: number,
  Y: number,
  Z: number,
  w: number,
  c: number,
) {
  part(
    x,
    (y + Y) / 2,
    (z + Z) / 2,
    w,
    Math.hypot(Y - y, Z - z) + w * 0.63,
    w,
    c,
    1,
    0,
    -Math.atan2(Z - z, Y - y),
  );
}
export function runner(
  g: Run,
  x = g.x,
  s = 0,
  c = palette[profile.gear[0]],
  cop = false,
) {
  const phase = g.d * 0.86,
    beat = Math.sin(phase),
    air = g.y > 0,
    glide = g.power[1] > 0,
    slide = cop ? 0 : Math.min(1, (43 - g.slide) / 5, g.slide / 5),
    lean = cop ? 0 : g.lean,
    bob = air || slide ? 0 : 0.085 * Math.abs(beat),
    stumble =
      !cop && g.chase > 567 ? Math.sin(((600 - g.chase) * Math.PI) / 33) : 0,
    base = g.height + (cop ? 0 : g.y),
    hip = base + 0.87 + bob - 0.59 * slide - 0.22 * stumble,
    chest = hip + 0.46 - 0.26 * slide,
    cx = x + lean * 0.19,
    cz = s + 0.11 - 0.55 * slide + 0.27 * stumble,
    head = chest + 0.51 - 0.26 * slide,
    hx = cx + lean * 0.08,
    hz = cz + 0.08 - 0.32 * slide,
    hat = cop ? ink : palette[profile.gear[1]];
  if (cop) part(x, g.height + 0.055, s, 1.08, 0.026, 0.81, 0x73665b, 1);
  part(x, hip, s, 0.57, 0.36, 0.43, ink, 1);
  part(
    cx,
    chest - 0.13,
    cz,
    0.72,
    0.83,
    0.49,
    c,
    1,
    -lean * 0.28,
    -0.23 + slide * 1.2,
  );
  part(
    cx,
    chest + 0.13,
    cz - 0.08,
    0.72,
    0.27,
    0.6,
    cop ? 0x10203a : 0xba2724,
    1,
  );
  for (let i = -1; i <= 1; i += 2) {
    const stride = i * beat,
      fold = Math.max(0, i * Math.cos(phase)),
      lx = x + i * 0.155;
    const thigh = slide
      ? 1.36
      : air
        ? i > 0
          ? 1.33
          : 0.15
        : 0.24 + 0.82 * stride;
    const kneeY = hip - 0.39 * Math.cos(thigh),
      kneeZ = s + 0.39 * Math.sin(thigh);
    const shin = slide
      ? 1.25
      : air
        ? i > 0
          ? -0.23
          : -1.25
        : thigh - 0.37 - fold * 1.18;
    const ankleY = Math.max(base + 0.135, kneeY - 0.4 * Math.cos(shin)),
      ankleZ = kneeZ + 0.4 * Math.sin(shin);
    limb(lx, hip, s, kneeY, kneeZ, 0.275, ink);
    limb(lx, kneeY, kneeZ, ankleY, ankleZ, 0.216, 0x233b60);
    part(lx, ankleY + 0.045, ankleZ, 0.2, 0.15, 0.22, white, 2);
    part(
      lx,
      ankleY,
      ankleZ + 0.066,
      0.28,
      0.21,
      0.45,
      cop ? ink : c,
      1,
      0,
      0.04 - fold * 0.45,
    );
    part(
      lx,
      ankleY - 0.075,
      ankleZ + 0.055,
      0.28,
      0.082,
      0.46,
      cop ? 0x101625 : white,
      1,
      0,
      -fold * 0.45,
    );
    part(lx, ankleY, ankleZ - 0.123, 0.185, 0.075, 0.055, gold);
    const ax = cx + i * (0.363 + slide * 0.12),
      swing = air ? -i * 0.92 : -stride * 0.98,
      elbowY = chest + (glide ? 0.18 : slide ? -0.12 : -0.28 * Math.cos(swing)),
      elbowZ = cz + 0.325 * Math.sin(swing) - 0.12,
      handY = elbowY + (glide ? 0.29 : slide ? 0.08 : 0.03 + 0.18 * swing),
      handZ = elbowZ + (glide ? 0.1 : 0.26);
    limb(ax, chest, cz, elbowY, elbowZ, 0.22, c);
    limb(ax, elbowY, elbowZ, handY, handZ, 0.164, skin);
    part(ax, handY, handZ, 0.177, 0.21, 0.21, ink, 1);
    part(hx + i * 0.29, head, hz, 0.14, 0.205, 0.15, skin, 1);
    part(hx + i * 0.115, head + 0.008, hz + 0.283, 0.058, 0.09, 0.045, ink, 1);
  }
  part(hx, head, hz, 0.624, 0.655, 0.627, skin, 1);
  part(hx, head + 0.105, hz - 0.096, 0.684, 0.59, 0.642, 0x241a30, 1);
  for (let i = -2; i <= 2; i++)
    part(
      hx + i * 0.096,
      head - 0.005 + 0.04 * Math.abs(i),
      hz - 0.336,
      0.185,
      0.275,
      0.21,
      0x2d1d2c,
      1,
    );
  part(hx, head + 0.265, hz, 0.735, 0.38, 0.74, hat, 1);
  part(hx, head + 0.196, hz + 0.21, 0.75, 0.07, 0.68, hat, 1);
  part(hx, head + 0.45, hz, 0.092, 0.06, 0.092, white, 1);
  part(hx, head + 0.235, hz - 0.355, 0.31, 0.065, 0.046, ink);
  if (cop) {
    part(cx, chest, cz - 0.26, 0.45, 0.13, 0.05, gold);
    return;
  }
  for (let i = -1; i <= 1; i += 2) {
    part(hx + i * 0.325, head + 0.02, hz - 0.02, 0.115, 0.256, 0.252, ink, 1);
    part(hx + i * 0.364, head + 0.02, hz - 0.02, 0.09, 0.167, 0.165, gold, 1);
    part(cx + i * 0.215, chest - 0.05, cz - 0.2, 0.085, 0.52, 0.146, ink, 1);
  }
  part(cx, chest - 0.14, cz - 0.267, 0.54, 0.634, 0.32, 0x0c334b, 1);
  part(cx, chest - 0.16, cz - 0.342, 0.482, 0.485, 0.249, 0x057b89, 1);
  part(cx, chest - 0.242, cz - 0.46, 0.373, 0.159, 0.068, 0x10304a);
  part(cx, chest - 0.06, cz - 0.47, 0.147, 0.147, 0.04, gold, 0, 0.785);
  if (profile.gear[3] !== 9) {
    const scarf = palette[profile.gear[3]];
    part(cx, chest + 0.158, cz, 0.7, 0.15, 0.59, scarf, 1);
    for (let n = 0; n < 7; n++)
      part(
        cx - 0.26 - 0.055 * n,
        chest + 0.15 + 0.066 * Math.sin(n + g.tick * 0.29),
        cz - 0.18 - n * 0.109,
        0.165,
        0.064,
        0.24,
        scarf,
        0,
        0.2,
        0,
        0.4,
      );
  }
  if (g.power[3] || g.power[4] > 5 || g.power[0]) {
    const color = g.power[3] ? 0x38ffff : g.power[0] ? 0xff3965 : 0xadff34;
    for (let i = 0; i < 16; i++) {
      const a = i * 0.3927 + g.tick * 0.075;
      part(
        x + 0.76 * Math.cos(a),
        base + 0.25 + (1.64 * ((i + g.tick * 0.17) % 16)) / 16,
        s + 0.68 * Math.sin(a),
        0.095,
        0.12,
        0.09,
        color,
        1,
      );
    }
  }
  if (!quality.reduced && (g.slide || g.power[4] > 5))
    for (let i = 0; i < 12; i++) {
      const f = (i / 12 + g.tick * 0.059) % 1;
      part(
        x + (i % 2 ? 1 : -1) * (0.23 + f * 0.35),
        base + 0.14 + 0.18 * Math.sin(f * 3),
        s - f * 2,
        0.046,
        0.047,
        0.21,
        0xffc444,
      );
    }
}
export function inspector(g: Run) {
  if (g.chase)
    runner(g, g.x * 0.73, -1.54 - 1.97 * (1 - g.chase / 600), 0x254672, true);
  if (g.power[1]) {
    part(g.x, g.y + 1.99, 0, 0.065, 1.53, 0.065, ink);
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4;
      part(
        g.x + 0.58 * Math.sin(a),
        g.y + 2.64,
        0.58 * Math.cos(a),
        1.11,
        0.56,
        1.74,
        j % 2 ? white : 0xef3342,
        1,
        0,
        0,
        -a,
      );
    }
    part(g.x, g.y + 2.91, 0, 0.25, 0.29, 0.25, gold, 1);
  }
}
