import { expect, test } from "vitest";
import { TiltSteering } from "../src/core/tilt";
import { Run } from "../src/game/run";
import { Ghost, record } from "../src/replay/race";

test("tilt ignores tremor and supports partial, full and neutral positions", () => {
  const t = new TiltSteering();
  expect(t.sample(30, 5, 0)).toBe(0);
  expect(t.sample(30, 6, 0)).toBeUndefined();
  expect(t.sample(30, 14, 0)).toBeCloseTo(0.38, 1);
  expect(t.sample(30, 30, 0)).toBe(1);
  expect(t.sample(30, 5, 0)).toBe(0);
  expect(t.sample(30, -20, 0)).toBe(-1);
});
test("rotating resets neutral and reverses the axis for opposite landscapes", () => {
  const t = new TiltSteering();
  for (const angle of [90, 270, -90]) {
    expect(t.sample(0, 40, angle)).toBe(0);
    expect(t.sample(20, 40, angle)).toBe(angle === 90 ? 1 : -1);
  }
});
test("smooth positions, swipes and jumps replay exactly", () => {
  const run = new Run(123);
  const positions = [];
  for (let i = 0; i < 100; i++) {
    if (i === 0) run.steer(0.5);
    if (i === 20) run.steer(-1);
    if (i === 40) run.steer(0);
    if (i === 15 || i === 70) {
      const a = i === 15 ? 2 : 1;
      run.log.push(i * 4 + a);
      run.act("lrud"[a]);
    }
    const x = run.x;
    run.step();
    expect(Math.abs(x - run.x)).toBeLessThanOrEqual(0.25);
    positions.push([run.x, run.y]);
  }
  expect(positions[19][0]).toBeCloseTo(0.9, 1);
  expect(positions[39][0]).toBeCloseTo(-1.75, 1);
  expect(positions[69][0]).toBeCloseTo(0);
  expect(run.x).toBe(1.75);
  const ghost = new Ghost(record(run));
  for (const frame of positions) {
    ghost.advance();
    expect([ghost.x, ghost.y]).toEqual(frame);
  }
});
