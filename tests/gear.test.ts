import { expect, test, afterEach } from "vitest";
import {
  profile,
  reward,
  receipt,
  mastered,
  boardUnlocked,
} from "../src/game/progress";
import { Run } from "../src/game/run";
import { Ghost, record, validRoute } from "../src/replay/race";
import { parseSave } from "../src/core/transfer";
const initial = structuredClone(profile);
afterEach(() => Object.assign(profile, structuredClone(initial)));
test("mastery credits each metre once, even after a revive", () => {
  const g = new Run(12);
  g.rider = 12;
  g.depart(4);
  g.d += 500;
  reward(g);
  expect(boardUnlocked(2)).toBe(true);
  expect(mastered(12)).toBe(false);
  const old = receipt(g);
  g.d += 1000;
  reward(g, old);
  expect(profile.mastery).toEqual([0, 0, 0, 1500]);
  expect(mastered(12)).toBe(true);
});
test("board movement replays and unsupported IDs fail", () => {
  const g = new Run(12);
  g.board = 1;
  g.act("r");
  g.log = [1];
  g.step();
  const ghost = new Ghost(record(g));
  ghost.advance();
  expect(ghost.x).toBe(0.32);
  expect(ghost.x).toBe(g.x);
  expect(validRoute({ ...record(g), board: 3 })).toBe(false);
});
test("golden train pays five only on eligible branches", () => {
  const g = new Run(2);
  g.adventure = true;
  g.d = 103.9;
  g.last = 3;
  g.lastCoin = 51;
  g.branchStart = 0;
  g.hopAt = 74;
  expect(g.golden).toBe(true);
  g.step();
  expect(g.coins).toBe(5);
  g.d = 1152;
  expect(g.golden).toBe(false);
  g.d = 104;
  g.rules = 2;
  expect(g.golden).toBe(false);
});
test("stunt board doubles landing reward", () => {
  function jump(board: number) {
    const g = new Run(12);
    g.board = board;
    g.tricks = true;
    g.act("u");
    for (let i = 0; i < 50; i++) {
      if (i === 9) g.act("u");
      g.step();
    }
    return g.coins;
  }
  expect(jump(2) - jump(0)).toBe(3);
});
test("pre-gear saves import with no active upgrades", () => {
  const data = JSON.parse(
    JSON.stringify({
      profile,
      format: "island-1",
      daily: "",
      personal: "",
      date: 1,
    }),
  );
  for (const k of ["board", "pet", "mastery", "masterKit"])
    delete data.profile[k];
  expect(parseSave(data)).toEqual(initial);
});
