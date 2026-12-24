import { it, expect } from "vitest";
import { Run } from "../src/game/run";
import { Rival } from "../src/game/rival";
import { Ghost, record } from "../src/replay/race";
import { MotionFrame } from "../src/render/motion";
function at(d: number, lane: number) {
  const g = new Run(11);
  g.d = d;
  g.x = lane * 1.75;
  g.lane = lane;
  g.adventure = g.tricks = true;
  g.last = Math.floor(d / 32);
  g.lastCoin = Math.floor(d / 2);
  return g;
}
it("chooses a fork at 48 m and restores the main route at 224 m", () => {
  for (const side of [-1, 0, 1]) {
    const g = at(47.9, side);
    g.step();
    expect(g.fork).toBe(side);
    g.d = 105;
    expect(new MotionFrame(0).sample(g, 0.5).path).toBe(side);
    g.d = 224;
    expect(g.path).toBe(0);
  }
  const old = at(47.9, 1);
  old.rules = 3;
  old.step();
  expect(old.fork).toBe(0);
  const tunnel = at(1152 + 47.9, -1);
  tunnel.step();
  expect(tunnel.fork).toBe(0);
});
it("transfers both ways without snapping to the main roof", () => {
  const g = at(142, -1);
  g.act("u");
  g.step();
  while (g.d < 162) g.step();
  expect(g.routeX).toBe(-6.4);
  g.x = 1.75;
  g.lane = 1;
  g.act("u");
  g.step();
  expect(g.returnAt).toBeGreaterThanOrEqual(162);
  while (g.onBranch) {
    const prev = g.routeX;
    g.step();
    expect(Math.abs(prev - g.routeX)).toBeLessThan(0.26);
  }
  expect(g.d).toBeLessThan(177);
  const second = at(169, -1);
  second.act("u");
  second.step();
  expect(second.onBranch).toBe(true);
  const old = at(169, -1);
  old.rules = 3;
  old.act("u");
  old.step();
  expect(old.onBranch).toBe(false);
});
it("runs the opponent independently for one section", () => {
  for (let i = 1; i <= 15; i++) {
    const r = new Rival(i);
    for (let k = 0; k < 1700 && !r.outcome; k++) r.advance();
    expect(r.impact).toBeLessThan(0);
    expect(r.score).toBeGreaterThan(0);
    expect(r.outcome).toBe("complete");
  }
});
it("replays recorded fork decisions", () => {
  const g = new Run(23);
  g.adventure = true;
  g.variant = "Relax Mode";
  g.log = [0];
  g.act("l");
  const ghost = new Ghost(record(g));
  for (let i = 0; i < 670; i++) {
    g.step();
    ghost.advance();
  }
  expect(ghost.fork).toBe(-1);
  expect(ghost.coins).toBe(g.coins);
});

import { awardWin } from "../src/game/rival";
it("compares scores at matching distances across all divisions", () => {
  for (const tier of [0, 1, 2]) {
    const r = new Rival(24, tier);
    for (let i = 0; i < 1700 && !r.outcome; i++) r.advance();
    expect(r.outcome).toBe("complete");
    expect(r.scoreAt(0)).toBe(0);
    expect(r.scoreAt(180)).toBeLessThan(r.score);
    expect(r.scoreAt(r.metres)).toBe(r.score);
  }
});
it("awards each medal once", () => {
  const wallet = { rivalWins: 0, coins: 0 };
  for (const tier of [2, 0, 1]) {
    expect(awardWin(wallet, tier)).toBe([25, 50, 100][tier]);
    expect(awardWin(wallet, tier)).toBe(0);
  }
  expect(wallet).toEqual({ rivalWins: 7, coins: 175 });
});
