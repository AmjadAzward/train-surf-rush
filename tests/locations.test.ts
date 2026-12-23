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

import { routeIndex, routeLength, words, zone } from "../src/game/track";
import { stops } from "../src/ui/stations";
test("long runs traverse eighteen unique areas before returning to Galle", () => {
  const names = [
    "Negombo",
    "Anuradhapura",
    "Dambulla",
    "Kadugannawa",
    "Haputale",
    "Mannar",
    "Trincomalee",
    "Polonnaruwa",
    "Matale",
    "Idalgashinna",
    "Diyatalawa",
    "Hambantota",
  ];
  expect(routeLength).toBe(6912);
  expect(new Set(words).size).toBe(18);
  expect(stops).toHaveLength(18);
  for (const [n, name] of names.entries()) {
    const d = 2304 + n * 384;
    expect(locationName(d, "en")).toBe(name);
    expect(locationName(d + 383.99, "en")).toBe(name);
    expect(locationName(d, "ta")).toMatch(/[\u0b80-\u0bff]/);
    expect(locationName(d, "si")).toMatch(/[\u0d80-\u0dff]/);
    expect(words[routeIndex(d)]).toHaveLength(5);
    expect(stops[routeIndex(d)] === null).toBe(zone(d) === 3);
  }
  expect(locationName(routeLength, "en")).toBe("Galle");
  expect(locationName(2304, "en", 1920)).toBe("Galle");
  expect(locationName(2688, "en", 1920)).toBe("Rambukkana");
});
