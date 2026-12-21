import { stationSign } from "./stations";
import { Run } from "../game/run";
import { powers, words, zone } from "../game/track";
import { prefs, t } from "./menu";
const icons: Record<string, string> = {
  Play: '<path fill="#17334a" d="M8 4L26 16 8 28Z"/>',
  Daily:
    '<rect x="3" y="6" width="26" height="23" rx="5" fill="#fff3ce"/><path d="M4 13V7H28V13Z" fill="#fa5439"/><path d="M10 3V9M22 3V9" stroke="white" stroke-width="3"/><path d="M10 20L14 24 22 16" fill="none" stroke="#09887c" stroke-width="3"/>',
  Journey:
    '<path fill="#ffd453" d="M2 8L11 4 21 8 30 4V25L21 29 11 25 2 29Z"/><path fill="#4bdaa8" d="M11 4L21 8V29L11 25Z"/><path d="M16 23Q1 4 16 3Q31 4 16 23" fill="#ff4f40"/><circle cx="16" cy="10" r="3" fill="white"/>',
  Ghost:
    '<path fill="#a4f5ff" d="M4 29V15C4 -1 28 -1 28 15V29L22 25 16 29 10 25Z"/><path d="M11 12V18M21 12V18" stroke="#203352" stroke-width="4"/>',
  Shop: '<path fill="#ffba35" d="M4 12H28V28H4Z"/><path fill="#183458" d="M9 18H17V28H9Z"/><path d="M6 4H26L31 13Q28 19 23 14Q16 19 10 14Q4 19 1 13Z" fill="#ff6456"/><path d="M11 5H15V15H8ZM19 5H23L26 15H20Z" fill="#fff8d5"/>',
  Missions:
    '<rect x="5" y="5" width="22" height="25" rx="4" fill="#f4f6df"/><path d="M11 2H21V9H11Z" fill="#fbbb24"/><path d="M10 18L14 22 22 13" fill="none" stroke="#00b18d" stroke-width="4"/>',
  Scores:
    '<path d="M9 8H2Q3 18 12 18M23 8H30Q29 18 20 18" fill="none" stroke="#ffb215" stroke-width="3"/><path d="M7 4H25Q25 18 18 21V25H23V29H9V25H14V21Q7 18 7 4" fill="#ffcd2b"/><path d="M11 8L12 14" stroke="white" stroke-width="3"/>',
  Settings:
    '<path d="M12 2H20L21 6 26 6 30 13 27 16 30 20 26 26 21 26 20 30H12L11 26 6 26 2 20 5 16 2 13 6 6 11 6Z" fill="#abcded"/><circle cx="16" cy="16" r="6" fill="#183551"/>',
  coin: '<circle cx="16" cy="16" r="14" fill="#fc9212" stroke="#ffe353" stroke-width="3"/><path fill="#fff27a" d="M16 5L24 16 16 27 8 16Z"/>',
};
export function icon(id: string) {
  return icons[id]
    ? '<svg viewBox="0 0 32 32" aria-hidden="true">' + icons[id] + "</svg>"
    : "";
}
export const hud =
  '<div id="stop" hidden></div><div id="stats"><div class="numbers"><b id="mult"></b><strong id="points">0</strong><b id="wallet">' +
  icon("coin") +
  '<span>0</span></b></div><div id="route"></div><div id="word"></div><div id="timers"></div></div>';
let last = -1;
const tags = ["#ff405b", "#24cdf9", "#c282ff", "#33edd1", "#aee836"];
export function updateHud(
  g: Run,
  goal: number,
  ghost?: number,
  training = false,
) {
  stationSign(g.d);
  const element = (id: string) => document.getElementById(id)!;
  element("points").textContent = g.score.toLocaleString();
  element("mult").textContent = "×" + g.multi * (g.power[2] ? 2 : 1);
  element("wallet").lastElementChild!.textContent = String(g.coins);
  if (g.coins !== last) {
    if (g.coins > last && !prefs.reduced)
      element("wallet").animate(
        [{ transform: "scale(1.22) rotate(-7deg)" }, { transform: "scale(1)" }],
        { duration: 165 },
      );
    last = g.coins;
  }
  element("route").textContent =
    Math.floor(g.d) +
    (goal ? " / " + goal : "") +
    " m" +
    (g.d >= 2304 ? " · Lap " + (1 + Math.floor(g.d / 2304)) : "") +
    (ghost ? " · 🎯 " + ghost : "");
  const word = words[zone(g.d)];
  element("word").innerHTML =
    "<strong>" + g.letters + "</strong>" + word.slice(g.letters.length);
  let html = "";
  for (let i = 0; i < 5; i++)
    if (g.power[i] && !(training && i === 4))
      html +=
        '<div style="--accent:' +
        tags[i] +
        ";--remaining:" +
        Math.min(100, (g.power[i] * 100) / (480 + 60 * g.duration)) +
        '%">' +
        t(powers[i]) +
        " " +
        Math.ceil(g.power[i] / 60) +
        "s</div>";
  if (g.chase)
    html +=
      '<div style="--accent:#ff5548;--remaining:' +
      g.chase / 6 +
      '%">' +
      t("Inspector!") +
      " " +
      Math.ceil(g.chase / 60) +
      "s</div>";
  element("timers").innerHTML = html;
}
