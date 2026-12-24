import { adventureDefaults, gear, profile, slot } from "../game/progress";
import { decode, day } from "../replay/race";
import { readLocal, writeLocal } from "./local";
import { save } from "./storage";
export function snapshot() {
  return {
    format: "island-1",
    profile,
    personal: readLocal("personalBest"),
    daily: readLocal("ghost" + day()),
    date: day(),
  };
}
export function parseSave(data: ReturnType<typeof snapshot>) {
  const p = {
    ...adventureDefaults,
    ...data?.profile,
    mastery: data?.profile?.mastery ?? [0, 0, 0, 0],
    arcadeBest: data?.profile?.arcadeBest ?? profile.arcadeBest.map(() => 0),
  };
  if (
    data?.format !== "island-1" ||
    !p ||
    typeof p !== "object" ||
    !Number.isSafeInteger(data.date)
  )
    throw Error();
  for (const [key, example] of Object.entries(profile)) {
    const v = p[key as keyof typeof p];
    if (typeof v !== typeof example) throw Error();
    if (
      typeof v === "number" &&
      (!Number.isSafeInteger(v) ||
        v < (["dailyClaim", "equip", "week"].includes(key) ? -1 : 0) ||
        v > 2147483647)
    )
      throw Error();
    if (
      Array.isArray(example) &&
      (!Array.isArray(v) ||
        v.length > 64 ||
        !v.every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 2147483647))
    )
      throw Error();
  }
  if (
    Array.isArray(p.arcadeBest) &&
    p.arcadeBest.length === profile.arcadeBest.length - 1
  )
    p.arcadeBest = [...p.arcadeBest, 0];
  if (
    p.mastery.length !== 4 ||
    p.rivalWins > 7 ||
    p.stampClaims > 7 ||
    p.stamps > 0x3ffff ||
    p.board > 2 ||
    p.pet > 2 ||
    p.arcadeBest.length !== profile.arcadeBest.length ||
    p.souvenirs > 63 ||
    p.name.length > 16 ||
    p.gear.length !== 4 ||
    p.missions.length !== 3 ||
    p.stage < 1 ||
    p.stage > 12 ||
    p.equip > 4 ||
    p.avatar > 3 ||
    p.decal > 2 ||
    Math.max(p.boost, p.duration, p.radius) > 4 ||
    p.owned.some((n) => n >= gear.length) ||
    p.gear.some((n, i) => !p.owned.includes(n) || slot(n) !== i)
  )
    throw Error();
  for (const code of [data.personal, data.daily])
    if (typeof code !== "string" || (code && !decode(code))) throw Error();
  return Object.fromEntries(
    Object.keys(profile).map((k) => [k, p[k as keyof typeof p]]),
  ) as typeof profile;
}
export function restoreSave(
  data: ReturnType<typeof snapshot>,
  complete?: () => void,
) {
  const next = parseSave(data);
  writeLocal("personalBest", data.personal || null);
  writeLocal(
    "ghost" + day(),
    data.date === day() && data.daily ? data.daily : null,
  );
  Object.assign(profile, next);
  save(complete);
}
