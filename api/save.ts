import { endpoint } from "../server/http.js";
// Each snapshot gets a fresh random recovery code. The database stores its hash.
export default endpoint("POST", async (db, p, token) => {
  if (p.backup !== undefined) {
    const backup = p.backup as { format?: string };
    if (
      !backup ||
      backup.format !== "island-1" ||
      JSON.stringify(backup).length > 240000
    )
      return null;
    await db
      .from("game_saves")
      .insert({ code_hash: token, backup })
      .throwOnError();
    return { saved: true };
  }
  const { data } = await db
    .from("game_saves")
    .select("backup")
    .eq("code_hash", token)
    .maybeSingle()
    .throwOnError();
  return data;
});
