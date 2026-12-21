import { expect, test } from "vitest";
import { Run } from "../src/game/run";
import { Ghost, record } from "../src/replay/race";
import { rainFloor, type Mode } from "../src/game/modes";
function arcade(variant: Mode) {
  const g = new Run(12);
  g.variant = variant;
  g.rider = 0;
  g.adventure = g.tricks = true;
  return g;
}
function collision(variant: Mode) {
  const g = arcade(variant);
  g.d = 31.9;
  g.x = (g.lane = g.chunk(1).lane) * 1.75;
  g.coins = 10;
  g.lastCoin = 15;
  g.step();
  return g;
}
test("one life ends immediately while practice absorbs hazards", () => {
  const one = collision("One Life");
  expect(one.dead).toBe(true);
  expect(one.canRevive).toBe(false);
  const relax = collision("Relax Mode");
  expect(relax.dead).toBe(false);
  expect(relax.chase).toBe(0);
  expect(rainFloor("Monsoon Madness", 50)).toBeGreaterThan(0.9);
  expect(rainFloor("Monsoon Madness", 1153)).toBe(0);
});
test("coin rush lasts exactly one minute of simulation", () => {
  const g = collision("Coin Rush");
  expect(g.score).toBe(5);
  for (let i = 1; i < 3600; i++) g.step();
  expect(g.tick).toBe(3600);
  expect(g.outcome).toBe("complete");
  g.step();
  expect(g.tick).toBe(3600);
});
test("checkpoint deadlines count arrivals at the buzzer and stop late runs", () => {
  const g = arcade("Time Attack");
  g.tick = 839;
  g.d = 191.9;
  g.step();
  expect(g.checkpoint).toBe(1);
  const late = arcade("Time Attack");
  late.tick = 839;
  late.step();
  expect(late.outcome).toBe("lost");
  expect(late.canRevive).toBe(false);
  g.checkpoint = 4;
  g.d = 959.9;
  g.tick = 3359;
  g.step();
  expect(g.outcome).toBe("won");
});
test("three chests win the hunt before the distance limit", () => {
  const g = arcade("Treasure Hunt");
  g.treasures = 2;
  g.d = 1200;
  expect(g.outcome).toBe("lost");
  g.treasures++;
  expect(g.outcome).toBe("won");
});
test.each(["u", "l", "r"])(
  "airborne %s trick lands once and replays",
  (action) => {
    const g = arcade("Endless");
    for (let i = 0; i < 53; i++) {
      if (i === 0 || i === 10) {
        const a = i ? action : "u";
        g.log.push(i * 4 + "lrud".indexOf(a));
        g.act(a);
      }
      g.step();
    }
    const ghost = new Ghost(record(g));
    for (let i = 0; i < 53; i++) ghost.advance();
    expect(g.landedTricks).toBe(1);
    expect(ghost.coins).toBe(g.coins);
    expect(ghost.landedTricks).toBe(1);
  },
);
