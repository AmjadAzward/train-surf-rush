export const quality = {
  colorblind: false,
  mode: "Auto",
  tier: 4,
  average: 60,
  reduced:
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches,
};
let good = 0;
export function adapt(fps: number) {
  quality.average = 0.55 * quality.average + 0.45 * fps;
  const old = quality.tier;
  if (quality.mode !== "Auto")
    quality.tier = quality.mode === "High" ? 4 : quality.mode === "Low" ? 0 : 2;
  else if (quality.average < 45) {
    quality.tier = Math.max(0, old - 1);
    good = 0;
  } else if (quality.average > 56) {
    if (++good >= 8) {
      quality.tier = Math.min(4, old + 1);
      good = 0;
    }
  } else good = 0;
  return old !== quality.tier;
}
