import { test, expect, afterEach } from "vitest";
import { Run } from "../src/game/run";
import { profile, receipt } from "../src/game/progress";
import { Ghost, cupSeed, record } from "../src/replay/race";
import { spin, festival, bankExtras } from "../src/ui/passport";
import { validate } from "../server/validate";
const initial = structuredClone(profile);
afterEach(() => Object.assign(profile, structuredClone(initial)));
test("cup gear and one manual activation replay identically", () => {
  const g = new Run(cupSeed());
  g.adventure = true;
  g.rider = 0;
  expect(g.activate()).toBe(false);
  while (!g.dead && g.tick < 10000) {
    if (g.tick === 240) {
      expect(g.activate()).toBe(true);
      expect(g.activate()).toBe(false);
    }
    g.step();
  }
  const entry = {
    mode: "cup",
    ticks: g.tick,
    distance: Math.floor(g.d),
    stage: 1,
    targets: [10, 3, 200],
    coins: g.coins,
    race: record(g),
  };
  expect(validate(entry)?.score).toBe(g.score);
  expect(validate({ ...entry, race: { ...entry.race, rider: 1 } })).toBeNull();
  expect(
    validate({ ...entry, race: { ...entry.race, seed: cupSeed() - 1 } }),
  ).toBeNull();
});
test("optional early local returns safely with treasure", () => {
  const g = new Run(8);
  g.rider = 0;
  g.adventure = true;
  function act(a: string) {
    g.act(a);
    g.log.push(g.tick * 4 + "lrud".indexOf(a));
  }
  while (g.d < 120 && !g.dead) {
    if (g.d >= 55 && g.d < 56 && !g.slide) act("d");
    if (g.d >= 62 && g.d < 65 && g.lane === 0) act("l");
    if (g.d >= 73 && g.d < 75 && !g.hops) act("u");
    if (g.onBranch && g.lane === -1) act("r");
    g.step();
  }
  expect(g.treasures).toBe(1);
  expect(g.onBranch).toBe(false);
  const ghost = new Ghost(record(g));
  while (ghost.tick < g.tick && !ghost.dead) ghost.advance();
  expect(ghost.treasures).toBe(1);
  bankExtras(g, null);
  bankExtras(g, null, receipt(g));
  expect(profile.boxes).toBe(1);
});
test("one spin per UTC day and stable seasonal windows", () => {
  const roll = spin(5);
  expect(profile.coins).toBe(roll?.amount);
  expect(spin(5)).toBeUndefined();
  expect(spin(6)).toBeDefined();
  expect(
    [4, 5, 7, 12].map((m) => festival(new Date(Date.UTC(2026, m - 1, 5))).name),
  ).toEqual(["Avurudu", "Vesak", "", "Christmas"]);
});
test("souvenirs require the roof outside the tunnel", () => {
  const g = new Run(8);
  g.adventure = true;
  expect(g.collectible(276)).toBe("");
  g.d = 276;
  g.hopAt = 240;
  g.branchStart = 0;
  expect(g.collectible(276)).toBe("Souvenir");
  g.step();
  expect(g.souvenirs).toBe(1);
});

test("every runner keeps existing pickup time and can activate only once", () => {
  for (const [rider, index, ticks] of [
    [0, 4, 240],
    [1, 0, 420],
    [2, 3, 420],
    [12, 2, 420],
  ]) {
    const g = new Run(12);
    g.rider = rider;
    g.tick = 240;
    g.adventure = true;
    g.power[index] = 60;
    expect(g.activate()).toBe(true);
    expect(g.power[index]).toBe(60 + ticks);
    expect(g.activate()).toBe(false);
  }
});
