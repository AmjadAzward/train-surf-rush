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
  const event = festival();
  if (
    g.adventure &&
    event.name &&
    g.metres >= 500 &&
    profile.season !== event.id
  ) {
    profile.season = event.id;
    profile.coins += 100;
    prizes.push(t(event.name) + " +100");
  }
  const treasures = g.treasures - (previous?.treasures ?? 0);
  if (treasures) {
    profile.boxes += treasures;
    prizes.push(t("Treasure") + " ×" + treasures);
  }
  if (g.souvenirs & ~profile.souvenirs) {
    profile.souvenirs |= g.souvenirs;
    prizes.push(t("Souvenir"));
  }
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
  const newStamps: string[] = [];
  for (let i = 0; i < (g.origin ? 6 : 18); i++)
    if (
      g.metres >=
        (g.origin ? (i * 384 - g.origin + 2304) % 2304 : i * 384) + 55 &&
      !(profile.stamps & (1 << i))
    ) {
      profile.stamps |= 1 << i;
      profile.coins += 25;
      newStamps.push(locationName(i * 384));
    }
  if (newStamps.length)
    prizes.push(
      (newStamps.length === 1
        ? newStamps[0]
        : t("Passport") + " ×" + newStamps.length) +
        " +" +
        newStamps.length * 25,
    );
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
const pageRewards = [100, 200, 300];
function countStamps(page: number) {
  let n = 0;
  for (let i = 0; i < 6; i++) if (profile.stamps & (1 << (page * 6 + i))) n++;
  return n;
}
export function claimPage(page: number) {
  if (
    !Number.isInteger(page) ||
    page < 0 ||
    page >= pageRewards.length ||
    countStamps(page) !== 6 ||
    profile.stampClaims & (1 << page)
  )
    return 0;
  profile.stampClaims |= 1 << page;
  profile.coins += pageRewards[page];
  return pageRewards[page];
}
export function album(
  page = pageRewards.findIndex((_, i) => !(profile.stampClaims & (1 << i))),
) {
  if (page < 0) page = 2;
  const counts = pageRewards.map((_, i) => countStamps(i));
  const total = counts.reduce((a, b) => a + b, 0);
  const claimed = !!(profile.stampClaims & (1 << page));
  const ready = counts[page] === 6 && !claimed;
  const cards = Array.from({ length: 6 }, (_, slot) => {
    const i = page * 6 + slot,
      earned = !!(profile.stamps & (1 << i));
    return `<div style="--scene:url('/line-${i}.webp')" class="${earned ? "stamped" : ""}">${icon(earned ? "Check" : "Train")}<span>${locationName(i * 384)}</span><small>${earned ? "+25" : i * 384 + 55 + " m"}</small></div>`;
  });
  return `<div class="earned-count">${icon(total === 18 ? "Scores" : "Journey")}${t("Travel stamps")}<b>${total} / 18</b></div>
 <nav class="album-tabs">${counts.map((count, i) => `<button data-id="Album${i}" aria-pressed="${i === page}">${i * 6 + 1}–${i * 6 + 6}<small>${profile.stampClaims & (1 << i) ? "✓" : count === 6 ? t("Claim") : count + "/6"}</small></button>`).join("")}</nav>
 <div class="stamps">${cards.join("")}</div>
 <button class="album-prize" data-id="Prize${page}" ${ready ? "" : "disabled"}>${icon(claimed ? "Check" : ready ? "Scores" : "Lock")}${t(claimed ? "Claimed" : ready ? "Claim" : "Page bonus")} +${pageRewards[page]}${icon("coin")}</button>`;
}
export function passport() {
  return `<div class="earned-count">${icon("Daily")}${dailyGoal(day()).label}<b>${profile.dailyClaim === day() ? "✓" : "+75"}</b></div>
 <section id="album">${album()}</section>
 <button class="box-action" data-id="Box" ${profile.boxes ? "" : "disabled"}>${icon("coin")}${t("Mystery box")} ×${profile.boxes}</button>
 <small>${t("boxHelp")}</small>
 <div class="earned-count">${icon("Scores")}${t("Weekly trophy")} <b>${profile.week === weekNumber() ? profile.weekDistance : 0} / ${weeklyGoal()} m</b></div>
 <progress class="badge-progress" max="${weeklyGoal()}" value="${profile.week === weekNumber() ? profile.weekDistance : 0}"></progress>${collection()}`;
}
const prizes = [10, 25, 50, 15, 75, 30];
export function spin(today = day()) {
  if (profile.spinDate >= today) return;
  const index = Math.floor(Math.random() * prizes.length);
  profile.spinDate = today;
  profile.coins += prizes[index];
  return { index, amount: prizes[index] };
}
export function festival(now = new Date()) {
  const month = now.getUTCMonth() + 1;
  const name =
    month === 4
      ? "Avurudu"
      : month === 5
        ? "Vesak"
        : month === 12
          ? "Christmas"
          : "";
  return { name, id: now.getUTCFullYear() * 100 + month };
}
function collection() {
  const event = festival();
  return `<div class="collection">
 <strong>${t("Souvenirs")} · ${profile.souvenirs.toString(2).split("1").length - 1}/6</strong>
 <small>${t("Route hints")}</small>
 <div class="relics">${["Shell", "Cinnamon", "Drum", "Lamp", "Tea", "Lotus"].map((s, i) => `<span class="${profile.souvenirs & (1 << i) ? "found" : ""}">${icon(profile.souvenirs & (1 << i) ? "Highlight" : "Lock")}${t(s)}</span>`).join("")}</div>
 ${event.name ? `<strong>${t(event.name)} · 500 m · ${profile.season === event.id ? "✓" : "+100"}</strong>` : ""}
 <div class="daily-wheel"><div id="wheel">${prizes.map((p, i) => `<b style="--turn:${i * 60}deg">${p}</b>`).join("")}</div></div>
 <button data-id="Spin" ${profile.spinDate >= day() ? "disabled" : ""}>${t("Free spin")}${profile.spinDate >= day() ? " ✓" : ""}</button></div>`;
}
