export const modes = [
  "Endless",
  "Monsoon Madness",
  "Midnight Express",
  "Coin Rush",
  "One Life",
  "Treasure Hunt",
  "Time Attack",
  "Relax Mode",
  "Rival Rush",
] as const;
export type Mode = (typeof modes)[number];
export const deadlines = [14, 26, 37, 47, 56];
export function rainFloor(mode: Mode, d: number) {
  return mode === "Monsoon Madness" && Math.floor(d / 384) % 6 !== 3 ? 0.96 : 0;
}
