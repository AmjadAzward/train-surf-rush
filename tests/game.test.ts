import { expect, test } from "vitest";
import { Run } from "../src/game/run";
import { random, safe, blocked, trailX } from "../src/game/track";
import { mission, profile } from "../src/game/progress";
import { Ghost, record, encode, decode, day } from "../src/replay/race";
import { validate } from "../server/validate";
import { reward, receipt } from "../src/game/progress";

test("seed stream repeats", () => {
  const a = random(99),
    b = random(99);
  for (let i = 0; i < 100; i++) expect(a()).toEqual(b());
});
test("a playable route across two laps at rising speeds", () => {
  for (let seed = 0; seed < 32; seed++) {
    const g = new Run(seed);
    while (g.d < 4700 && !g.dead) {
      const c = g.chunk(Math.floor(g.d / 32) + 1);
      if (c.at - g.d < g.speed * 0.32) {
        if (!safe(c)) throw Error("Invalid section");
        if (c.kind === "cargo") {
          const lane = c.lane === -1 ? 1 : -1;
          if (g.lane !== lane) g.act(g.lane < lane ? "r" : "l");
        } else g.act(["rock", "step", "gap"].includes(c.kind) ? "u" : "d");
      }
      g.step();
      if (g.chase) throw Error("Unsafe section " + seed + " " + c.i);
    }
    expect(g.dead).toBe(false);
  }
});
test("recorded actions reproduce physics", () => {
  const run = new Run(23);
  for (let i = 0; i < 700 && !run.dead; i++) {
    if (i % 71 === 0) {
      const a = i % 4;
      run.log.push(i * 4 + a);
      run.act("lrud"[a]);
    }
    run.step();
  }
  const ghost = new Ghost(decode(encode(run))!);
  for (let i = 0; i < run.tick; i++) ghost.advance();
  expect([ghost.score, ghost.x, ghost.dead, ghost.coins]).toEqual([
    run.score,
    run.x,
    run.dead,
    run.coins,
  ]);
});
test("server validates full run and rejects changed scores, date and distance", () => {
  const g = new Run(day());
  g.steer(0.5);
  g.step();
  g.steer(0);
  while (!g.dead && g.tick < 4000) g.step();
  const body = {
    ticks: g.tick,
    stage: 1,
    mode: "daily",
    date: day(),
    race: record(g),
    targets: [1000, 300, 20000],
    coins: g.coins,
    distance: Math.floor(g.d),
  };
  expect(validate(body)?.score).toBe(g.score);
  expect(validate({ ...body, distance: 99999 })).toBeNull();
  expect(validate({ ...body, date: day() - 1 })).toBeNull();
  body.race.score++;
  expect(validate(body)).toBeNull();
});
test("mission thresholds scale after completion", () => {
  const g = new Run(5);
  g.coins = 10;
  expect(mission(g, 0)).toBe(true);
  profile.missions[0]++;
  expect(mission(g, 0)).toBe(false);
  profile.missions[0]--;
});
test("revival preserves stage progress and pays only newly earned coins", () => {
  const g = new Run(12);
  g.coins = 8;
  const balance = profile.coins,
    runs = profile.runs;
  reward(g);
  const paid = receipt(g);
  g.coins += 3;
  reward(g, paid);
  expect(profile.coins).toBe(balance + 11);
  expect(profile.runs).toBe(runs + 1);
});
test("down input cancels a jump into a slide and replay agrees", () => {
  const g = new Run(42);
  g.log = [2, 16 * 4 + 3];
  g.act("u");
  for (let i = 0; i < 16; i++) g.step();
  expect(g.y).toBeGreaterThan(1);
  g.act("d");
  for (let i = 0; i < 7; i++) g.step();
  const ghost = new Ghost(record(g));
  for (let i = 0; i < g.tick; i++) ghost.advance();
  expect(g.y).toBe(0);
  expect(g.slide).toBeGreaterThan(0);
  expect(ghost.y).toBe(g.y);
  expect(ghost.slide).toBe(g.slide);
});
test("the double score bonus stays earned when the timer runs out", () => {
  const g = new Run(4);
  g.power[2] = 16;
  for (let i = 0; i < 15; i++) g.step();
  const before = g.score;
  g.step();
  expect(g.score).toBeGreaterThanOrEqual(before);
  expect(g.score).toBeGreaterThan(g.d);
});
test("the final coin always guides the runner to an open cargo lane", () => {
  for (let seed = 0; seed < 32; seed++) {
    const g = new Run(seed);
    for (let i = 0; i < 175; i++) {
      const c = g.chunk(i),
        next = g.chunk(i + 1);
      if (next.kind === "cargo")
        expect(blocked(next, trailX(c, next, 13))).toBe(false);
    }
  }
});
test("a complete trail pays five extra coins only once", () => {
  const g = new Run(12);
  while (g.d < 26) g.step();
  expect(g.perfect).toBe(1);
  expect(g.coins).toBe(15);
  for (let i = 0; i < 8; i++) g.step();
  expect(g.coins).toBe(15);
  const miss = new Run(12);
  miss.act("l");
  while (miss.d < 26) miss.step();
  expect(miss.perfect).toBe(0);
});

test("raised carriage contact follows both roof edges", () => {
  const g = new Run(334);
  let i = 3;
  while (i < 200 && !g.chunk(i).high) i++;
  expect(i).toBeLessThan(200);
  for (const [offset, expected] of [
    [-0.01, 0],
    [0, 0.85],
    [15.99, 0.85],
    [16, 0],
    [17, 0],
  ]) {
    g.d = i * 32 + offset - 0.25;
    g.speed = 15;
    g.step();
    expect(g.height).toBe(expected);
  }
});

test("umbrella pickups leave full landing clearance before every tunnel", () => {
  for (let lap = 0; lap < 3; lap++) {
    const portal = lap * 2304 + 1152;
    for (let i = lap * 72 + 1; i < (lap + 1) * 72; i += 3) {
      const pickup = i * 32 + 16;
      const unsafe = pickup + 360 >= portal - 16 && pickup < portal + 384;
      for (let seed = 0; seed < 5; seed++) {
        const g = new Run(seed);
        g.duration = 4;
        g.d = pickup - 0.5;
        g.speed = 30;
        g.lastCoin = pickup / 2 - 1;
        g.lane = trailX(g.chunk(i), g.chunk(i + 1), 8) / 1.75;
        g.x = g.lane * 1.75;
        g.step();
        const original = (i + seed) % 5;
        const expected = unsafe && original === 1 ? 3 : original;
        expect(g.pickupType).toBe(expected);
        expect(g.power[expected]).toBe(720);
      }
    }
  }
});
