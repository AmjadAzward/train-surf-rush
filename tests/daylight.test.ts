import { test, expect } from "vitest";
import { cycleSeconds, daylight } from "../src/render/daylight";
import { MotionFrame } from "../src/render/motion";
import { Run } from "../src/game/run";

test("running time cycles from morning through sunset, night and sunrise", () => {
  expect(daylight(0).height).toBe(1);
  expect(daylight(24).warmth).toBe(1);
  expect(daylight(40).night).toBe(1);
  expect(daylight(56).warmth).toBe(1);
  for (let t = 0; t < cycleSeconds; t += 0.25) {
    const phase = daylight(t);
    expect(daylight(t + cycleSeconds)).toEqual(phase);
    expect(phase.night + phase.height + phase.warmth).toBeCloseTo(1);
    expect(Math.abs(daylight(t + 0.25).night - phase.night)).toBeLessThan(0.04);
  }
});
test("partial frames follow the same tilt path and clock as simulation", () => {
  const g = new Run(12);
  g.steer(0.34);
  const frame = new MotionFrame(12);
  for (let i = 0; i < 16; i++) {
    const x = g.x;
    const pose = frame.sample(g, 0.5);
    expect(pose.tick).toBe(g.tick + 0.5);
    g.step();
    expect(pose.x).toBeCloseTo((x + g.x) * 0.5);
  }
});
