export const quality = {
  colorblind: false,
  mode: "Auto",
  saver: false,
  camera: 1,
  tier:
    typeof devicePixelRatio !== "undefined" && devicePixelRatio > 1.5 ? 2 : 4,
  average: 60,
  reduced:
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches,
};
let good = 0;
export function adapt(fps: number) {
  quality.average = 0.55 * quality.average + 0.45 * Math.min(60, fps);
  const old = quality.tier;
  if (quality.mode !== "Auto")
    quality.tier = quality.mode === "High" ? 4 : quality.mode === "Low" ? 0 : 2;
  else if (fps < 30 || quality.average < 48) {
    quality.tier = Math.max(0, old - (fps < 30 ? 2 : 1));
    good = 0;
  } else if (quality.average > 56) {
    if (++good >= 8) {
      quality.tier = Math.min(4, old + 1);
      good = 0;
    }
  } else good = 0;
  if (quality.saver) quality.tier = Math.min(2, quality.tier);
  return old !== quality.tier;
}

// Bound GPU work independently of CSS size. The HUD stays at native resolution.
export function renderScale(
  width: number,
  height: number,
  dpr: number,
  playing: boolean,
) {
  const tier = quality.tier;
  if (quality.saver)
    return Math.min(1, dpr, Math.sqrt(640000 / Math.max(1, width * height)));
  if (playing && quality.mode === "High") return Math.min(2, dpr);
  const dense = dpr > 1.5 && Math.min(width, height) <= 600;
  const maxScale = dense
    ? playing
      ? [0.9, 1.15, 1.5, 1.75, 2][tier]
      : tier === 0
        ? 1
        : 1.5
    : playing
      ? [0.75, 0.9, 1, 1, 1.5][tier]
      : 1;
  const budget = playing
    ? [360000, 540000, 920000, 1400000, 2100000][tier]
    : 950000;
  return Math.min(
    dpr,
    maxScale,
    Math.sqrt(budget / Math.max(1, width * height)),
  );
}
