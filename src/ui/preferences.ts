import { profile } from "../game/progress";
import { icon } from "./hud";
import { prefs, t } from "./menu";

function select(id: string, options: string[], value: string, names = options) {
  return `<select id="${id}" aria-label="${t(id)}">${options.map((o, i) => `<option value="${o}" ${o === value ? "selected" : ""}>${t(names[i])}</option>`).join("")}</select>`;
}

export function scores(online: boolean, mode: string, scope: string) {
  const stats = [
    ["Train", "Runs", profile.runs],
    ["Journey", "Best distance (m)", profile.distance],
    ["coin", "Coins collected", profile.total],
    ["Daily", "Daily streak", profile.streak],
  ] as const;
  return `<div class="menu-page records">
 <div class="personal-best">${icon("Scores")}<div>${t("Local best")}<strong>${profile.best.toLocaleString()}</strong></div></div>
 <label class="control">${t("Nickname")}<input id="nickname" maxlength="16" autocomplete="off" spellcheck="false"></label>
 <div class="records-grid">${stats.map(([glyph, label, n]) => `<div>${icon(glyph)}<b>${n.toLocaleString()}</b><span>${t(label)}</span></div>`).join("")}</div>
 ${online ? `<div class="filters">${select("boardMode", ["daily", "endless", "journey"], mode, ["Daily", "Endless", "Journey"])}${select("scope", ["today", "week", "alltime"], scope, ["Today", "This week", "All time"])}</div><div id="board" aria-live="polite"></div>` : `<small>${t("Scores are saved on this device.")}</small>`}
 </div>`;
}
export function rangeLabel(id: string, n: number) {
  return id === "sensitivity"
    ? String(Math.round(n)) + " px"
    : Math.round(100 * n) + "%";
}
function control(key: string) {
  const v = prefs[key];
  let input;
  if (key === "language")
    input = select(key, ["en", "si", "ta"], String(v), [
      "English",
      "සිංහල",
      "தமிழ்",
    ]);
  else if (key === "quality")
    input = select(key, ["Auto", "Low", "Medium", "High"], String(v));
  else if (typeof v === "boolean")
    input = `<input type="checkbox" role="switch" id="${key}" ${v ? "checked" : ""}>`;
  else {
    const swipe = key === "sensitivity";
    input = `<span class="slider"><input type="range" id="${key}" min="${swipe ? 12 : 0}" max="${swipe ? 60 : 1}" step="${swipe ? 1 : 0.01}" value="${Number(v)}"><output for="${key}">${rangeLabel(key, Number(v))}</output></span>`;
  }
  return `<label class="control"><span>${t(key)}</span>${input}</label>`;
}
export function settings() {
  const groups: [string, string, string[]][] = [
    [
      "Display",
      "Settings",
      ["language", "quality", "reduced", "contrast", "colorblind"],
    ],
    ["Controls", "Runner", ["left", "haptics", "sensitivity", "tutorial"]],
    ["Audio", "Audio", ["music", "sfx"]],
  ];
  return `<div class="menu-page preferences">${groups.map(([name, glyph, keys]) => `<section><h3>${icon(glyph)}${t(name)}</h3>${keys.map(control).join("")}</section>`).join("")}<small>${t("Progress stays on this device. Submitted scores and nicknames are public.")}</small></div>`;
}
