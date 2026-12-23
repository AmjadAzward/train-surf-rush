import { expect, it } from "vitest";
import { encounter, herdBlock } from "../src/game/encounters";
it("places one trumpet before the herd on every lap", () => {
  for (const seed of [0, 1, 8, 12, 98]) {
    const base = 384 + 2304;
    const calls = Array.from({ length: 384 }, (_, i) => i).filter(
      (i) => encounter(base + i, seed)?.[0] === "ele",
    );
    expect(calls).toEqual([herdBlock(seed) * 8 - 17]);
  }
});
it("keeps the tunnel quiet and matches stalls to platform blocks", () => {
  for (let i = 0; i < 384; i++) expect(encounter(1152 + i, 1)).toBeUndefined();
  for (const region of [0, 1, 2, 4, 5])
    expect(encounter(region * 384 + 263, 1)).toEqual(["shop", 280]);
});
