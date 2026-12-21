import { t } from "../ui/menu";
import { record } from "../replay/race";
import { Run } from "../game/run";
import { profile, target } from "../game/progress";
import { readLocal, writeLocal } from "../core/local";
const savedToken = readLocal("device");
const token = savedToken || crypto.randomUUID?.() || "";
if (!savedToken && token) writeLocal("device", token);
export const enabled = !!token && !!import.meta.env.VITE_SITE_URL;
export async function post(path: string, data: object) {
  if (!enabled) throw Error("Offline");
  return fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, token }),
    signal: AbortSignal.timeout(8000),
  });
}
let busy = false;
const queue: Record<string, unknown>[] = [];
try {
  const pending = JSON.parse(readLocal("queue") || "[]");
  if (Array.isArray(pending))
    for (const entry of pending)
      if (entry && typeof entry === "object" && entry.race) queue.push(entry);
} catch {
  /* Ignore corrupt offline scores without losing the player profile. */
}
export function enqueue(g: Run, mode: string, date: number, stage: number) {
  if (!enabled) return;
  queue.push({
    id: crypto.randomUUID(),
    nickname: profile.name,
    sriLanka: profile.localBoard,
    race: { ...record(g), log: g.log.slice() },
    ticks: g.tick,
    coins: g.coins,
    distance: Math.floor(g.d),
    targets: [target(0), target(1), target(2)],
    date,
    mode: mode === "Play" ? "endless" : mode.toLowerCase(),
    stage,
  });
  writeLocal("queue", JSON.stringify(queue));
  void sync();
}
async function sync() {
  if (busy || !navigator.onLine) return;
  busy = true;
  try {
    while (queue.length) {
      const r = await post("submit-score", queue[0]);
      if (!r.ok && r.status !== 400) break;
      if (r.ok) {
        const { rank, player } = await r.json();
        writeLocal("player", player);
        const el = document.querySelector("#rank");
        if (el && queue.length === 1) el.textContent = "Rank #" + rank;
      }
      queue.shift();
      writeLocal("queue", JSON.stringify(queue));
    }
  } catch {
    return;
  } finally {
    busy = false;
  }
}
window.addEventListener("online", sync);
setInterval(sync, 60000);
void sync();
export async function board(el: HTMLElement, mode: string, scope: string) {
  el.textContent = t("Leaderboard unavailable");
  if (!enabled) return;
  el.textContent = "…";
  try {
    const r = await fetch(
      "/api/leaderboard?mode=" +
        mode +
        "&scope=" +
        scope +
        (document.querySelector<HTMLSelectElement>("#country")?.value === "LK"
          ? "&country=LK"
          : "") +
        (readLocal("player") ? "&player=" + readLocal("player") : ""),
    );
    if (!r.ok) throw Error("Leaderboard unavailable");
    const { data, rank } = await r.json();
    el.textContent = rank
      ? t("Your rank") + " #" + rank
      : data.length
        ? ""
        : t("No scores yet");
    for (const [index, entry] of data.entries()) {
      const row = document.createElement("p"),
        btn = document.createElement("button");
      btn.textContent = t("Report");
      btn.onclick = async () => {
        btn.textContent = await post("report-score", { id: entry.id })
          .then((r) => t(r.ok ? "Sent" : "Retry"))
          .catch(() => t("Retry"));
      };
      const player = document.createElement("span"),
        points = document.createElement("b");
      player.textContent = index + 1 + ". " + entry.nickname;
      points.textContent = entry.score.toLocaleString();
      row.append(player, points, btn);
      el.append(row);
    }
  } catch {
    el.textContent = t("Leaderboard unavailable");
  }
}
