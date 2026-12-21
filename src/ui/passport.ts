import { profile, receipt } from "../game/progress";
import { Run } from "../game/run";
import { locationName } from "./stations";
import { icon } from "./hud";
import { t } from "./menu";
import { day } from "../replay/race";
export function dailyGoal(date: number) {
  const [key, amount, label] = (
    [
      ["coins", 35, "Coins in one run"],
      ["metres", 450, "Metres in one run"],
      ["slides", 2, "Slides past obstacles"],
      ["perfect", 1, "Perfect trail"],
    ] as const
  )[date % 4];
  return { label: amount + " " + t(label), met: (g: Run) => g[key] >= amount };
}
export function bankExtras(
  g: Run,
  date: number | null,
  previous?: ReturnType<typeof receipt>,
) {
  const prizes: string[] = [];
  const week = weekNumber();
  if (profile.week !== week) {
    profile.week = week;
    profile.weekWon = false;
    profile.weekDistance = 0;
  }
  profile.weekDistance +=
    Math.floor(g.metres / 10) * 10 - (previous?.distance ?? 0) * 10;
  if (!profile.weekWon && profile.weekDistance >= weeklyGoal()) {
    profile.weekWon = true;
    profile.trophies++;
    profile.coins += 150;
    prizes.push(t("Weekly trophy") + " +150");
  }
  for (const [i, km] of [1, 5, 10].entries())
    if (g.metres >= km * 1000 && !(profile.medalMask & (1 << i))) {
      profile.medalMask |= 1 << i;
      profile.coins += km * 100;
      prizes.push(km + " km +" + km * 100);
    }
  for (let i = 0; i < 6; i++)
    if (
      g.metres >= ((i * 384 - g.origin + 2304) % 2304) + 55 &&
      !(profile.stamps & (1 << i))
    ) {
      profile.stamps |= 1 << i;
      profile.coins += 25;
      prizes.push(locationName(i * 384) + " +25");
    }
  const boxes =
    Math.floor(g.metres / 300) - Math.floor((previous?.distance ?? 0) / 30);
  if (boxes) {
    profile.boxes += boxes;
    prizes.push(t("Mystery box") + " ×" + boxes);
  }
  if (date !== null && profile.dailyClaim < date && dailyGoal(date).met(g)) {
    profile.dailyClaim = date;
    profile.coins += 75;
    prizes.push(t("Daily") + " +75");
  }
  return prizes.join(" · ");
}
export function openBox() {
  if (profile.boxes < 1) return "";
  profile.boxes--;
  const amount = [15, 25, 40, 60][Math.floor(Math.random() * 4)];
  profile.coins += amount;
  return "+" + amount + " " + t("Coins");
}
export function weekNumber() {
  return Math.floor((day() + 3) / 7);
}
export function weeklyGoal() {
  return 3000 + (weekNumber() % 3) * 1000;
}
export function passport() {
  return `<div class="earned-count">${icon("Daily")}${dailyGoal(day()).label}<b>${profile.dailyClaim === day() ? "✓" : "+75"}</b></div>
 <div class="stamps">${["Journey", "Slide", "Scores", "Train", "Highlight", "Daily"].map((glyph, i) => `<div style="--scene:url('/line-${i}.webp')" class="${profile.stamps & (1 << i) ? "stamped" : ""}">${icon(glyph)}${locationName(384 * i)}<small>${profile.stamps & (1 << i) ? "✓ +25" : 384 * i + 55 + " m"}</small></div>`).join("")}</div>
 <button class="box-action" data-id="Box" ${profile.boxes ? "" : "disabled"}>${icon("coin")}${t("Mystery box")} ×${profile.boxes}</button>
 <small>${t("boxHelp")}</small>
 <div class="earned-count">${icon("Scores")}${t("Weekly trophy")} <b>${profile.week === weekNumber() ? profile.weekDistance : 0} / ${weeklyGoal()} m</b></div>
 <progress class="badge-progress" max="${weeklyGoal()}" value="${profile.week === weekNumber() ? profile.weekDistance : 0}"></progress>`;
}
