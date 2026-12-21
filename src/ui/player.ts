import { profile, level } from "../game/progress";
import { icon } from "./hud";
import { button, t } from "./menu";
import { snapshot, restoreSave, parseSave } from "../core/transfer";
import { download } from "./share";

const icons = ["Runner", "Train", "Journey", "Ghost"];
export function playerPanel(online: boolean) {
  return `<div class="player-profile">
 <div class="avatar-row">${icons.map((glyph, i) => `<button aria-label="${t(glyph)}" data-id="avatar${i}" aria-pressed="${profile.avatar === i}">${icon(glyph)}</button>`).join("")}</div>
 <div><b id="profile-name"></b> · ${t("Level")} ${level()}</div>
 <button data-id="Champion" ${level() < 5 ? "disabled" : ""} aria-pressed="${profile.champion}">${t("Champion")} · ${t("Level")} 5 ${profile.champion ? "✓" : ""}</button>
 <div class="awards"><span>${icon("Scores")}${t("Weekly trophy")} ×${profile.trophies}</span>${[1, 5, 10].map((km, i) => `<span class="${profile.medalMask & (1 << i) ? "won" : ""}">${icon(profile.medalMask & (1 << i) ? "Highlight" : "Lock")}${km} km</span>`).join("")}</div>
 <small>${t("milestoneHelp")}</small>
 <label>${t("Decal")}<select id="decal">${["None", "Gold", "Ocean"].map((n, i) => `<option value="${i}" ${profile.decal === i ? "selected" : ""}>${t(n)}</option>`).join("")}</select></label>
 <div class="row">${button("Export")}${button("Import")}</div>
 <input hidden type="file" id="saveFile" accept=".json,application/json">
 ${
   online
     ? `<label>${t("Sri Lanka board")}<input id="localBoard" type="checkbox" ${profile.localBoard ? "checked" : ""}></label>
 <small>${t("cloudHelp")}</small><input id="cloudKey" placeholder="${t("Private code")}" autocomplete="off" spellcheck="false">
 <div class="row">${button("Upload")}${button("Restore")}</div>`
     : ""
 }
 <small id="transferStatus" role="status"></small></div>`;
}
export async function transfer(action: string, file?: File) {
  const status = document.querySelector("#transferStatus")!;
  const field = document.querySelector<HTMLInputElement>("#cloudKey");
  try {
    if (action === "Export") {
      download(
        new Blob([JSON.stringify(snapshot())], { type: "application/json" }),
        "island-line.json",
      );
      return;
    }
    if (action === "Import") {
      document.querySelector<HTMLInputElement>("#saveFile")!.click();
      return;
    }
    let data;
    if (file) {
      if (file.size > 250000) throw Error();
      data = JSON.parse(await file.text());
    } else {
      if (!field) return;
      const upload = action === "Upload";
      const key = upload ? crypto.randomUUID() : field.value.trim();
      const result = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: key,
          backup: upload ? snapshot() : undefined,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!result.ok) throw Error();
      if (upload) {
        field.value = key;
        field.select();
        status.textContent = t("Keep code");
        return;
      }
      data = (await result.json()).backup;
    }
    const next = parseSave(data);
    if (
      status.isConnected &&
      confirm(
        t("Replace save") +
          " " +
          next.name +
          " · " +
          next.coins +
          " " +
          t("Coins") +
          "?",
      )
    ) {
      restoreSave(data, () => location.reload());
    }
  } catch {
    status.textContent = t("Transfer failed");
  }
}
