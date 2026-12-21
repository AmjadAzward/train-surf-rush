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
      ["d", 450, "Metres in one run"],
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
  for (let i = 0; i < 6; i++)
    if (g.d >= i * 384 + 55 && !(profile.stamps & (1 << i))) {
      profile.stamps |= 1 << i;
      profile.coins += 25;
      prizes.push(locationName(i * 384) + " +25");
    }
  const boxes =
    Math.floor(g.d / 300) - Math.floor((previous?.distance ?? 0) / 30);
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
export function passport() {
  return `<div class="earned-count">${icon("Daily")}${dailyGoal(day()).label}<b>${profile.dailyClaim === day() ? "✓" : "+75"}</b></div>
 <div class="stamps">${["Journey", "Slide", "Scores", "Train", "Highlight", "Daily"].map((glyph, i) => `<div style="--scene:url('/line-${i}.webp')" class="${profile.stamps & (1 << i) ? "stamped" : ""}">${icon(glyph)}${locationName(384 * i)}<small>${profile.stamps & (1 << i) ? "✓ +25" : 384 * i + 55 + " m"}</small></div>`).join("")}</div>
 <button class="box-action" data-id="Box" ${profile.boxes ? "" : "disabled"}>${icon("coin")}${t("Mystery box")} ×${profile.boxes}</button>
 <small>${t("boxHelp")}</small>`;
}
