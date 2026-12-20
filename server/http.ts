import { createClient } from "@supabase/supabase-js";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createHash } from "node:crypto";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const uuid =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
export function endpoint(
  method: string,
  fn: (
    db: ReturnType<typeof client>,
    data: Record<string, unknown>,
    token: string,
  ) => Promise<unknown>,
) {
  return async (
    req: IncomingMessage & { body?: Record<string, unknown> },
    res: ServerResponse,
  ) => {
    const send = (status: number, data: unknown = {}) => {
      res.setHeader("Content-Type", "application/json");
      res.writeHead(status);
      res.end(JSON.stringify(data));
    };
    try {
      const site = process.env.VITE_SITE_URL?.replace(/\/$/, "");
      if (
        !site ||
        !process.env.SUPABASE_URL ||
        !process.env.SUPABASE_SERVICE_ROLE_KEY
      )
        return send(503);
      if (req.headers.origin && req.headers.origin !== site) return send(403);
      res.setHeader("Access-Control-Allow-Origin", site);
      if (req.method !== method) return send(405);
      const db = client(),
        data =
          method === "GET"
            ? Object.fromEntries(new URL(req.url!, site).searchParams)
            : req.body;
      if (!data || typeof data !== "object") return send(400);
      let token = "";
      if (method === "POST") {
        if (
          !req.headers["content-type"]?.startsWith("application/json") ||
          typeof data.token !== "string" ||
          !uuid.test(data.token)
        )
          return send(400);
        token = hash(data.token);
        const ip = hash(
          String(
            req.headers["x-vercel-forwarded-for"] ||
              req.headers["x-forwarded-for"] ||
              req.socket.remoteAddress,
          ).split(",")[0],
        );
        for (const bucket of [ip, token]) {
          const { data: ok, error } = await db.rpc("allow_request", {
            bucket,
            ceiling: bucket === ip ? 80 : 15,
          });
          if (error) return send(503);
          if (!ok) return send(429);
        }
      }
      const result = await fn(db, data, token);
      if (!result) return send(400);
      if (method === "GET")
        res.setHeader(
          "Cache-Control",
          "public, s-maxage=15, stale-while-revalidate=60",
        );
      send(200, result);
    } catch {
      send(503);
    }
  };
}
function client() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}
export async function player(
  db: ReturnType<typeof client>,
  p: Record<string, unknown>,
  token: string,
) {
  if (typeof p.nickname !== "string") return null;
  const nickname = p.nickname
    .normalize("NFKC")
    .replace(/[^\p{L}\p{M}\p{N} _-]/gu, "")
    .trim();
  if (
    !nickname ||
    nickname.length > 16 ||
    /fuck|shit|bitch|pakaya|hutta|punda|thevidiya/i.test(
      nickname.replace(/[ _-]/g, ""),
    )
  )
    return null;
  const { data } = await db
    .from("players")
    .upsert(
      { nickname, device_token_hash: token },
      { onConflict: "device_token_hash" },
    )
    .select("id,nickname")
    .single()
    .throwOnError();
  return data;
}
