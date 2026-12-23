import { it, expect } from "vitest";
import { Run } from "../src/game/run";
import { profile, receipt, reward } from "../src/game/progress";
import { ticketCount, ticketCoins } from "../src/game/tickets";
it("requires every target and leaves other modes untouched", () => {
  const g = new Run(5);
  g.d = 750;
  g.pickups = 55;
  g.landedTricks = 5;
  expect(ticketCoins(g)).toBe(0);
  g.tickets = true;
  expect(ticketCoins(g)).toBe(125);
  g.landedTricks = 2;
  expect(ticketCount(g)).toBe(1);
  g.pickups = 7;
  expect(ticketCount(g)).toBe(0);
});
it("banks only new tickets after a revive without increasing run score", () => {
  const old = structuredClone(profile);
  try {
    const g = new Run(5);
    g.tickets = true;
    g.d = 100;
    g.pickups = 8;
    g.landedTricks = 1;
    const score = g.score;
    reward(g);
    expect(g.score).toBe(score);
    expect(profile.coins - old.coins).toBe(15);
    const previous = receipt(g);
    g.d = 320;
    g.pickups = 25;
    g.landedTricks = 3;
    reward(g, previous);
    expect(profile.coins - old.coins).toBe(50);
  } finally {
    Object.assign(profile, old);
  }
});
