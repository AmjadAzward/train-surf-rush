import { expect, test } from "vitest";
import { Run } from "../src/game/run";
test("50 restarts keep chunk pool bounded", () => {
  for (let i = 0; i < 50; i++) {
    const run = new Run(i);
    for (let t = 0; t < 7200; t++) {
      run.power[4] = 2;
      run.step();
    }
    expect(run.chunks.length).toBe(8);
    expect(run.d).toBeGreaterThan(2000);
  }
});
