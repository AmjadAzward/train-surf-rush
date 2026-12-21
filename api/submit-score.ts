import { endpoint, player, uuid } from "../server/http.js";
import { validate } from "../server/validate.js";
import { zone } from "../src/game/track.js";
export default endpoint("POST", async (db, p, token) => {
  const g = validate(p);
  if (!g || typeof p.id !== "string" || !uuid.test(p.id)) {
    await db
      .from("flagged_scores")
      .insert({ reason: "Replay rejected " + token.slice(0, 12) });
    return null;
  }
  const user = await player(db, p, token);
  if (!user) return null;
  const daily_date =
    p.mode === "daily" ? new Date().toISOString().slice(0, 10) : null;
  await db
    .from("scores")
    .upsert(
      {
        sri_lanka: p.sriLanka === true,
        run_id: p.id,
        player_id: user.id,
        nickname: user.nickname,
        mode: p.mode,
        daily_date,
        score: g.score,
        distance_m: Math.floor(g.d),
        survival_ms: Math.round((g.tick * 1000) / 60),
        coins: g.coins,
        max_multiplier: g.max,
        region_reached: zone(g.d) + 1,
        input_log: g.race.log,
      },
      { onConflict: "run_id", ignoreDuplicates: true },
    )
    .throwOnError();
  let q = db
    .from("scores")
    .select("id", { head: true, count: "exact" })
    .eq("mode", p.mode)
    .gt("score", g.score);
  if (p.mode === "cup")
    q = q.gte(
      "created_at",
      new Date(
        (Math.floor((Date.now() / 86400000 + 3) / 7) * 7 - 3) * 86400000,
      ).toISOString(),
    );
  if (daily_date) q = q.eq("daily_date", daily_date);
  const { count } = await q.throwOnError();
  return { player: user.id, rank: (count ?? 0) + 1 };
});
