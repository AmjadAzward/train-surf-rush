import { divisions, purses } from "../game/rival";
import { modes, type Mode } from "../game/modes";
import { profile, palette } from "../game/progress";
import { t } from "./menu";

function divisionMenu(tier: number) {
  return divisions
    .map(
      (name, i) =>
        `<button data-id="Division${i}" aria-pressed="${tier === i}"><b>${t(name)}</b><small>${profile.rivalWins & (1 << i) ? "✓ " + t("Won") : "+" + purses[i] + " " + t("Coins")}</small></button>`,
    )
    .join("");
}
export function modeMenu(selected: Mode, tier = 0) {
  return `<div class="play-modes"><select id="variant" aria-label="${t("Mode")}">${modes.map((m) => `<option ${m === selected ? "selected" : ""} value="${m}">${t(m)}</option>`).join("")}</select><small id="objective">${t(selected + " hint")}</small><div id="divisions" ${selected === "Rival Rush" ? "" : "hidden"}>${divisionMenu(tier)}</div></div>`;
}

export function portrait(rider = profile.gear[0]) {
  const color = (n: number) => "#" + palette[n].toString(16).padStart(6, "0");
  const long = rider === 1 || rider === 12;
  return `<svg class="portrait" aria-hidden="true" viewBox="0 0 68 64">
 <circle cx="34" cy="33" r="29" fill="#0b213c" stroke="#43b8bd" stroke-width="2"/>
 <g class="stride"><path d="M27 43L17 51L9 44M39 41L49 44L47 57" fill="none" stroke="#5276ad" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M7 41L12 47M45 58H53" stroke="#fff6cb" stroke-width="5" stroke-linecap="round"/>
 <path d="M22 31L13 36L7 31M40 32L48 38L56 30" stroke="#d98952" stroke-width="6" fill="none" stroke-linecap="round"/>
 <path d="M20 26Q35 19 44 29L40 46L21 45Z" fill="${color(rider)}"/>
 <path d="M22 33L42 40" stroke="#ffdf73" stroke-width="3"/>
 ${rider === 2 ? '<path fill="#16bc9a" d="M20 40H43L48 51H17Z"/>' : ""}
 ${long ? '<path d="M32 13Q10 4 10 26L18 23Q17 15 32 22Z" fill="#342039"/>' : ""}
 <circle cx="35" cy="16" r="12" fill="#c87a47"/>
 <path d="M22 19Q18 2 36 3Q45 4 47 12L31 11L27 22Z" fill="#2b1d33"/>
 <path d="M21 11Q22 -1 38 2Q48 4 47 10L54 12H21Z" fill="${color(profile.gear[1])}"/>
 <circle cx="42" cy="16" r="1.8" fill="#241c30"/><path d="M39 22Q42 24 45 21" stroke="white" fill="none" stroke-width="1.5"/>
 </g></svg>`;
}
