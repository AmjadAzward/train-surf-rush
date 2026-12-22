import type { Run } from "../game/run";
import { part } from "./view";
import { quality } from "./quality";

export function deck(g: Run, x: number, s: number) {
  const y = g.height + g.y + 0.09,
    color = g.board === 1 ? 0x04cbbb : 0xec567b;
  part(x, y, s, 0.68, 0.125, 1.54, 0x172b4c, 1);
  part(x, y + 0.056, s, 0.67, 0.089, 1.48, color, 1);
  for (const side of [-1, 1]) {
    part(
      x,
      y + 0.067,
      s + side * 0.65,
      0.59,
      0.095,
      0.44,
      color,
      1,
      0,
      -side * 0.23,
    );
    part(x + side * 0.22, y + 0.12, s, 0.052, 0.025, 1.18, 0xffecaa);
  }
  part(x, y + 0.092, s - 0.79, 0.34, 0.05, 0.066, 0xffbd34);
}

export function companion(g: Run, x: number) {
  if (!g.pet || g.dead) return;
  const t = quality.reduced ? 0 : g.tick * 0.22,
    side = g.routeX + Math.max(-1.9, Math.min(1.9, g.x * 0.64 + 0.82));
  const ink = 0x22233b;
  if (g.pet === 1) {
    x = Math.max(g.routeX - 1.34, Math.min(g.routeX + 2, x));
    const y = g.height + 1.82 + 0.1 * Math.sin(t * 0.3) + g.flight * 0.8;
    part(x - 0.95, y, -0.44, 0.33, 0.36, 0.57, 0x0c997f, 1);
    part(x - 0.95, y + 0.19, -0.28, 0.34, 0.33, 0.35, 0xfc5637, 1);
    part(x - 0.95, y + 0.18, -0.085, 0.13, 0.16, 0.16, 0xffbd32, 1);
    part(x - 0.95, y - 0.09, -0.8, 0.18, 0.11, 0.53, 0x1652ae, 1, 0, -0.26);
    for (const k of [-1, 1]) {
      const a = Math.sin(t) * 0.84;
      part(
        x - 0.95 + k * 0.29,
        y + 0.22 * Math.sin(a),
        -0.47,
        0.55,
        0.095,
        0.34,
        0x339adc,
        1,
        k * a,
      );
      part(x - 0.95 + k * 0.14, y + 0.22, -0.235, 0.045, 0.056, 0.062, ink, 1);
    }
  } else {
    const y = g.height + g.y + 0.33 + 0.06 * Math.abs(Math.sin(t)),
      fur = 0xc27c42;
    part(side, y, -0.69, 0.41, 0.43, 0.69, fur, 1);
    part(side, y + 0.19, -0.39, 0.49, 0.47, 0.44, 0xeab471, 1);
    part(side, y + 0.073, -0.51, 0.46, 0.09, 0.4, 0xf33249, 2);
    part(
      side,
      y + 0.16,
      -1.04,
      0.095,
      0.44,
      0.11,
      0xf4cf98,
      1,
      0.55 * Math.sin(t),
      -0.45,
    );
    for (const k of [-1, 1]) {
      part(side + k * 0.22, y + 0.25, -0.44, 0.17, 0.29, 0.24, 0x693724, 1);
      for (const end of [-1, 1])
        part(
          side + k * 0.125,
          y - 0.19,
          -0.69 + end * 0.21,
          0.133,
          0.32,
          0.15,
          fur,
          1,
          0,
          k * end * 0.72 * Math.sin(t),
        );
    }
  }
}
