import { profile } from "../game/progress";
import { ticketCount, ticketCoins, tickets } from "../game/tickets";
import { stationSign, locationName } from "./stations";
import { Run } from "../game/run";
import { powers, words, zone, routeIndex, routeLength } from "../game/track";
import { prefs, t } from "./menu";
const icons: Record<string, string> = {
  Ticket:
    '<path fill="#ffcd4a" d="M2 6h28v7a3 3 0 0 0 0 6v7H2v-7a3 3 0 0 0 0-6Z"/><path stroke="#a05b14" stroke-width="2" stroke-dasharray="3 2" d="M21 7v18"/><path fill="#8d4c16" d="m11 10 2 4 5 1-4 3 1 4-4-2-4 2 1-4-4-3 5-1Z"/>',
  Audio:
    '<path d="M10 24V7l17-4v18M10 12l17-4" fill="none" stroke="#6df7d3" stroke-width="4"/><g fill="#ffdf60"><ellipse cx="7" cy="25" rx="6" ry="5"/><ellipse cx="24" cy="21" rx="6" ry="5"/></g>',
  Slide:
    '<path fill="#56ebdc" d="M1 25h30v4H1z"/><circle cx="23" cy="8" r="5" fill="#fff9d4"/><path fill="none" stroke="#fff9d4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M19 14l-7 7H3m10-1 3-4 11 5"/>',
  Letters:
    '<rect x="3" y="3" width="26" height="26" rx="6" fill="#ff95c5"/><path stroke="white" stroke-width="3" fill="none" d="M10 24l6-16 6 16m-10-5h8"/>',
  Lock: '<rect x="5" y="13" width="22" height="16" rx="4" fill="#c5dbf1"/><path d="M10 15V9a6 6 0 0 1 12 0v6" fill="none" stroke="#c5dbf1" stroke-width="4"/>',
  Check:
    '<path d="M4 16l8 8L28 7" fill="none" stroke="#fff" stroke-width="5"/>',
  Skip: '<path fill="currentColor" d="M3 5l13 11L3 27zm13 0 13 11-13 11z"/>',
  Retry:
    '<path fill="none" stroke="currentColor" stroke-width="5" d="M7 10a11 11 0 1 1-1 11"/><path fill="currentColor" d="M2 2v14h14z"/>',
  Revive:
    '<path fill="#ff7195" stroke="#fff" stroke-width="2" d="M16 29C-13 10 10-3 16 8 22-3 45 10 16 29Z"/><path stroke="#fff" stroke-width="3" d="M16 10v11m-5-6h10"/>',
  Share:
    '<path stroke="#aaffff" stroke-width="4" d="M24 6L8 16l16 10"/><g fill="white"><circle cx="24" cy="6" r="5"/><circle cx="8" cy="16" r="5"/><circle cx="24" cy="26" r="5"/></g>',
  Photo:
    '<path fill="#ffe577" d="M2 9h7l3-5h8l3 5h7v18H2Z"/><circle cx="16" cy="18" r="7" fill="#225190"/><circle cx="16" cy="18" r="4" fill="#6eeaff"/>',
  Story:
    '<rect x="6" y="2" width="20" height="28" rx="4" fill="#ffc7f2"/><path fill="#983e99" d="M9 23l6-10 4 6 4-4v8Z"/><circle cx="20" cy="9" r="3" fill="white"/>',
  Highlight:
    '<path fill="#ffdc51" d="M16 1l4 10 11 1-8 7 2 11-9-6-10 6 3-11-8-7 11-1Z"/>',
  Clip: '<path fill="none" stroke="white" stroke-width="4" d="M16 2v18m-8-8 8 8 8-8M4 20v7h24v-7"/>',
  Runner:
    '<path fill="#53e7ea" d="M2 31Q2 20 16 20T30 31"/><circle cx="16" cy="13" r="10" fill="#ffb47a"/><path fill="#402038" d="M6 14Q2 2 16 2T26 14L21 8Q17 13 6 14"/><path stroke="#352640" stroke-width="2.5" d="M12 14v3m8-3v3"/>',
  Hat: '<path fill="#ffb32d" d="M3 21Q3 4 16 5Q27 5 27 22Z"/><path fill="#ffe77b" d="M14 6Q22 10 19 21L4 20Q6 7 14 6"/><path fill="#ff6937" d="M3 19Q27 16 31 24Q20 29 3 23Z"/>',
  Train:
    '<rect x="4" y="2" width="24" height="25" rx="6" fill="#ff6451"/><path stroke="#ffe8ab" stroke-width="3" d="M8 29l4-5m12 5-4-5M12 5h8"/><rect x="7" y="8" width="18" height="9" rx="2" fill="#a5f4ff"/><path stroke="#fff" stroke-width="4" d="M8 21h4m8 0h4"/>',
  Scarf:
    '<path fill="#ea4272" d="M4 6Q16 11 28 5V15L21 17L26 28L18 30L14 16H4Z"/><path fill="#ff97aa" d="M3 6Q16 1 29 5V11L13 15L9 29L2 27L6 11Z"/><path stroke="#fff2bd" stroke-width="3" d="M4 22l7 2m6 1 7-3"/>',
  Boost:
    '<path fill="#ffcf32" stroke="#fff092" stroke-width="2" stroke-linejoin="round" d="M13 2H27L18 13H27L8 30L13 18H5Z"/>',
  Home: '<path fill="#e6f7ff" d="M2 15L16 3L30 15H26V29H19V19H13V29H6V15Z"/>',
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
  '<span>0</span></b></div><div id="route"></div><div id="word"></div><div id="timers"></div><span id="ticket"></span></div>';
let last = -1;
const previousMarkup = new WeakMap<HTMLElement, string>();
function markup(node: HTMLElement, html: string) {
  if (previousMarkup.get(node) === html) return;
  node.innerHTML = html;
  previousMarkup.set(node, html);
}
function label(node: Element, value: string) {
  if (node.textContent !== value) node.textContent = value;
}
const tags = ["#ff405b", "#24cdf9", "#c282ff", "#33edd1", "#aee836"];
export function updateHud(
  g: Run,
  goal: number,
  ghost?: number,
  training = false,
  rival?: number,
) {
  stationSign(
    g.d,
    g.origin,
    !training &&
      !g.practice &&
      g.metres < routeLength &&
      !(profile.stamps & (1 << routeIndex(g.d, g.origin))),
  );
  const element = (id: string) => document.getElementById(id)!;
  element("points").textContent = g.score.toLocaleString();
  label(element("mult"), "×" + g.multi * (g.power[2] ? 2 : 1));
  label(element("wallet").lastElementChild!, String(g.coins));
  if (g.coins !== last) {
    if (g.coins > last && !prefs.reduced)
      element("wallet").animate(
        [{ transform: "scale(1.22) rotate(-7deg)" }, { transform: "scale(1)" }],
        { duration: 165 },
      );
    last = g.coins;
  }
  const area = routeIndex(g.d, g.origin),
    at = g.d % 384;
  const scene =
    area === 0 && at > 165 && at < 214
      ? "Mirissa"
      : area === 0 && at > 300
        ? "Colombo"
        : area === 1 && at > 157 && at < 239
          ? "Sigiriya"
          : area === 4 && at > 99 && at < 151
            ? "Nuwara Eliya"
            : area === 5 && at > 157 && at < 239
              ? "Jaffna"
              : "";
  element("route").textContent =
    (scene ? t(scene) : locationName(g.d, undefined, g.origin)) +
    " · " +
    Math.floor(g.metres) +
    (goal ? " / " + goal : "") +
    " m" +
    (g.metres >= routeLength
      ? " · Lap " + (1 + Math.floor(g.metres / routeLength))
      : "") +
    (ghost ? " · 🎯 " + ghost : "");
  const word = words[area];
  markup(
    element("word"),
    "<strong>" + g.letters + "</strong>" + word.slice(g.letters.length),
  );
  let html = "";
  if (g.golden && g.d % 384 >= 45 && g.d % 384 < 214)
    html += `<div style="--accent:#ffcb34;--remaining:100%">${t("Golden train")} ×5</div>`;
  if (rival !== undefined) {
    html += `<div class="versus" style="--accent:#6dffe4;--remaining:${(g.metres / 384) * 100}%"><b>${t("You")} ${g.score}</b> · ${Math.ceil(384 - g.metres)} m · <b>${t("Rival")} ${rival}</b></div>`;
  } else if (g.variant !== "Endless") {
    const detail = g.timed
      ? Math.ceil(g.remaining / 60) +
        "s" +
        (g.variant === "Time Attack"
          ? " · " + (g.checkpoint + 1) * 192 + " m"
          : "")
      : g.variant === "Treasure Hunt"
        ? g.treasures + "/3 · " + Math.ceil(1200 - g.metres) + " m"
        : "";
    html += `<div style="--accent:#ffde80;--remaining:100%">${t(g.variant)} ${detail}</div>`;
  }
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
  if (!training && g.expanded) {
    if (g.pursuit)
      html += `<div style="--accent:#ff8168;--remaining:${(100 * g.pursuit) / 480}%">${t("Inspector sprint")} ${Math.ceil(g.pursuit / 60)}s</div>`;
    if (zone(g.d) === 3 && g.d % 384 < 370)
      html += `<div style="--accent:#80efff;--remaining:100%">${t(g.wall ? "Wall run" : "Edge + jump")}</div>`;
    const at = g.d % 384;
    if (g.path && at < 115)
      html += `<div style="--accent:#ffe575;--remaining:100%">${t(g.path < 0 ? "4 coins · +1" : "Tricks · +5")}</div>`;
    if (g.canFork && at >= 8 && at < 48)
      html += `<div class="fork" style="--accent:#73edca;--remaining:${100 - (at / 48) * 100}%"><span class="${g.x < -0.95 ? "chosen" : ""}">← ${t("Lagoon")}</span> · ${Math.ceil(48 - at)} m · <span class="${g.x > 0.95 ? "chosen" : ""}">${t("Hills")} →</span></div>`;
    if (
      g.canFork &&
      at >= 149 &&
      at <= 174 &&
      (!g.onBranch || !g.returnAt) &&
      !g.flight
    )
      html += `<div style="--accent:#56eaff;--remaining:100%">${t(at >= 162 && (g.onBranch ? g.x > 0.95 : g.x < -0.95) ? "Jump now" : g.onBranch ? "Right lane" : "Left lane")}</div>`;
    if (
      g.adventure &&
      zone(g.d) !== 3 &&
      at >= 58 &&
      at <= 80 &&
      !g.onBranch &&
      !g.flight
    )
      html += `<div style="--accent:#ffd36d;--remaining:100%">${t(at < 72 || g.x >= -0.95 ? "Left lane" : "Jump now")}</div>`;
    if (zone(g.d) !== 3 && at >= 113 && at <= 148 && !g.onBranch && !g.flight)
      html += `<div style="--accent:#44edcf;--remaining:100%">${t(at < 136 || g.x >= -0.95 ? "Left lane" : "Jump now")}</div>`;
    if (zone(g.d) !== 3 && at >= 226 && at <= 246 && !g.onBranch && !g.flight)
      html += `<div style="--accent:#44edcf;--remaining:100%">${t(at < 238 || g.x <= 0.95 ? "Right lane" : "Jump now")}</div>`;
    if (g.onBranch && (!g.golden || g.rooftop))
      html += `<div style="--accent:#44edcf;--remaining:100%">${t(g.rooftop ? "Station roof" : g.shortcut ? "Secret local" : "Hidden express")} ×${g.rooftop ? 3 : 2}</div>`;
    const percent = g.fever ? g.fever / 3.6 : (g.charge * 100) / 32;
    html += `<div style="--accent:#ffcb34;--remaining:${percent}%">${t(g.fever ? "Gold rush" : "Fever")} ${g.fever ? "×2 · " + Math.ceil(g.fever / 60) + "s" : Math.floor(percent) + "%"}${g.combo ? " · " + t("Combo") + " ×" + g.combo : ""}</div>`;
  }
  markup(element("timers"), html);
  if (g.tickets) markup(element("ticket"), ticketHint(g));
}
function objective(g: Run, index: number) {
  const goal = tickets[index];
  if (!goal) return t("All tickets earned");
  if (g.pickups < goal.pickups)
    return t("Collect coins") + " " + g.pickups + "/" + goal.pickups;
  if (!g.landedTricks) return t("Jump twice for a flip");
  if (g.landedTricks < goal.tricks)
    return t("Land tricks") + " " + g.landedTricks + "/" + goal.tricks;
  return Math.floor(g.metres) + " / " + goal.distance + " m";
}
function ticketHint(g: Run) {
  const count = ticketCount(g);
  return icon("Ticket") + "<b>" + count + "/3</b> " + objective(g, count);
}
export function ticketSummary(g: Run) {
  if (!g.tickets) return "";
  const count = ticketCount(g);
  return `<div class="ticket-strip"><div>${tickets.map((goal, i) => `<span class="${i < count ? "earned" : i === count ? "next" : ""}">${icon(i < count ? "Check" : "Ticket")}${t(goal.name)}<b>+${goal.payout}${icon("coin")}</b></span>`).join("")}</div><small>${objective(g, count)}${count ? " · +" + ticketCoins(g) + " " + t("Coins") : ""}</small></div>`;
}
