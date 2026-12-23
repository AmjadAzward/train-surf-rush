import { headwear, outfit } from "./outfits";
import { profile, palette } from "../game/progress";
import { Run } from "../game/run";
import { part } from "./view";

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
    6,
    0,
    -Math.atan2(Z - z, Y - y),
  );
}
export function runner(
  g: Run,
  x = g.x,
  s = 0,
  c = g.outfit
    ? ([0x151f57, 0x772059, 0x145349, 0x28243b][g.rider === 12 ? 3 : g.rider] ??
      0x151f57)
    : profile.champion
      ? 0x008882
      : palette[g.rider >= 0 ? g.rider : profile.gear[0]],
  cop = false,
) {
  const style = g.rider >= 0 ? g.rider : profile.gear[0];
  // Longer strides as speed builds, with continuous phase at every boost.
  const riding = !cop && g.board && !g.flight && !g.wall;
  const phase = g.metres * 0.74 + g.tick * 0.03,
    beat = Math.sin(phase),
    air = !cop && g.y > 0,
    glide = !cop && g.power[1] > 0,
    slide = cop ? 0 : Math.min(1, (43 - g.slide) / 5, g.slide / 5),
    lean = cop
      ? 0
      : g.wall
        ? -g.wallSide * 1.35 * Math.sin((g.wall * Math.PI) / 48)
        : g.lean,
    // Bank into transfers, compress on contact and extend the arms for balance.
    crossing =
      cop || !g.onBranch
        ? 0
        : Math.sin(Math.PI * g.crossing) *
          (g.rooftop ? 1 : -1) *
          (g.d - g.hopAt < 16 ? 1 : -1),
    balance = glide || slide ? 0 : crossing * 0.28 + lean * 0.19,
    bob =
      air || slide
        ? 0
        : riding
          ? 0.018 * Math.sin(phase * 0.45)
          : 0.046 * beat * beat,
    stumble =
      !cop && g.chase > 567 ? Math.sin(((600 - g.chase) * Math.PI) / 33) : 0,
    base = cop ? g.roofAt(g.d + s) : g.height + g.y + (riding ? 0.195 : 0),
    landing = cop
      ? 0
      : Math.sin(Math.min(1, Math.max(0, (g.tick - g.landed) / 10)) * Math.PI),
    hip = base + 1.03 - 0.13 * landing + bob - 0.75 * slide - 0.22 * stumble,
    chest = hip + 0.46 - 0.26 * slide,
    cx = x + balance + (riding ? 0 : 0.023 * beat),
    cz = s + 0.11 + 0.08 * landing - 0.55 * slide + 0.27 * stumble,
    head = chest + 0.495 - 0.245 * slide,
    hx = cx + lean * 0.08,
    hz = cz + 0.08 - 0.32 * slide,
    hat = cop ? ink : palette[profile.gear[1]];
  if (cop) part(x, base + 0.055, s, 1.08, 0.026, 0.81, 0x73665b, 1);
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
    -balance * 1.26,
    -0.23 + slide * 1.2,
  );
  part(
    cx,
    chest + 0.13,
    cz - 0.08,
    0.72,
    0.27,
    0.6,
    cop ? 0x10203a : style === 0 ? 0x174485 : style === 1 ? 0xca2163 : 0x086a65,
    1,
  );
  for (let i = -1; i <= 1; i += 2) {
    const stride = riding ? i * 0.58 : i * beat,
      fold = riding ? 0 : Math.max(0, i * Math.cos(phase)),
      lx = x + i * 0.155;
    const thigh = slide
      ? 1.36
      : air
        ? i > 0
          ? 1.33
          : 0.15
        : 0.24 + 0.82 * stride;
    let kneeY = hip - 0.49 * Math.cos(thigh),
      kneeZ = s + 0.49 * Math.sin(thigh);
    const shin = slide
      ? 1.25
      : air
        ? i > 0
          ? -0.23
          : -1.25
        : thigh - 0.37 - fold * 1.18;
    let ankleY = Math.max(base + 0.135, kneeY - 0.49 * Math.cos(shin)),
      ankleZ = kneeZ + 0.49 * Math.sin(shin);
    if (!air && !slide) {
      // Solve both leg segments from the shoe position during stance and recovery.
      ankleY = base + 0.135 + 0.44 * fold * fold;
      ankleZ = s + 0.415 * stride - 0.22 * fold;
      const dy = hip - ankleY,
        dz = ankleZ - s;
      const reach = Math.hypot(dy, dz);
      const flex =
        Math.sqrt(Math.max(0, 0.515 ** 2 - reach ** 2 * 0.25)) / reach;
      kneeY = (hip + ankleY) * 0.5 + dz * flex;
      kneeZ = (s + ankleZ) * 0.5 + dy * flex;
    }
    limb(lx, hip, s, kneeY, kneeZ, 0.244, ink);
    limb(lx, kneeY, kneeZ, ankleY, ankleZ, 0.19, 0x233b60);
    part(lx, kneeY, kneeZ, 0.217, 0.215, 0.222, ink, 1);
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
      reach = Math.min(1, Math.abs(crossing) + (riding ? 0.42 : 0)),
      wristX = ax + i * 0.37 * reach,
      swing =
        profile.champion && !cop && g.onBranch && air
          ? 0.9
          : air
            ? -i * (0.62 + 0.28 * g.y)
            : -stride * 0.98,
      elbowY =
        chest +
        reach * 0.15 +
        (glide ? 0.18 : slide ? -0.12 : -0.28 * Math.cos(swing)),
      elbowZ = cz + 0.325 * Math.sin(swing) - 0.12,
      handY = elbowY + (glide ? 0.29 : slide ? 0.08 : 0.03 + 0.18 * swing),
      handZ = elbowZ + (glide ? 0.1 : 0.26);
    const shoulderZ = cz - 0.086 * stride * (1 - slide);
    part(ax, chest, shoulderZ, 0.215, 0.224, 0.237, c, 1);
    limb(ax, chest, shoulderZ, elbowY, elbowZ, 0.22, c);
    part(ax, elbowY, elbowZ, 0.154, 0.16, 0.16, skin, 1);
    if (reach) {
      const dx = wristX - ax,
        dy = handY - elbowY,
        dz = handZ - elbowZ;
      part(
        (ax + wristX) / 2,
        (elbowY + handY) / 2,
        (elbowZ + handZ) / 2,
        0.164,
        Math.hypot(dx, dy, dz) + 0.1,
        0.164,
        skin,
        6,
        -Math.atan2(dx, Math.hypot(dy, dz)),
        -Math.atan2(dz, dy),
      );
    } else limb(ax, elbowY, elbowZ, handY, handZ, 0.164, skin);
    part(wristX, handY, handZ, 0.177, 0.21, 0.21, ink, 1);
  }
  part(
    (cx + hx) / 2,
    chest + 0.295,
    (cz + hz) / 2,
    0.224,
    0.34,
    0.23,
    skin,
    1,
    0,
    slide * 0.9,
  );
  // Keep hair, face and interchangeable headwear in the same local frame.
  const face: typeof part = (px, py, pz, w, h, d, c, k, r, a, t) => {
    part(
      hx + (px - hx) * 0.64,
      head + (py - head) * 0.68,
      hz + (pz - hz) * 0.68,
      w * 0.64,
      h * 0.68,
      d * 0.68,
      c,
      k,
      r,
      a,
      t,
    );
  };
  for (const i of [-1, 1]) {
    face(hx + i * 0.29, head, hz, 0.14, 0.205, 0.15, skin, 1);
  }
  for (const side of [-1, 1]) {
    const blink = g.tick % 212 < 5;
    face(
      hx + side * 0.113,
      head + 0.009,
      hz + 0.279,
      0.095,
      blink ? 0.013 : 0.063,
      0.044,
      white,
      1,
    );
    face(
      hx + side * 0.113,
      head + 0.009,
      hz + 0.302,
      0.047,
      blink ? 0.013 : 0.051,
      0.025,
      ink,
      1,
    );
    face(
      hx + side * 0.115,
      head + 0.077,
      hz + 0.286,
      0.122,
      0.023,
      0.024,
      0x331b18,
      1,
      side * 0.1,
    );
  }
  face(hx, head - 0.132, hz + 0.047, 0.493, 0.398, 0.495, skin, 1);
  face(hx, head - 0.049, hz + 0.305, 0.091, 0.16, 0.095, skin, 1);
  face(hx, head - 0.162, hz + 0.292, 0.171, 0.023, 0.027, 0x763833, 1);
  face(hx, head, hz, 0.624, 0.655, 0.627, skin, 1);
  face(hx, head + 0.105, hz - 0.096, 0.684, 0.59, 0.642, 0x241a30, 1);
  for (let i = -2; i <= 2; i++)
    face(
      hx + i * 0.096,
      head - 0.005 + 0.04 * Math.abs(i),
      hz - 0.336,
      0.185,
      0.275,
      0.21,
      0x2d1d2c,
      1,
    );
  face(hx, head - 0.045, hz + 0.304, 0.072, 0.105, 0.063, skin, 1);
  face(hx, head - 0.145, hz + 0.277, 0.122, 0.023, 0.027, 0x703223, 1);
  if (cop) {
    face(hx, head + 0.27, hz, 0.74, 0.26, 0.76, ink, 2);
    face(hx, head + 0.162, hz, 0.752, 0.063, 0.778, gold, 2);
    face(hx, head + 0.14, hz + 0.247, 0.71, 0.06, 0.72, ink, 1);
    part(cx, chest, cz - 0.26, 0.45, 0.13, 0.05, gold);
    return;
  }
  // Sleeve hems and fabric folds move with torso twist and stride.
  for (const side of [-1, 1]) {
    part(
      cx + side * 0.315,
      chest + 0.029,
      cz - 0.052,
      0.16,
      0.14,
      0.39,
      c,
      1,
      -lean * 0.28,
    );
    part(
      cx + side * 0.27,
      chest - 0.27,
      cz - 0.147,
      0.067,
      0.215,
      0.057,
      style === 12 ? 0x45ffcc : gold,
      1,
      side * 0.18 - lean * 0.17,
    );
    face(
      hx + side * 0.125,
      head + 0.028,
      hz + 0.325,
      0.016,
      0.016,
      0.013,
      white,
      1,
    );
  }
  part(cx, chest + 0.16, cz - 0.183, 0.39, 0.09, 0.17, white, 1, -lean * 0.24);
  headwear(hx, head, hz, g.tick, hat, style, face);
  if (!g.outfit || cop) outfit(style, cx, chest, cz, x, hip, s, lean, beat);
  if (g.outfit && !cop) {
    const trim =
      g.rider === 1
        ? 0xff98d4
        : g.rider === 2
          ? 0x78f8bb
          : g.rider === 12
            ? 0xff7644
            : gold;
    part(cx, chest + 0.06, cz - 0.374, 0.145, 0.145, 0.057, trim, 0, 0.785);
    part(cx, chest - 0.23, cz - 0.245, 0.46, 0.056, 0.085, trim);
    for (const k of [-1, 1]) {
      part(
        cx + k * 0.202,
        chest + 0.02,
        cz - 0.257,
        0.098,
        0.58,
        0.035,
        trim,
        0,
        k * 0.31,
      );
      part(cx + k * 0.32, chest + 0.16, cz, 0.19, 0.105, 0.38, trim, 1);
      part(x + k * 0.16, hip - 0.045, s - 0.21, 0.215, 0.065, 0.044, trim);
    }
  } else if (profile.champion && !cop) {
    for (const side of [-1, 1]) {
      part(
        cx + side * 0.133,
        chest,
        cz - 0.246,
        0.328,
        0.07,
        0.039,
        gold,
        0,
        side * 0.52,
      );
      part(cx + side * 0.32, chest + 0.16, cz, 0.19, 0.075, 0.38, gold, 1);
    }
  }
  if (profile.gear[3] !== 9) {
    const scarf = palette[profile.gear[3]];
    part(cx, chest + 0.158, cz, 0.7, 0.15, 0.59, scarf, 1);
    for (let n = 0; n < 7; n++)
      part(
        cx - 0.26 - 0.055 * n + n * 0.021 * Math.sin(g.tick * 0.19 - n * 0.45),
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
}
// Short wheelbase patrol bike, trailing the player during the timed escape.
function patrol(g: Run) {
  const approach = Math.max(0, 1 - Math.min(480 - g.pursuit, g.pursuit) / 46);
  const x = g.x * 0.48 + 1.04 * Math.sin(g.tick * 0.029),
    s = -2.86 + 0.44 * Math.sin(g.tick * 0.035) - approach * 3,
    y = g.roofAt(g.d + s);
  for (const side of [-1, 1]) {
    const z = s + side * 0.68;
    part(x, y + 0.34, z, 0.69, 0.22, 0.69, 0x111723, 2, Math.PI / 2);
    part(x, y + 0.34, z, 0.42, 0.25, 0.42, 0x8398a9, 2, Math.PI / 2);
    part(
      x + side * 0.25,
      y + 0.78,
      s + 0.04,
      0.17,
      0.72,
      0.24,
      ink,
      1,
      0,
      0.42,
    );
    part(x + side * 0.26, y + 0.49, s + 0.15, 0.2, 0.16, 0.42, ink, 1);
    limb(
      x + side * 0.28,
      y + 1.42,
      s + 0.12,
      y + 1.14,
      s + 0.59,
      0.16,
      0x294a78,
    );
    part(
      x + side * 0.26,
      y + 0.94,
      s - 0.42,
      0.19,
      0.13,
      0.18,
      side < 0 ? 0x399cff : 0xf64438,
      1,
    );
  }
  part(x, y + 0.64, s, 0.53, 0.52, 1.26, 0x294975, 1);
  part(x, y + 0.91, s - 0.14, 0.5, 0.17, 0.91, ink, 1);
  part(x, y + 0.73, s - 0.68, 0.38, 0.14, 0.12, 0xff3823);
  part(x, y + 1.12, s + 0.59, 0.82, 0.08, 0.11, ink);
  part(x, y + 1.26, s + 0.05, 0.69, 0.79, 0.48, 0x264776, 1, 0, 0.26);
  part(x, y + 1.36, s - 0.16, 0.56, 0.09, 0.05, 0xffd752);
  part(x, y + 1.8, s + 0.19, 0.55, 0.54, 0.56, ink, 1);
  part(x, y + 1.86, s + 0.18, 0.57, 0.09, 0.58, white, 1);
}
export function inspector(g: Run) {
  if (g.pursuit && g.adventure && !g.onBranch) patrol(g);
  else if ((g.chase || g.pursuit) && !g.onBranch)
    runner(
      g,
      g.routeX + g.x * 0.73,
      g.pursuit
        ? -1.58 - 0.54 * Math.sin(g.d * 0.28)
        : -1.54 - 1.97 * (1 - g.chase / 600),
      0x254672,
      true,
    );
  if (g.power[1]) {
    part(g.x + g.routeX, g.height + g.y + 1.99, 0, 0.065, 1.53, 0.065, ink);
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4;
      part(
        g.x + g.routeX + 0.58 * Math.sin(a),
        g.height + g.y + 2.64,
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
    part(g.x + g.routeX, g.height + g.y + 2.91, 0, 0.25, 0.29, 0.25, gold, 1);
  }
}
