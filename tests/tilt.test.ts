import { expect, test } from "vitest";
import { TiltSteering } from "../src/core/tilt";

test("tilt calibrates and emits one lane change per lean", () => {
  const t = new TiltSteering();
  expect(t.sample(40, 10, 0)).toBeUndefined();
  expect(t.sample(40, 14, 0)).toBeUndefined();
  expect(t.sample(40, 28, 0)).toBe("r");
  expect(t.sample(40, 30, 0)).toBeUndefined();
  expect(t.sample(40, 21, 0)).toBeUndefined();
  expect(t.sample(40, 28, 0)).toBeUndefined();
  expect(t.sample(40, 10, 0)).toBeUndefined();
  expect(t.sample(40, 28, 0)).toBe("r");
  expect(t.sample(40, -10, 0)).toBe("l");
});
test("rotating resets neutral and reverses the axis for opposite landscapes", () => {
  const t = new TiltSteering();
  for (const angle of [90, 270, -90]) {
    expect(t.sample(0, 40, angle)).toBeUndefined();
    expect(t.sample(16, 40, angle)).toBe(angle === 90 ? "r" : "l");
  }
});
