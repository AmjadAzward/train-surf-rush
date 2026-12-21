import { afterEach, test, expect } from "vitest";
import { Run } from "../src/game/run";
import { loadout, profile } from "../src/game/progress";
import { Ghost, record } from "../src/replay/race";
import { Film } from "../src/replay/film";
import { MotionFrame } from "../src/render/motion";
const initial = structuredClone(profile);
afterEach(() => Object.assign(profile, structuredClone(initial)));
test("restricted boosts stay equipped for future eligible runs only", () => {
  profile.equip = 1;
  profile.boost = 4;
  const tunnel = new Run(1);
  tunnel.depart(3);
  loadout(tunnel);
  expect(tunnel.power[1]).toBe(0);
  expect(record(tunnel).equip).toBe(-1);
  const coast = new Run(1);
  loadout(coast);
  expect(coast.power[1]).toBe(600);
  profile.equip = 3;
  const one = new Run(2);
  one.variant = "One Life";
  loadout(one);
  expect(one.power[3]).toBe(0);
  expect(profile.equip).toBe(3);
});
test("short pickups do not waste active boost time and legacy recordings retain their rules", () => {
  const run = new Run(4);
  const legacy = new Ghost({ ...record(run), rules: undefined });
  for (const g of [run, legacy]) {
    g.d = 47.9;
    g.lastCoin = 23;
    g.last = 1;
    g.fever = 10;
    g.power[0] = 700;
    g.step();
    expect(g.pickupType).toBe(0);
  }
  expect(run.power[0]).toBe(699);
  expect(legacy.power[0]).toBe(480);
});
test("a collision on touchdown never earns a clean landing", () => {
  const g = new Run(11);
  g.d = 31.9;
  g.lastCoin = 15;
  g.rider = 12;
  g.jump = 1;
  g.lane = g.chunk(1).lane;
  g.x = g.lane * 1.75;
  g.lastDodge = 0;
  g.step();
  expect(g.impact).toBe(1);
  expect(g.coins).toBe(0);
  expect(g.landings).toBe(0);
});
test("practice allows a wall run without a pursuit", () => {
  const g = new Run(1);
  g.rider = 1;
  g.variant = "Relax Mode";
  g.depart(3);
  g.lane = 1;
  g.x = 1.75;
  g.act("u");
  g.step();
  expect(g.wall).toBe(48);
  for (let i = 0; i < 2400; i++) g.step();
  expect(g.pursuit).toBe(0);
  expect(g.dead).toBe(false);
});
test("interpolation does not start a trick early and short runs have a highlight", () => {
  const g = new Run(42);
  g.tricks = true;
  g.jump = 42;
  g.act("l");
  expect(new MotionFrame(42).sample(g, 0.4).trick).toBe(0);
  g.step();
  expect(g.trick).toBe(-1);
  const film = new Film();
  film.push(g);
  expect(film.length).toBe(1);
  expect(film.highlight[0].trick).toBe(-1);
});
test("a failed treasure hunt cannot revive beyond the finish", () => {
  const g = new Run(0);
  g.variant = "Treasure Hunt";
  g.dead = true;
  g.d = 1200;
  expect(g.canRevive).toBe(false);
});
