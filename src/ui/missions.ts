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
 <b>${target(i).toLocaleString()}</b>${t(tasks[i])}</div>`,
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
 <div class="level-strip">${icon("Highlight")}${t("Level")} ${level()}<progress aria-label="XP" value="${profile.xp % 250}" max="250"></progress>${profile.xp.toLocaleString()} XP</div>
 <div class="goals">${cards}</div>
 <h3>${t("Achievements")} <span>${earned} / ${count}</span></h3>
 ${groups}</div>`;
}
