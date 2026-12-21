import { endpoint, uuid } from "../server/http.js";
export default endpoint("GET", async (db, p) => {
  const { mode, scope } = p;
  if (
    typeof mode !== "string" ||
    !["daily", "journey", "endless", "cup"].includes(mode) ||
    typeof scope !== "string" ||
    !["today", "week", "alltime"].includes(scope)
  )
    return null;
  function query() {
    let q = db
      .from("scores")
      .select("id,score,nickname", { count: "exact" })
      .eq("mode", mode);
    if (mode === "cup")
      q = q.gte(
        "created_at",
        new Date(
          (Math.floor((Date.now() / 86400000 + 3) / 7) * 7 - 3) * 86400000,
        ).toISOString(),
      );
    if (p.country === "LK") q = q.eq("sri_lanka", true);
    if (scope === "today")
      q = q.gte("created_at", new Date().toISOString().slice(0, 10));
    if (scope === "week")
      q = q.gte("created_at", new Date(Date.now() - 604800000).toISOString());
    return q;
  }
  let score = Number(p.score);
  if (typeof p.player === "string" && uuid.test(p.player)) {
    const row = await query()
      .eq("player_id", p.player)
      .order("score", { ascending: false })
      .limit(1)
      .throwOnError();
    score = Number(row.data?.[0]?.score);
  }
  const { data } = await query()
    .order("score", { ascending: false })
    .limit(50)
    .throwOnError();
  const rank =
    Number.isSafeInteger(score) && score >= 0 && score <= 2147483647
      ? ((await query().gt("score", score).limit(1).throwOnError()).count ??
          0) + 1
      : null;
  return { data, rank };
});
