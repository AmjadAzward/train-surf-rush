import { achievementCollection, tabBoard, type BoardTab } from "./missions";
import { playerPanel } from "./player";
import { cupSeed } from "../replay/race";
import { profile } from "../game/progress";
import { icon } from "./hud";
import { prefs, t } from "./menu";

function select(id: string, options: string[], value: string, names = options) {
  return `<select id="${id}" aria-label="${t(id)}">${options.map((o, i) => `<option value="${o}" ${o === value ? "selected" : ""}>${t(names[i])}</option>`).join("")}</select>`;
}

export function scores(online: boolean, mode: string, scope: string) {
  const stats = [
    ["runs", "Train", "Runs", profile.runs],
    ["distance", "Journey", "Best distance (m)", profile.distance],
    ["total", "coin", "Coins collected", profile.total],
    ["streak", "Daily", "Daily streak", profile.streak],
  ] as const;
  const content = `<div class="records">
 <div class="personal-best">${icon("Scores")}<div>${t("Local best")}<strong>${profile.best.toLocaleString()}</strong></div></div>
 <button class="cup" data-id="Cup">${icon("Scores")} ${t("Cup")} · ${profile.cup === cupSeed() ? profile.cupBest : 0} pts</button>
 <label class="control">${t("Nickname")}<input id="nickname" maxlength="16" autocomplete="off" spellcheck="false"></label>
 <div class="records-grid">${stats.map(([tone, glyph, label, n]) => `<div class="${tone}"><span class="mini-badge">${icon(glyph)}</span><b>${n.toLocaleString()}</b><span>${t(label)}</span></div>`).join("")}</div>
 ${online ? `${select("country", ["world", "LK"], "world", ["Global", "Sri Lanka"])}<div class="filters">${select("boardMode", ["daily", "endless", "journey", "cup"], mode, ["Daily", "Endless", "Journey", "Cup"])}${select("scope", ["today", "week", "alltime"], scope, ["Today", "This week", "All time"])}</div><div id="board" aria-live="polite"></div>` : `<small>${t("Scores are saved on this device.")}</small>`}
 </div>`;
  return tabBoard(
    [
      ["Records", "Scores", content],
      ["Badges", "Achievements", achievementCollection().badges],
      ["Profile", "Profile", playerPanel(online)],
    ],
    "menu-page",
  );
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
    const [min, max, step] = swipe
      ? [12, 60, 1]
      : key === "camera"
        ? [0.8, 1.4, 0.05]
        : key === "tiltGain"
          ? [0.5, 2, 0.05]
          : [0, 1, 0.01];
    input = `<span class="slider"><input type="range" id="${key}" min="${min}" max="${max}" step="${step}" value="${Number(v)}"><output for="${key}">${rangeLabel(key, Number(v))}</output></span>`;
  }
  const [glyph, tone] = controlIcons[key];
  return `<label class="control ${tone}"><span class="mini-badge">${icon(glyph)}</span><span class="setting-name">${t(key)}</span>${input}</label>`;
}
const controlIcons: Record<string, [string, string]> = {
  camera: ["Photo", "distance"],
  tiltGain: ["Journey", "slides"],
  saver: ["Boost", "total"],
  intro: ["Story", "near"],
  language: ["Letters", "words"],
  quality: ["Highlight", "total"],
  reduced: ["Slide", "slides"],
  contrast: ["Photo", "streak"],
  colorblind: ["Story", "distance"],
  left: ["Runner", "runs"],
  tilt: ["Journey", "streak"],
  haptics: ["Boost", "near"],
  sensitivity: ["Slide", "slides"],
  tutorial: ["Missions", "distance"],
  announcements: ["Train", "total"],
  music: ["Audio", "slides"],
  sfx: ["Boost", "near"],
};
export function settings() {
  const groups: [string, string[]][] = [
    [
      "Display",
      [
        "language",
        "quality",
        "camera",
        "saver",
        "intro",
        "reduced",
        "contrast",
        "colorblind",
      ],
    ],
    ["Controls", ["tiltGain", "left", "haptics", "sensitivity", "tutorial"]],
    ["Audio", ["music", "sfx", "announcements"]],
  ];
  const tabs = groups.map(([name, keys]): BoardTab => [
    name,
    name,
    `<div class="preferences">${keys.map(control).join("")}</div>${name === "Display" ? `<small>${t("Progress stays on this device. Submitted scores and nicknames are public.")}</small>` : name === "Controls" ? `<small id="tiltHelp">${t("tiltHelp")}</small>` : ""}`,
  ]);
  return tabBoard(
    tabs,
    "menu-page settings-board",
    `<div class="preferences tilt-panel">${control("tilt")}<small id="tiltStatus" role="status"></small></div>`,
  );
}
