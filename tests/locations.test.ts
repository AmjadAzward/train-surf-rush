import { expect, test } from "vitest";
import { locationName } from "../src/ui/stations";
test("area names follow the Island Line across region boundaries and laps", () => {
  const route = ["Galle", "Rambukkana", "Kandy", "Hatton", "Ella", "Badulla"];
  for (const [i, name] of route.entries()) {
    expect(locationName(i * 384, "en")).toBe(name);
    expect(locationName((i + 1) * 384 - 0.01, "en")).toBe(name);
    expect(locationName(2304 + i * 384, "si")).toMatch(/[\u0d80-\u0dff]/);
    expect(locationName(2304 + i * 384, "ta")).toMatch(/[\u0b80-\u0bff]/);
  }
});
