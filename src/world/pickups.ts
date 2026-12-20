import { Chunk, words, zone } from "../game/track";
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
const colors = [0xe62750, 0x13bcff, 0x842aea, 0x58d6b2, 0x5fce21];
export function pickups(c: Chunk, g: Run, d: number) {
  let letter = g.letters.length;
  for (let j = 2; j <= 6; j++) {
    const n = c.i * 8 + j,
      s = n * 4 - d;
    if (n <= g.lastCoin || s > 75) continue;
    const station = c.i % 12 === 8 || c.i % 12 === 9;
    const p = j === 4 && c.i % 3 === 2;
    const x = station ? 1.75 : c.lane * 1.75,
      y = 1.05 + (j < 4 ? c.high : 0) + 0.1 * Math.sin(g.tick * 0.08 + j);
    if (j === 3) {
      part(x, y, s, 0.86, 0.95, 0.2, 0xd32368, 0);
      const word = words[zone(d + s)],
        glyph = glyphs[word[letter++ % word.length]];
      if (s < 28 && glyph)
        for (let l = 0; l < 15; l++)
          if (glyph[l] === "1")
            part(
              x + ((l % 3) - 1) * 0.15,
              y + (0.29 - Math.floor(l / 3) * 0.145),
              s - 0.115,
              0.15,
              0.147,
              0.045,
              0xfff4b4,
            );
    } else if (p) {
      const k = (c.i + g.seed) % 5;
      part(x, y, s, 0.94, 1.05, 0.94, colors[k], 1);
      part(x, y, s - 0.44, 0.52, 0.15, 0.09, 0xffffff);
      part(x, y, s - 0.44, 0.15, 0.55, 0.09, 0xffffff);
    } else {
      const pull =
        g.power[0] && Math.abs(g.x - x) < 2.1 + g.radius
          ? Math.max(0, 1 - s / 8)
          : 0;
      const px = x + (g.x - x) * pull,
        a = g.tick * 0.056 + n * 0.3;
      part(px, y, s, 0.64, 0.15, 0.64, 0xffab00, 2, 0, 1.57, a);
      if (s < 32) part(px, y, s, 0.46, 0.175, 0.46, 0xffec45, 2, 0, 1.57, a);
      if (station) part(2.44, y, s, 0.54, 0.12, 0.54, 0xffc122, 2, 0, 1.57, a);
    }
  }
}
