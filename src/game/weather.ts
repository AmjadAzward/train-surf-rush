export function rainAt(seed: number, d: number) {
  const section = Math.floor(d / 384),
    at = d % 384;
  if (section % 6 === 3) return 0;
  const hash = Math.abs(Math.sin(seed * 73 + section * 223));
  if (hash < 0.46 && section % 6 !== 4) return 0;
  const start = 55 + hash * 96;
  return Math.max(0, Math.min(1, (at - start) / 24, (start + 138 - at) / 24));
}
