import { profile } from "../game/progress";
import { stages } from "../replay/race";
import { locationName } from "./stations";
import { t } from "./menu";
import { tabBoard } from "./missions";
import { icon } from "./hud";

export const unlocked = (i: number) =>
  i === 0 ||
  !!(profile.routes & (1 << i)) ||
  !!(profile.stamps & (1 << i)) ||
  profile.stage > 2 * i;
const points = [
  [86, 272],
  [92, 182],
  [155, 179],
  [118, 219],
  [202, 227],
  [224, 179],
];
export function routeMap(from: number) {
  const labels = [
    [57, 255],
    [57, 69],
    [243, 69],
    [57, 162],
    [243, 255],
    [243, 162],
  ];
  const buttons = labels
    .map(
      ([x, y], i) =>
        `<button data-id="stop${i}" aria-pressed="${i === from}" style="left:${x / 3}%;top:${y / 3}%">${!unlocked(i) ? icon("Lock") : ""}${locationName(i * 384)}</button>`,
    )
    .join("");
  const path = points.map(([x, y]) => x + "," + y).join(" ");
  const map = `<div class="isle">
 <svg viewBox="0 0 300 300" aria-hidden="true">
 <defs><linearGradient id="landFill" x2=".8" y2="1"><stop stop-color="#9cca78"/><stop offset="1" stop-color="#298f80"/></linearGradient></defs>
 <path fill="url(#landFill)" stroke="#ffdf93" stroke-width="4" d="M101 12L138 29L154 60L190 74L187 92Q202 104 219 138L239 162L249 208Q250 234 220 247L149 277Q100 295 78 257L59 179L68 133L85 117L78 96L98 55L121 44L86 33Z"/>
 <g fill="#286753" opacity=".6"><path d="M97 205l45-90 48 90z"/><path d="M138 191l40-68 43 68z"/></g>
 <polyline points="${path}" fill="none" stroke="#102b43" stroke-width="7" stroke-linejoin="round"/><polyline points="${path}" fill="none" stroke="#fcd56a" stroke-width="4" stroke-dasharray="3 3"/>
 ${points.map(([x, y], i) => `<path d="M${x} ${y} L${labels[i].join(" ")}" stroke="#fff2ac" stroke-width="1.8" fill="none"/><circle cx="${x}" cy="${y}" r="6" fill="${i === from ? "#fff496" : "#163455"}" stroke="#ffdb78" stroke-width="2"/>`).join("")}
 </svg>${buttons}</div>
 <div class="depart" style="--scene:url('/line-${from}.webp')"><strong>${locationName(from * 384)}</strong>
 ${unlocked(from) ? [1, 2].map((n) => `<button data-id="trip${n}">${icon("Train")} ${locationName(((from + n) % 6) * 384)}<small>${384 * n} m</small></button>`).join("") : `<p>${t("Stamp or stage")} ${from * 2}</p>`}</div>`;
  const levels = stages
    .map(
      ([metres], i) =>
        `<button data-id="stage${i + 1}" ${i < profile.stage ? "" : "disabled"}>${i < profile.stage ? icon("Train") : icon("Lock")}${t("Stage")} ${i + 1}<small>${metres} m</small></button>`,
    )
    .join("");
  return tabBoard([
    ["Island", "Map", `<div class="trip-grid">${map}</div>`],
    ["Stages", "Journey", `<div class="stages">${levels}</div>`],
  ]);
}
