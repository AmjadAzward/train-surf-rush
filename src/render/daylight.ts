// Seconds of simulated running time. Pausing and replaying preserve the sky.
export const cycleSeconds = 72;
function fade(t: number, start: number, end: number) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}
export function daylight(seconds: number) {
  const t = seconds % cycleSeconds;
  const dusk = fade(t, 12, 24);
  const dawn = fade(t, 56, 70);
  const night = fade(t, 24, 34) - fade(t, 46, 56);
  return { night, warmth: dusk - night - dawn, height: 1 - dusk + dawn };
}
