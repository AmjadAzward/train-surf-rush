import { zone } from "./track";

export const herdBlock = (seed: number) => 12 + Math.abs(seed % 9);
export type Clip = "ele" | "shop" | "tuk" | "birds";

// Each trigger precedes its source by a few metres. Use route distance so
// departing at a later station never plays events from the skipped sections.
export function encounter(
  d: number,
  seed: number,
): [Clip | undefined, number, string?] | undefined {
  const area = zone(d),
    at = d % 384;
  if (area === 3) return;
  if (area === 0) {
    if (at === 4) return ["shop", 16, "තැඹිලි ගන්නවාද?"];
    if (at === 38) return ["tuk", 56];
    if (at === 108) return [undefined, 128, "මල්ලි, හයර් එකක් යමුද?"];
    if (at === 187) return ["shop", 208, "සීතල තැඹිලි තියෙනවා!"];
    if (at === 326) return ["tuk", 344];
  }
  if (area === 1) {
    const crossing = herdBlock(seed) * 8;
    if (at === crossing - 17) return ["ele", crossing];
  }
  if (area === 2 && at === 198) return ["ele", 224];
  if (area !== 0 && at === 34) return ["birds", 60];
  if (at === 263) return ["shop", 280];
  if (at === 288)
    return [
      undefined,
      304,
      ["ආයුබෝවන්!", "කෝච්චිය එනවා!", "පරිස්සමින් යන්න!"][
        (Math.floor(d / 384) + Math.abs(seed)) % 3
      ],
    ];
}
