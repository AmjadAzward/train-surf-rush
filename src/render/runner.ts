import { profile, palette } from "../game/progress";
import { Run } from "../game/run";
import { part } from "./view";
export function runner(g: Run, x = g.x, s = 0, c = palette[profile.gear[0]]) {
  const h = g.slide ? 0.43 : g.chase > 570 ? 0.76 : 1,
    y = g.y + g.height,
    step = g.jump ? 0.72 : Math.sin(g.tick * 0.34) * 0.75;
  part(x, g.height + 0.06, s, 1, 0.04, 0.78, 0x575063, 1);
  part(x, y + 1.09 * h, s, 0.68, 0.8 * h, 0.43, c, 1);
  part(x, y + 1.1 * h, s - 0.2, 0.48, 0.58 * h, 0.22, 0x174765);
  if (profile.gear[3] !== 9)
    part(x, y + 1.47 * h, s - 0.25, 0.75, 0.16, 0.55, palette[profile.gear[3]]);
  part(x, y + 1.77 * h, s, 0.61, 0.64 * h, 0.6, 0xbb6039, 1);
  part(x, y + 1.94 * h, s - 0.04, 0.71, 0.5 * h, 0.7, 0x281e35, 1);
  part(x, y + 2.1 * h, s, 0.76, 0.32 * h, 0.79, palette[profile.gear[1]], 1);
  for (let i = -1; i <= 1; i += 2) {
    part(
      x + i * 0.12,
      y + 1.77 * h,
      s + 0.286,
      0.064,
      0.084,
      0.06,
      0x211a28,
      1,
    );
    const up = g.power[1] || g.dead;
    part(
      x + i * (up ? 0.52 : 0.39),
      y + (up ? 1.56 : 1) * h,
      s - step * i * 0.27,
      0.19,
      0.68 * h,
      0.22,
      0xbc6038,
      1,
      up ? i * 0.72 : 0,
      step * i,
    );
    part(
      x + i * 0.18,
      y + 0.5 * h,
      s + step * i * 0.34,
      0.235,
      0.78 * h,
      0.3,
      0x1a3150,
      0,
      0,
      -step * i,
    );
    part(
      x + i * 0.18,
      y + 0.2 * h,
      s + step * i * 0.64,
      0.29,
      0.2 * h,
      0.45,
      0xff5426,
    );
  }
}
export function inspector(g: Run) {
  if (g.chase) {
    const s = -Math.min(3, 1.55 + (600 - g.chase) * 0.003);
    part(g.x, 1, s, 0.84, 1.7, 0.6, 0x243450);
    part(g.x, 2, s, 0.7, 0.72, 0.72, 0x884629, 1);
    part(g.x, 2.38, s, 0.95, 0.27, 0.95, 0x192838, 2);
    part(g.x, 2.3, s, 0.94, 0.08, 0.95, 0xffbc32, 2);
  }
  if (g.power[1]) part(g.x, 5.94, 0, 0.06, 1.2, 0.06, 0x343349);
  if (g.power[1]) part(g.x, 6.5, 0, 3, 0.85, 3, 0xff3154, 1);
}
