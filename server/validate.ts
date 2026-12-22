import {
  Ghost,
  cupSeed,
  day,
  goal,
  inputTick,
  validRoute,
} from "../src/replay/race.js";
export function validate(body: Record<string, unknown>) {
  const { race, mode, date, ticks, coins, distance, targets, stage } = body;
  if (
    !race ||
    typeof race !== "object" ||
    !Array.isArray(targets) ||
    targets.length !== 3 ||
    !targets.every(
      (t, i) => Number.isSafeInteger(t) && t > 0 && t % [10, 3, 200][i] === 0,
    )
  )
    return null;
  const r = race as ConstructorParameters<typeof Ghost>[0];
  if (
    !validRoute(r) ||
    (r.variant !== undefined && r.variant !== "Endless") ||
    r.departure ||
    r.reviveTick ||
    ![
      r.seed,
      r.score,
      r.duration,
      r.radius,
      r.equip,
      r.boost,
      ticks,
      distance,
      coins,
      stage,
    ].every(Number.isSafeInteger) ||
    typeof ticks !== "number" ||
    typeof distance !== "number" ||
    typeof stage !== "number" ||
    stage < 1 ||
    stage > 12 ||
    ticks < 1 ||
    ticks > 216000 ||
    distance > ticks * 0.5 ||
    r.score > (distance + 1) * 20 ||
    r.seed < 0 ||
    r.seed > 1e8 ||
    r.duration < 0 ||
    r.duration > 4 ||
    r.radius < 0 ||
    r.radius > 4 ||
    r.equip < -1 ||
    r.equip > 4 ||
    r.boost < 0 ||
    r.boost > 10
  )
    return null;
  if (mode === "cup") {
    if (
      r.seed !== cupSeed() ||
      r.rider !== 0 ||
      !!r.board ||
      !r.adventure ||
      !r.expanded ||
      r.equip !== -1 ||
      r.radius ||
      r.duration
    )
      return null;
  } else if (mode === "daily") {
    if (date !== day() || r.seed !== date) return null;
  } else if (mode === "journey") {
    if (r.seed !== stage * 137) return null;
  } else if (mode !== "endless") return null;
  if (
    !Array.isArray(r.log) ||
    r.log.length > 20000 ||
    !r.log.every(
      (n, i) =>
        Number.isSafeInteger(n) &&
        (n >= 0 || n % 64 !== 0) &&
        inputTick(n) < ticks &&
        (!i || inputTick(n) >= inputTick(r.log[i - 1])),
    )
  )
    return null;
  const g = new Ghost(r);
  while (g.tick < ticks && !g.dead) {
    g.advance();
    if (mode === "cup") continue;
    for (let i = 0; i < 3; i++)
      if (
        !g.flags[i] &&
        (i === 0 ? g.coins : i === 1 ? g.slides : g.d) >= targets[i]
      ) {
        g.flags[i] = true;
        g.bonus();
      }
  }
  if (
    g.specialTick !== (r.specialTick ?? -1) ||
    g.tick !== ticks ||
    (!g.dead && !(mode === "journey" && goal(g, stage))) ||
    Math.floor(g.d) !== distance ||
    g.coins !== coins ||
    g.score !== r.score
  )
    return null;
  return g;
}
