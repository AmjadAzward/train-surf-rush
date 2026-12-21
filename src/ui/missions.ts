import { level, milestones, profile, target, tasks } from "../game/progress";
import { icon } from "./hud";
import { t } from "./menu";

const categories = {
  slides: ["Slide", "Slides"],
  distance: ["Journey", "Best distance (m)"],
  total: ["coin", "Coins collected"],
  runs: ["Train", "Runs"],
  near: ["Boost", "Close calls"],
  streak: ["Daily", "Daily streak"],
  words: ["Letters", "Words completed"],
};

export function missionBoard() {
  const goals = ["total", "slides", "distance"] as const;
  const cards = goals
    .map(
      (key, i) => `<div class="goal ${key}">
 <span>${icon(categories[key][0])}</span>
 <div><b>${target(i).toLocaleString()}</b> ${t(tasks[i])}
 <small>${icon("coin")} +50 <i></i> +250 XP</small></div></div>`,
    )
    .join("");
  let earned = 0,
    count = 0;
  const groups = (Object.keys(milestones) as (keyof typeof milestones)[])
    .map((key) => {
      const [glyph, label] = categories[key];
      const badges = milestones[key]
        .map((n) => {
          const unlocked = profile[key] >= n;
          count++;
          if (unlocked) earned++;
          const status = t(unlocked ? "Earned" : "Locked");
          return `<li class="medal ${unlocked ? "earned" : ""}" aria-label="${t(label)} ${n} · ${status}" title="${status}">${icon(glyph)}<b>${n}</b>${icon(unlocked ? "Check" : "Lock")}</li>`;
        })
        .join("");
      return `<section class="collection ${key}"><h4>${t(label)}<span>${profile[key].toLocaleString()}</span></h4><ul>${badges}</ul></section>`;
    })
    .join("");
  return `<div class="mission-board">
 <div class="level-strip">${icon("Highlight")}<strong>${t("Level")} ${level()}</strong>
 <progress aria-label="XP" value="${profile.xp % 250}" max="250"></progress>
 <span>${profile.xp % 250} / 250 XP</span></div>
 <div class="mission-switch">
 <button data-id="Goals" aria-controls="goals" aria-pressed="true">${t("Missions")}</button>
 <button data-id="Badges" aria-controls="badges" aria-pressed="false">${t("Achievements")}</button>
 </div>
 <div class="mission-scroll" id="goals" tabindex="0" aria-label="${t("Missions")}">
 <div class="goals">${cards}</div>
 <div class="earned-count">${icon("Scores")}${t("Achievements")} <b>${earned} / ${count}</b></div>
 <progress class="badge-progress" aria-label="${t("Achievements")}" value="${earned}" max="${count}"></progress>
 </div>
 <div class="mission-scroll" id="badges" tabindex="0" aria-label="${t("Achievements")}" hidden>
 <div class="earned-count">${icon("Scores")}${t("Earned")} <b>${earned} / ${count}</b></div>
 ${groups}</div></div>`;
}

export function showMissions(board: HTMLElement, selected: string) {
  for (const button of board.querySelectorAll<HTMLButtonElement>(
    ".mission-switch button",
  )) {
    const active = button.dataset.id === selected;
    button.setAttribute("aria-pressed", String(active));
    document.getElementById(button.getAttribute("aria-controls")!)!.hidden =
      !active;
  }
}
