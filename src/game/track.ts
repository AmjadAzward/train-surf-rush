export function random(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const spacing = 32;
export function zone(d: number) {
  return Math.floor(Math.max(0, d) / 384) % 6;
}
export class Chunk {
  i = -999;
  at = 0;
  lane = 0;
  kind = "";
  high = 0;
  gap = 0;
  double = false;
  set(i: number, seed: number) {
    const r = random(seed + i * 98771),
      z = zone(i * spacing);
    this.i = i;
    this.at = i * spacing;
    this.lane = Math.floor(r() * 3) - 1;
    this.kind =
      i <= 0
        ? ""
        : i === 1
          ? "cargo"
          : i === 2
            ? "bridge"
            : z === 3
              ? i % 2
                ? "gap"
                : "bridge"
              : [
                  "gap",
                  "bridge",
                  "cargo",
                  "signal",
                  ["birds", "vine", "rock", "bridge", "birds", "signal"][z],
                  z === 1 ? "monkey" : "step",
                ][Math.floor(r() * 6)];
    this.high = this.kind === "step" ? 0.85 : 0;
    this.gap = this.kind === "gap" ? 3 : 0;
    this.double =
      this.kind === "cargo" &&
      i > 9 &&
      r() < Math.min(0.9, 0.45 + Math.floor(i / 72) * 0.13);
    if (!safe(this)) throw Error("Unreachable obstacle");
  }
}
export function safe(c: Chunk) {
  if (spacing / 30 < 48 / 60 || Math.abs(c.lane) > 1 || c.gap > 5 || c.high > 1)
    return false;
  if (c.kind === "cargo")
    return !blocked(c, -1.75) || !blocked(c, 0) || !blocked(c, 1.75);
  return !c.double;
}
export function blocked(c: Chunk, x: number) {
  return c.kind === "cargo" || c.kind === "signal" || c.kind === "rock"
    ? Math.abs(x - c.lane * 1.75) < 1.04 ||
        (c.double && Math.abs(x - (c.lane === 0 ? 1 : 0) * 1.75) < 1.04)
    : true;
}
export const powers = [
  "Magnet",
  "Jet Umbrella",
  "Double Score",
  "Shield",
  "Tea Boost",
];
export const words = [
  "GALLE",
  "VINES",
  "KANDY",
  "LIGHT",
  "STARS",
  "LOTUS",
  "SAILS",
  "PEARL",
  "CAVES",
  "RIDGE",
  "CLOUD",
  "WINDS",
  "REEFS",
  "RUINS",
  "SPICE",
  "CLIFF",
  "PINES",
  "PORTS",
];
export const routeLength = words.length * 384;
// Station trips with a nonzero departure wrap back to Galle on the original line.
export function routeIndex(distance: number, origin = 0) {
  return Math.floor(Math.max(0, distance) / 384) % (origin ? 6 : words.length);
}

// A trail bends toward the next opening over the last eight metres.
export function trailX(c: Chunk, next: Chunk, j: number) {
  const lane = c.i === 0 ? 0 : c.i % 12 === 8 || c.i % 12 === 9 ? 1 : c.lane;
  let target = lane;
  if (next.kind === "cargo" && blocked(next, lane * 1.75)) {
    target = !blocked(next, 0) ? 0 : !blocked(next, -1.75) ? -1 : 1;
  }
  return (
    1.75 * (lane + (target - lane) * Math.min(1, Math.max(0, (j - 9) / 4)))
  );
}
export function boostAt(i: number, j: number) {
  return j === 8 && i % 3 === 1;
}

// Keep the seeded layout identical across upgrade levels. Allow a full
// 12-second flight at 30 m/s plus one carriage for landing before the portal.
export function boostType(i: number, seed: number) {
  const type = (i + seed) % powers.length;
  if (type !== 1) return type;
  const pickup = i * spacing + 16;
  const landing = pickup + 12 * 30 + 16;
  return zone(pickup) === 3 || zone(landing) === 3 ? 3 : type;
}
