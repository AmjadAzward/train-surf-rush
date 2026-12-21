import { afterEach, expect, test } from "vitest";
import { adapt, quality, renderScale } from "../src/render/quality";

const defaults = { ...quality };
afterEach(() => {
  Object.assign(quality, defaults);
});

test("Auto sheds work promptly when frames stall and recovers gradually", () => {
  quality.tier = 4;
  expect(adapt(18)).toBe(true);
  expect(quality.tier).toBe(2);
  adapt(23);
  expect(quality.tier).toBe(0);
  adapt(120);
  expect(quality.tier).toBe(0);
  for (let i = 0; i < 15; i++) adapt(60);
  expect(quality.tier).toBe(1);
});
test("Auto caps large displays and respects explicit high resolution", () => {
  quality.tier = 4;
  for (const [w, h] of [
    [390, 780],
    [1920, 1080],
    [3840, 2160],
  ]) {
    const ratio = renderScale(w, h, 3, true);
    expect(w * h * ratio ** 2).toBeLessThanOrEqual(2100001);
  }
  quality.mode = "High";
  expect(renderScale(390, 780, 3, true)).toBe(2);
});
test("dense phones use sharper Auto rendering within the existing pixel budgets", () => {
  quality.tier = 2;
  expect(renderScale(390, 844, 3, true)).toBe(1.5);
  expect(renderScale(844, 390, 3, false)).toBe(1.5);
  quality.tier = 4;
  expect(renderScale(390, 844, 3, true)).toBe(2);
  quality.tier = 0;
  expect(renderScale(430, 932, 3, true) ** 2 * 430 * 932).toBeLessThanOrEqual(
    360001,
  );
});
