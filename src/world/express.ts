import { quality } from "../render/quality";
import { zone } from "../game/track";
import { railBox, part } from "../render/view";
import { chassis, expressX as x } from "./railway";

// A local moving alongside the runner between the passing train and station.
export function express(
  d: number,
  adventure = false,
  golden = false,
  transfer = false,
  aboard = false,
) {
  const at = d % 384;
  if (zone(d) === 3 || at < 49 || at > 270) return;
  if (at > 182)
    for (let n = 238; n <= 246; n += 4) {
      for (const side of [-1, 1])
        part(
          1.75 + side * 0.25,
          0.08,
          n - at,
          0.69,
          0.06,
          0.14,
          0x47ffcc,
          0,
          0,
          0,
          -side * 0.63,
        );
    }
  // The preceding express ends at 2*at-112. Keep a minimum 8 m gap.
  // Blend the closing speed into the slower cruise without a sudden reversal.
  const approach = 2 * at - 176,
    cruise = (180 - at) * (0.62 + zone(d) * 0.06);
  const blend = Math.max(0, 1 - Math.abs(approach - cruise) / 28);
  const center = Math.min(approach, cruise) - 7 * blend * blend;
  for (let i = -3; i <= 3; i++) {
    const s = center + i * 16;
    if (s < -17 || s > 84) continue;
    chassis(x, s, 15.8);
    railBox(x, -1.74, s, 5.14, 3.32, 15.87, golden ? 0xaf550c : 0x125694);
    railBox(x, -0.12, s, 5.24, 0.24, 15.98, golden ? 0xf0ad26 : 0x457b87);
    railBox(x, -0.76, s, 5.19, 0.16, 15.91, 0xffc044);
    for (const offset of [-1.75, 0, 1.75]) {
      railBox(
        x + offset,
        0.012,
        s,
        0.065,
        0.026,
        15.96,
        golden ? 0xfff8b5 : 0x9fd4d0,
      );
    }
    if (s < 48)
      for (let n = -3; n <= 3; n++) {
        railBox(x + 2.58, -1.46, s + n * 2, 0.08, 1.11, 1.52, 0x142c49, s, 16);
        if (quality.tier > 1 && s < 20 && n % 2 === 0) {
          const z = s + n * 2;
          part(x + 2.65, -1.65, z, 0.14, 0.51, 0.85, 0x864434, 1);
          part(x + 2.69, -1.16, z, 0.22, 0.36, 0.37, 0xad633b, 1);
          part(x + 2.7, -1.01, z, 0.23, 0.15, 0.4, 0x222039, 1);
          part(
            x + 2.68,
            -1.48,
            z,
            0.18,
            0.34,
            0.56,
            n ? 0x137870 : 0x3956a1,
            1,
          );
        }
        railBox(x + 2.63, -1.22, s + n * 2, 0.06, 0.42, 1.35, 0xffdea2, s, 16);
      }
  }
  if (transfer && at > 120 && at < 178)
    for (let n = 162; n <= 174; n += 4)
      for (const side of [-1, 1])
        part(
          (aboard ? x + 1.75 : -1.75) + side * 0.24,
          0.065,
          n - at,
          0.68,
          0.06,
          0.14,
          0x56eaff,
          0,
          0,
          0,
          side * (aboard ? -0.63 : 0.63),
        );
  if (adventure && at < 85)
    for (let n = 72; n <= 80; n += 4)
      for (const side of [-1, 1])
        part(
          -1.75 + side * 0.25,
          0.08,
          n - at,
          0.69,
          0.06,
          0.14,
          0xffb433,
          0,
          0,
          0,
          side * 0.63,
        );
  for (let n = 136; n <= 148; n += 4) {
    for (const side of [-1, 1])
      part(
        -1.75 + side * 0.25,
        0.08,
        n - at,
        0.69,
        0.06,
        0.14,
        0x47ffcc,
        0,
        0,
        0,
        side * 0.63,
      );
  }
}
