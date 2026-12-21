import { expect, test } from "vitest";
import { Run } from "../src/game/run";
import { MotionFrame } from "../src/render/motion";
import { Film } from "../src/replay/film";

test("partial frames match movement ticks without consuming inputs or awarding pickups", () => {
  const g = new Run(73),
    pose = new MotionFrame(0);
  const actions = new Map([
    [0, "r"],
    [2, "u"],
    [10, "l"],
    [22, "d"],
    [50, "l"],
    [66, "u"],
  ]);
  for (let i = 0; i < 100; i++) {
    const action = actions.get(i);
    if (action) g.act(action);
    if (i === 70) g.power[1] = 28;
    const before = JSON.stringify(g);
    const start = { x: g.x, y: g.y, d: g.d, lean: g.lean };
    const mid = pose.sample(g, 0.5);
    expect(JSON.stringify(g)).toBe(before);
    g.step();
    for (const k of ["x", "y", "d", "lean"] as const)
      expect(mid[k]).toBeCloseTo((start[k] + g[k]) / 2, 8);
  }
});
test("slow-motion replay blends recorded camera and player positions", () => {
  const film = new Film(),
    g = new Run(12),
    frame = new MotionFrame(0);
  g.cameraHeight = 0.6;
  film.push(g);
  g.step();
  g.x = 0.25;
  g.cameraHeight = 0.8;
  film.push(g);
  const sample = frame.sample(film.at(0), 0.25, film.at(1));
  expect(sample.cameraHeight).toBeCloseTo(0.65);
  expect(sample.x).toBeCloseTo(0.0625);
  expect(sample.tick).toBe(0.25);
});
