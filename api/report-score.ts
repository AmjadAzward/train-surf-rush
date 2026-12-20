import { endpoint, uuid } from "../server/http.js";
export default endpoint("POST", async (db, p) => {
  if (typeof p.id !== "string" || !uuid.test(p.id)) return null;
  await db
    .from("flagged_scores")
    .insert({ score_id: p.id, reason: "Player report" })
    .throwOnError();
  return { ok: true };
});
