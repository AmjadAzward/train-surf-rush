import { ticketCoins } from "./tickets";
import { t } from "../ui/menu";
import { modes } from "./modes";
import { Run } from "./run";
import { powers } from "./track";
export const adventureDefaults = {
  board: 0,
  pet: 0,
  masterKit: false,
  rivalWins: 0,
  stampClaims: 0,
  spinDate: 0,
  souvenirs: 0,
  cup: 0,
  cupBest: 0,
  season: 0,
  champion: false,
};
export const profile = {
  ...adventureDefaults,
  mastery: [0, 0, 0, 0],
  arcadeBest: modes.map(() => 0),
  routes: 1,
  avatar: 0,
  decal: 0,
  trophies: 0,
  week: -1,
  weekDistance: 0,
  weekWon: false,
  medalMask: 0,
  localBoard: false,
  stamps: 0,
  boxes: 0,
  dailyClaim: -1,
  coins: 0,
  xp: 0,
  best: 0,
  slides: 0,
  total: 0,
  runs: 0,
  near: 0,
  words: 0,
  distance: 0,
  stage: 1,
  streak: 0,
  day: 0,
  owned: [0, 3, 6, 9],
  gear: [0, 3, 6, 9],
  duration: 0,
  radius: 0,
  boost: 0,
  equip: -1,
  missions: [0, 0, 0],
  name: "Rider",
};
export const gear = [
  "Ravi · Cricket",
  "Maya · Batik",
  "Kavi · Sarong",
  "Saffron",
  "Hibiscus",
  "Mint",
  "Ocean",
  "Crimson",
  "Orchid",
  "No scarf",
  "Gold scarf",
  "Jade scarf",
  "Nila · Surf",
  "Ceylon Blue",
  "Royal Gold",
];
export const palette = [
  0x1154c1, 0xac2298, 0x00bbb5, 0xffba15, 0xfe3362, 0x38edba, 0x007c85,
  0xcf2646, 0x7436ad, 0, 0xffc521, 0x00ffad, 0xff6047, 0x19509d, 0x502050,
];
export function slot(i: number) {
  return i === 12 ? 0 : i >= 13 ? 2 : Math.floor(i / 3);
}
export const upgrades = ["duration", "radius", "boost"] as const;
export function level() {
  return 1 + Math.floor(profile.xp / 250);
}
export function target(i: number) {
  return [10, 3, 200][i] * (1 + profile.missions[i]);
}
export const tasks = [
  "Coins in one run",
  "Slides past obstacles",
  "Metres in one run",
];
export function mission(g: Run, i: number) {
  return (i === 0 ? g.coins : i === 1 ? g.slides : g.metres) >= target(i);
}
export function unlockItem(i: number) {
  if (!profile.owned.includes(i)) profile.owned.push(i);
}
export const riders = [0, 1, 2, 12];
export function mastered(rider: number) {
  return profile.mastery[riders.indexOf(rider)] >= 1500;
}
export function boardUnlocked(id: number) {
  return id !== 2 || profile.mastery.some((distance) => distance >= 500);
}
export function receipt(g: Run) {
  return {
    metres: Math.floor(g.metres),
    ticketBonus: ticketCoins(g),
    treasures: g.treasures,
    coins: g.coins,
    slides: g.slides,
    words: g.completed,
    near: g.near,
    distance: Math.floor(g.metres / 10),
    flags: g.flags.slice(),
  };
}
export function reward(g: Run, previous?: ReturnType<typeof receipt>) {
  if (!previous) profile.runs++;
  const index = riders.indexOf(g.rider);
  if (index >= 0 && !g.practice)
    profile.mastery[index] += Math.floor(g.metres) - (previous?.metres ?? 0);
  const coins = g.coins - (previous?.coins ?? 0);
  profile.coins += coins + ticketCoins(g) - (previous?.ticketBonus ?? 0);
  profile.total += coins;
  profile.slides += g.slides - (previous?.slides ?? 0);
  profile.words += g.completed - (previous?.words ?? 0);
  profile.near += g.near - (previous?.near ?? 0);
  profile.distance = Math.max(profile.distance, Math.floor(g.metres));
  if (g.variant === "Endless") profile.best = Math.max(profile.best, g.score);
  else {
    const i = modes.indexOf(g.variant);
    profile.arcadeBest[i] = Math.max(profile.arcadeBest[i], g.score);
  }
  profile.xp += Math.floor(g.metres / 10) - (previous?.distance ?? 0) + coins;
  for (let i = 0; i < 3; i++)
    if (g.flags[i] && !previous?.flags[i]) {
      profile.missions[i]++;
      profile.xp += 250;
      profile.coins += 50;
    }
  if (profile.words) unlockItem(11);
  if (level() >= 3) unlockItem(2);
}
export const milestones = {
  slides: [1, 5, 10, 25, 50, 100],
  distance: [100, 384, 768, 1152, 1536, 1920, 2304],
  total: [10, 50, 100, 250, 500, 1000],
  runs: [1, 5, 10, 25, 50],
  near: [1, 10, 50],
  streak: [2, 3, 7],
  words: [1, 5, 10],
};
export function loadout(g: Run) {
  g.duration = profile.duration;
  g.radius = profile.radius;
  g.equip = profile.equip;
  g.boost = profile.boost * 2 + 2;
  if (
    (g.equip === 1 && Math.floor(g.origin / 384) % 6 === 3) ||
    (g.equip === 3 && g.variant === "One Life")
  )
    g.equip = -1;
  if (g.equip >= 0) g.power[g.equip] = g.boost * 60;
}
export function shopping(i: number) {
  if (i < gear.length) {
    const price = 25 + (i % 3) * 25;
    if (!profile.owned.includes(i)) {
      if (profile.coins < price) return;
      profile.coins -= price;
      unlockItem(i);
    }
    profile.gear[slot(i)] = i;
  } else {
    const key = upgrades[i - gear.length],
      price = (profile[key] + 1) * 75;
    if (profile.coins >= price && profile[key] < 4) {
      profile.coins -= price;
      profile[key]++;
    }
  }
}
export function shop() {
  const groups = [
    "Runner",
    "Hat",
    "Train",
    "Scarf",
    "Island collection",
    "Upgrades",
  ];
  const upgradeNames = ["Power duration", "Magnet reach", "Starting boost"];
  return groups
    .map((name, i) => {
      const items = Array.from({ length: 3 }, (_, j) => {
        const n = i * 3 + j,
          key = upgrades[j],
          v = profile[key],
          upgrade = i === 5;
        const equipped = profile.gear.includes(n),
          owned = profile.owned.includes(n);
        const price = upgrade ? (v + 1) * 75 : 25 + j * 25;
        const label =
          upgrade && v === 4
            ? "MAX"
            : equipped
              ? "✓"
              : owned
                ? t("Equip")
                : "● " + price;
        const mark = upgrade
          ? "<strong>" + v + " / 4</strong>"
          : '<i style="background:#' +
            palette[n].toString(16).padStart(6, "0") +
            '"></i>';
        return (
          '<button data-id="buy' +
          n +
          '" class="' +
          (equipped ? "selected" : "") +
          '" ' +
          (equipped || (upgrade && v === 4) || (!owned && profile.coins < price)
            ? "disabled"
            : "") +
          ">" +
          mark +
          "<span>" +
          t(upgrade ? upgradeNames[j] : gear[n]) +
          "</span><b>" +
          label +
          "</b></button>"
        );
      });
      return (
        '<div class="stock"><h3>' +
        t(name) +
        "</h3>" +
        items.join("") +
        "</div>"
      );
    })
    .join("");
}
export function choices(icon: (id: string) => string) {
  return ["Runner", "Hat", "Train", "Scarf", "Boost"]
    .map(
      (label, i) =>
        "<label><span>" +
        icon(label) +
        t(label) +
        "</span>" +
        '<select id="gear' +
        i +
        '">' +
        (i === 4 ? ["None", ...powers].slice(0, profile.boost ? 6 : 1) : gear)
          .map((n, j) =>
            i < 4 && (slot(j) !== i || !profile.owned.includes(j))
              ? ""
              : '<option value="' +
                (i === 4 ? j - 1 : j) +
                '" ' +
                ((i === 4 ? profile.equip === j - 1 : profile.gear[i] === j)
                  ? "selected"
                  : "") +
                ">" +
                t(n) +
                "</option>",
          )
          .join("") +
        "</select></label>",
    )
    .join("");
}
