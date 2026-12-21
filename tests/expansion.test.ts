import { expect, test, afterEach } from "vitest";
import { Run, bot } from "../src/game/run";
import { Ghost, record, decode, encode } from "../src/replay/race";
import { profile, receipt, shopping, gear } from "../src/game/progress";
import { rainAt } from "../src/game/weather";
import { bankExtras, openBox, dailyGoal } from "../src/ui/passport";
import { validate } from "../server/validate";
const initial = structuredClone(profile);
afterEach(() => Object.assign(profile, structuredClone(initial)));
test("a left-lane jump crosses to the local and rejoins without a teleport", () => {
  const run = new Run(7);
  const path = [];
  let boarded = false;
  while (run.d < 230 && !run.dead) {
    if (run.d < 130) bot(run);
    if (run.d >= 130 && run.d < 136 && run.lane > -1) run.act("l");
    if (run.d >= 137 && !run.hops) run.act("u");
    if (run.d > 150 && run.lane === -1) run.act("r");
    if (run.pending && run.until === run.tick + 7)
      run.log.push(run.tick * 4 + "lrud".indexOf(run.pending));
    const before = run.routeX;
    run.step();
    if (Math.abs(run.routeX - before) > 0.4) throw Error("Abrupt crossing");
    if (run.routeX === -6.4) boarded = true;
    path.push([run.routeX, run.coins, run.y]);
  }
  expect(boarded).toBe(true);
  expect(run.hops).toBe(1);
  expect(run.routeX).toBe(0);
  const ghost = new Ghost(decode(encode(run))!);
  for (const [x, coins, y] of path) {
    ghost.advance();
    if (ghost.routeX !== x || ghost.coins !== coins || ghost.y !== y)
      throw Error("Replay drift at " + ghost.tick);
  }
  while (!run.dead && run.tick < 5000) run.step();
  expect(
    validate({
      race: record(run),
      mode: "endless",
      ticks: run.tick,
      distance: Math.floor(run.d),
      coins: run.coins,
      stage: 1,
      targets: [10000, 3000, 20000],
    })?.score,
  ).toBe(run.score);
});
test("old ghost layouts and tunnel sections do not open the branch", () => {
  for (const distance of [140, 1292]) {
    const run = new Run(7);
    run.expanded = distance > 1000;
    run.d = distance;
    run.x = -1.75;
    run.lane = -1;
    run.act("u");
    run.step();
    expect(run.onBranch).toBe(false);
  }
});
test("fever doubles remote coins for six seconds", () => {
  const run = new Run(33);
  run.charge = 31;
  run.d = 5.9;
  run.step();
  expect(run.fever).toBe(360);
  run.x = 1.75;
  run.lane = 1;
  run.d = 7.9;
  run.step();
  expect(run.coins).toBe(3);
  for (let i = 0; i < 359; i++) run.step();
  expect(run.fever).toBe(0);
});
test("stamp, box and daily rewards cannot be paid twice by reviving", () => {
  const run = new Run(3);
  run.d = 470;
  bankExtras(run, 5);
  expect([profile.stamps, profile.boxes, profile.coins]).toEqual([3, 1, 125]);
  const prev = receipt(run);
  run.d = 601;
  bankExtras(run, 5, prev);
  expect([profile.stamps, profile.boxes, profile.coins]).toEqual([3, 2, 125]);
  openBox();
  openBox();
  const balance = profile.coins;
  expect(openBox()).toBe("");
  expect(profile.coins).toBe(balance);
  expect(balance).toBeGreaterThan(125);
  expect(dailyGoal(6).label).not.toBe(dailyGoal(5).label);
});
test("new skins preserve old slots and upgrade prices", () => {
  profile.coins = 1000;
  shopping(12);
  shopping(13);
  shopping(14);
  shopping(gear.length);
  expect(profile.gear).toEqual([12, 3, 14, 9]);
  expect(profile.duration).toBe(1);
  expect(profile.coins).toBe(775);
});
test("monsoons stay outdoors and vary with seed", () => {
  expect(rainAt(12, 1300)).toBe(0);
  expect(rainAt(12, 1715)).toBe(1);
  expect(
    new Set(Array.from({ length: 12 }, (_, i) => rainAt(i, 170))).size,
  ).toBeGreaterThan(1);
});
test("station roof path lands on the canopy and returns before the next crossing", () => {
  const g = new Run(23);
  g.d = 241;
  g.lane = 1;
  g.x = 1.75;
  g.last = 7;
  g.lastCoin = 120;
  g.act("u");
  g.step();
  expect(g.onBranch).toBe(true);
  expect(g.rooftop).toBe(true);
  g.act("l");
  while (g.d < 265) g.step();
  expect(g.height).toBeCloseTo(4.23);
  expect(g.routeX).toBe(6);
  expect(g.coins).toBeGreaterThan(0);
  while (g.d < 315) g.step();
  expect(g.routeX).toBe(0);
  expect(g.onBranch).toBe(false);
  expect(g.chase).toBe(0);
});
test("close calls chain for seven seconds and clear on impact", () => {
  const g = new Run(1);
  function dodge(i: number, hit = false) {
    const c = g.chunk(i);
    c.kind = "cargo";
    c.lane = 0;
    c.double = false;
    g.lane = hit ? 0 : 1;
    g.x = g.lane * 1.75;
    g.lastDodge = g.tick;
    g.d = i * 32 - 0.05;
    g.step();
  }
  dodge(1);
  dodge(2);
  expect(g.combo).toBe(2);
  expect(g.charge).toBe(16);
  expect(g.coins).toBe(2);
  g.tick += 421;
  dodge(3);
  expect(g.combo).toBe(1);
  dodge(4, true);
  expect(g.combo).toBe(0);
});
