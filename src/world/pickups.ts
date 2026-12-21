import { trailX, boostAt, Chunk, words, zone } from "../game/track";
import { Run } from "../game/run";
import { part } from "../render/view";
const glyphs: Record<string, string> = {
  A: "010101111101101",
  D: "110101101101110",
  E: "111100110100111",
  G: "111100101101111",
  H: "101101111101101",
  I: "111010010010111",
  K: "101101110101101",
  L: "100100100100111",
  N: "101111111111101",
  O: "111101101101111",
  R: "110101110101101",
  S: "111100111001111",
  T: "111010010010010",
  U: "101101101101111",
  V: "101101101101010",
  Y: "101101010010010",
};
import { glow } from "../render/light";
import { curve } from "../render/view";
import { quality } from "../render/quality";
const colors = [0xff1842, 0x13bcff, 0xb058ff, 0x29e6cc, 0x8fff36, 0xff4484];
const gold = 0xffbf00,
  cream = 0xfffcbd;
function boost(k: number, x: number, y: number, s: number, t: number) {
  const c = colors[k];
  part(x, 0.088, s, 0.95, 0.035, 0.65, 0x845b38, 1);
  if (quality.tier > 1) glow(x + curve(s), y, s, 2.8, c);
  for (let i = 0; i < 10; i++) {
    const a = t * 0.04 + i * 0.6283;
    part(
      x + Math.cos(a) * 0.66,
      y + Math.sin(a) * 0.66,
      s,
      0.087,
      0.086,
      0.08,
      i % 2 ? cream : c,
      1,
    );
  }
  switch (k) {
    case 0:
      part(x, y - 0.24, s, 0.74, 0.33, 0.22, c, 1);
      for (let i = -1; i <= 1; i += 2) {
        part(x + i * 0.264, y, s, 0.22, 0.58, 0.2, c);
        part(x + i * 0.264, y + 0.31, s, 0.224, 0.2, 0.21, 0xffffff);
      }
      break;
    case 1:
      part(x, y + 0.17, s, 0.99, 0.55, 0.54, c, 1);
      part(x, y + 0.16, s - 0.04, 0.38, 0.58, 0.56, cream, 1);
      part(x, y - 0.16, s, 0.093, 0.52, 0.11, cream);
      part(x + 0.09, y - 0.4, s, 0.27, 0.105, 0.11, cream);
      break;
    case 2:
      part(x, y, s, 1, 0.95, 0.26, c, 1);
      for (let i = -1; i <= 1; i += 2)
        part(x - 0.21, y, s - 0.16, 0.095, 0.38, 0.06, cream, 0, i * 0.72);
      for (let i = -1; i <= 1; i++)
        part(x + 0.18, y + i * 0.243, s - 0.16, 0.32, 0.084, 0.06, cream);
      for (let i = -1; i <= 1; i += 2)
        part(
          x + 0.18 + i * 0.115,
          y + i * 0.12,
          s - 0.16,
          0.084,
          0.22,
          0.06,
          cream,
        );
      break;
    case 3:
      part(x, y + 0.12, s, 0.82, 0.54, 0.2, 0x06578f);
      part(x, y - 0.076, s, 0.594, 0.594, 0.21, 0x06578f, 0, 0.785);
      for (let i = -1; i <= 1; i += 2) {
        part(
          x + i * 0.18,
          y - 0.175,
          s - 0.13,
          0.104,
          0.55,
          0.08,
          c,
          0,
          -i * 0.785,
        );
        part(x + i * 0.35, y + 0.14, s - 0.13, 0.103, 0.47, 0.08, c);
      }
      part(x, y + 0.33, s - 0.13, 0.8, 0.1, 0.09, c);
      part(x, y + 0.08, s - 0.145, 0.252, 0.252, 0.07, cream, 0, 0.785);
      break;
    case 4:
      part(x, y, s, 0.45, 1.03, 0.32, c, 1, -0.67);
      part(x, y, s - 0.15, 0.064, 0.96, 0.055, 0x167836, 0, -0.67);
      part(x - 0.22, y + 0.084, s, 0.28, 0.54, 0.24, 0x41ed5d, 1, 0.6);
  }
}
export function pickups(c: Chunk, g: Run, d: number) {
  const next = g.chunk(c.i + 1);
  for (let j = 3; j <= 13; j++) {
    const n = c.i * 16 + j,
      s = n * 2 - d;
    if (n <= g.lastCoin || s > 62) continue;
    const station = c.i % 12 === 8 || c.i % 12 === 9;
    const x = trailX(c, next, j),
      t = g.tick;
    const arc =
      next.kind === "gap" || next.kind === "step"
        ? Math.max(0, (j - 10) * 0.32)
        : 0;
    const y =
      1.02 + (j < 8 ? c.high : 0) + arc + 0.09 * Math.sin(t * 0.09 + j * 0.45);
    if (j === 6) {
      part(x, y, s, 0.78, 0.88, 0.16, 0x7a1944);
      part(x, y, s - 0.08, 0.69, 0.79, 0.092, 0xfe296d);
      const word = words[zone(n * 2)],
        glyph =
          glyphs[
            word[
              (g.letters.length +
                Math.max(0, c.i - Math.floor((g.lastCoin + 10) / 16))) %
                word.length
            ]
          ];
      if (s < 30 && glyph)
        for (let l = 0; l < 15; l++)
          if (glyph[l] === "1")
            part(
              x + ((l % 3) - 1) * 0.129,
              y + (0.264 - Math.floor(l / 3) * 0.132),
              s - 0.14,
              0.129,
              0.134,
              0.043,
              cream,
            );
    } else if (boostAt(c.i, j)) boost((c.i + g.seed) % 5, x, y + 0.25, s, t);
    else {
      const pull =
        g.power[0] && Math.abs(g.x - x) < 2.1 + g.radius
          ? Math.max(0, 1 - s / 11) ** 2
          : 0;
      const px = x + (g.x - x) * pull,
        py = y + pull * g.y + Math.sin(pull * Math.PI) * 0.72;
      const a = 0.98 * Math.sin(t * 0.087 + n * 0.51),
        sn = Math.sin(a),
        cs = Math.cos(a);
      part(px, py, s, 0.632, 0.115, 0.632, 0xff8c00, 2, a, Math.PI / 2);
      if (s < 36) {
        part(px, py, s, 0.583, 0.131, 0.583, 0xffdf16, 2, a, Math.PI / 2);
        part(px, py, s, 0.456, 0.148, 0.456, 0xffa400, 2, a, Math.PI / 2);
        part(
          px + sn * 0.083,
          py,
          s - cs * 0.083,
          0.214,
          0.267,
          0.035,
          cream,
          0,
          0.785,
          -0.05,
          -a,
        );
        if (Math.cos(t * 0.087 + n * 0.51) > 0.89) {
          part(px + 0.16, py + 0.2, s - 0.11, 0.034, 0.247, 0.035, 0xffffff);
          part(px + 0.16, py + 0.2, s - 0.11, 0.21, 0.034, 0.035, 0xffffff);
        }
        if (quality.tier > 1) glow(px + curve(s), py, s - 0.24, 0.98, gold);
      }
      if (station) part(2.43, y, s, 0.49, 0.115, 0.49, gold, 2, a, 1.57);
    }
  }
}
export function sparks(g: Run) {
  const impact = (g.tick - g.impact) / 24;
  if (impact < 1 && !quality.reduced)
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4,
        r = 0.5 + impact * (1.5 + i * 0.055);
      part(
        g.x + Math.sin(a) * r,
        1.15 + Math.cos(a) * r - 1.6 * impact * impact,
        -0.54 - impact * 1.4,
        0.096,
        0.27,
        0.08,
        i % 3 ? 0xffc11d : 0xff4423,
        0,
        a + impact * 5,
      );
    }
  const age = (g.tick - g.pickupTick) / 12;
  if (age >= 1 || quality.reduced || quality.tier < 2) return;
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4 + age,
      r = 0.34 + age * (0.55 + i * 0.043),
      w = 0.092 * (1 - age);
    part(
      g.x + Math.cos(a) * r,
      g.height + g.y + 1.16 + Math.sin(a) * r + age * 0.63,
      -0.31 - age * 0.6,
      w,
      w * 1.8,
      w,
      i % 2 ? cream : (colors[g.pickupType] ?? gold),
      0,
      a,
    );
  }
}
