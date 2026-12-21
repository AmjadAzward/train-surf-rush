import { test, expect, afterEach } from "vitest";
import { Run } from "../src/game/run";
import { profile, receipt } from "../src/game/progress";
import { bankExtras } from "../src/ui/passport";
import { Ghost, record } from "../src/replay/race";
import { parseSave } from "../src/core/transfer";

const original = structuredClone(profile);
afterEach(() => Object.assign(profile, structuredClone(original)));
test("a trip tracks only distance from departure, including in replays", () => {
  const run = new Run(123);
  run.rider = 0;
  run.depart(5);
  expect(run.score).toBe(0);
  bankExtras(run, null);
  expect(profile.coins).toBe(0);
  const ghost = new Ghost(record(run));
  for (let i = 0; i < 60; i++) {
    run.step();
    ghost.advance();
  }
  expect(ghost.d).toBe(run.d);
  expect(ghost.metres).toBe(run.metres);
  expect(run.metres).toBeLessThan(16);
});
test("milestones and weekly trophy cannot pay twice after revival", () => {
  const run = new Run();
  run.d = 10000;
  bankExtras(run, null);
  expect(profile.medalMask).toBe(7);
  expect(profile.trophies).toBe(1);
  const before = structuredClone(profile);
  bankExtras(run, null, receipt(run));
  expect(profile).toEqual(before);
});
test("invalid runner equipment is rejected before import", () => {
  const data = {
    format: "island-1",
    profile: structuredClone(profile),
    daily: "",
    personal: "",
    date: 1,
  };
  expect(parseSave(data)).toEqual(profile);
  data.profile.gear[0] = 6;
  expect(() => parseSave(data)).toThrow();
});
test("a jump in the outer lane enters a tunnel wall run", () => {
  const run = new Run();
  run.rider = 1;
  run.depart(3);
  run.act("l");
  for (let i = 0; i < 20; i++) run.step();
  run.act("u");
  run.step();
  expect(run.wall).toBeGreaterThan(0);
});
