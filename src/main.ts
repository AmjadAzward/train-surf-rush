import { readLocal, writeLocal } from "./core/local";
import { modeMenu, portrait } from "./ui/arcade";
import { modes, type Mode } from "./game/modes";
import { garage } from "./ui/garage";
import { boardUnlocked, mastered } from "./game/progress";
import { transfer } from "./ui/player";
import { routeMap, unlocked } from "./ui/map";
import {
  album,
  claimPage,
  spin,
  bankExtras,
  openBox,
  dailyGoal,
} from "./ui/passport";
import { settings, scores, rangeLabel } from "./ui/preferences";
import { missionBoard, showBoardTab } from "./ui/missions";
import { MotionFrame } from "./render/motion";
import { ticketCount } from "./game/tickets";
import { icon, hud, updateHud, ticketSummary } from "./ui/hud";
import { board, enqueue, post, enabled } from "./net/client";
import { Film } from "./replay/film";
import { cameraMode } from "./render/view";
import {
  clip,
  resetClip,
  recordClip,
  stopClip,
  share,
  canvasFile,
  capture,
  poster,
  download,
} from "./ui/share";
import { locationName } from "./ui/stations";
import { powers, zone } from "./game/track";
import {
  cupSeed,
  day,
  daily,
  countdown,
  goal,
  stages,
  Ghost,
  decode,
  encode,
} from "./replay/race";
import { unlockItem } from "./game/progress";
import {
  profile,
  mission,
  level,
  receipt,
  reward,
  tasks,
  shopping,
  shop,
  choices,
  loadout,
} from "./game/progress";
import { restore, save } from "./core/storage";
import "./ui/style.css";
import { initialize, gameplay, draw, gl, resize } from "./render/view";
import { adapt, quality } from "./render/quality";
import { listenTilt, stopTilt, requestTilt } from "./core/tilt";
import { input, pad } from "./core/input";
import { Rival, awardWin, divisions } from "./game/rival";
import { Run, bot } from "./game/run";

import { quiet, announce, chatter } from "./audio/announcements";
import { audio, passBy, unlock, sound, tone } from "./audio/synth";
import { button as b, t, prefs } from "./ui/menu";

let boardMode = "daily",
  scope = "today";
const film = new Film();
let slow = 0,
  position = 0,
  revived = false,
  paid = false;
const params = new URLSearchParams(location.search);
cameraMode.clip = params.get("clip") === "1";
const challenge = decode(
  params.get("challenge") ??
    new URLSearchParams(location.hash.slice(1)).get("challenge"),
);
let rival: Rival | undefined;
let division = 0;
let ghost: Ghost | undefined,
  stage = 1,
  date = day(),
  won = false;
const ui = document.querySelector("main")!,
  mute = document.createElement("button"),
  toast = document.createElement("div");
mute.id = "mute";
mute.ariaLabel = "Mute";
toast.id = "toast";
document.body.append(mute, toast);
let timer = 0;
function note(text: string) {
  toast.textContent = text;
  clearTimeout(timer);
  timer = window.setTimeout(() => (toast.textContent = ""), 1000);
}
function apply() {
  writeLocal("settings", JSON.stringify(prefs));
  Object.assign(sound, prefs);
  quality.saver = !!prefs.saver;
  quality.camera = Number(prefs.camera);
  quality.mode = String(prefs.quality);
  if (quality.mode !== "Auto" || quality.saver) adapt(60);
  quality.reduced = !!prefs.reduced;
  quality.colorblind = !!prefs.colorblind;
  document.body.classList.toggle("reduced", !!prefs.reduced);
  document.body.classList.toggle("contrast", !!prefs.contrast);
  document.body.classList.toggle("left", !!prefs.left);
  document.documentElement.lang = String(prefs.language);
  if (prefs.mute) quiet();
  mute.textContent = sound.mute ? "×" : "♫";
}
apply();
mute.onclick = () => {
  unlock();
  prefs.mute = !prefs.mute;
  apply();
  tone(660);
};
let g = new Run(12),
  state = "Home",
  mode = "Play",
  training = false;
function panel(title: string, html: string) {
  quiet();
  stopTilt();
  state = title;
  if (preview) refreshPreview();
  document.body.classList.remove("streak");
  ui.innerHTML =
    '<section class="panel"><h2>' +
    t(title) +
    "</h2>" +
    html +
    b("Home") +
    "</section>";
}
function iconButton(id: string, label = id, primary = false, glyph = id) {
  return b(id, label, primary).replace(">", ">" + icon(glyph));
}
function menuButton(id: string) {
  return iconButton(id, id, id === "Play");
}
function home() {
  stopTilt();
  cameraMode.fly = false;
  gameplay(false);
  state = "Home";
  if (preview) refreshPreview();
  g = new Run(12);
  ui.innerHTML =
    '<div class="balance">' +
    icon("coin") +
    profile.coins +
    "<i>★ " +
    profile.best.toLocaleString() +
    '</i></div><div class="title"><small>ISLAND LINE · SRI LANKA</small>TRAIN SURF<strong>RUSH</strong></div><div class="dock">' +
    (challenge ? b("Challenge", "Beat " + challenge.score) : "") +
    menuButton("Play") +
    '<div class="row">' +
    menuButton("Daily") +
    menuButton("Journey") +
    menuButton("Ghost") +
    '</div><div class="row">' +
    menuButton("Shop") +
    menuButton("Missions") +
    menuButton("Scores") +
    menuButton("Settings") +
    "</div></div>";
}
let selected: Mode = "Endless";
let personal = false,
  departure = 0,
  tripLength = 384;
function prepare() {
  if (
    mode === "Ghost" &&
    !decode(readLocal("ghost" + day())) &&
    !decode(readLocal("personalBest"))
  ) {
    panel("Ghost", t("ghostHelp") + b("Play", "Endless", true) + b("Daily"));
    return;
  }
  const desc =
    mode === "Cup"
      ? t("Cup rules")
      : mode === "Tour"
        ? locationName(departure * 384) +
          " → " +
          locationName((departure * 384 + tripLength) % 2304) +
          " · " +
          tripLength +
          " m"
        : mode === "Daily"
          ? daily() +
            " · " +
            dailyGoal(day()).label +
            " · " +
            profile.streak +
            ' 🔥 <span id="reset">' +
            countdown() +
            "</span>"
          : mode === "Journey"
            ? t("Stage") +
              " " +
              stage +
              " · " +
              stages[stage - 1]
                .join(" m / ")
                .replace(/ m \/ (\d+) m \/ /, " m / $1 coins / ") +
              " slides"
            : mode === "Ghost"
              ? personal
                ? t("Personal best") +
                  " · " +
                  decode(readLocal("personalBest"))?.score
                : "Best Daily · " +
                  (decode(readLocal("ghost" + day()))?.score ||
                    "Set a Daily score first")
              : mode === "Challenge"
                ? "Beat " + challenge?.score
                : t("Endless");
  state = mode;
  document.body.classList.remove("streak");
  ui.innerHTML =
    '<section class="panel setup"><header><h2>' +
    t(mode) +
    "</h2>" +
    (mode === "Play"
      ? '<button class="garage-link" data-id="Garage">' +
        icon("Runner") +
        t("Gear") +
        "</button>"
      : "") +
    (mode === "Play" ? modeMenu(selected, division) : "<p>" + desc + "</p>") +
    '</header><div class="equipment">' +
    (mode === "Cup"
      ? "<strong>Ravi · " + t("Tea Boost") + "</strong>"
      : choices(icon)) +
    "</div><footer>" +
    menuButton("Home") +
    b("Start", "Start", true).replace(">", ">" + icon("Play")) +
    "</footer></section>";
  ui.querySelector("#gear0")?.parentElement?.insertAdjacentHTML(
    "afterbegin",
    portrait(),
  );
  syncBoost();
  // Let the controls paint, then warm the gameplay renderer before Start.
  if (preview)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (preview && state === mode && ui.querySelector(".setup"))
          interactive();
      }),
    );
}
function syncBoost() {
  const select = ui.querySelector<HTMLSelectElement>("#gear4");
  if (!select) return;
  for (const option of select.options) {
    const k = Number(option.value);
    option.disabled =
      (k === 3 && mode === "Play" && selected === "One Life") ||
      (k === 1 && mode === "Tour" && departure === 3);
  }
  select.value = String(profile.equip);
  if (!select.selectedOptions.length || select.selectedOptions[0].disabled)
    select.value = "-1";
}
let preview: Worker | undefined;
const background = document.createElement("canvas");
let dirty = true;
addEventListener("resize", () => {
  dirty = true;
});
function refreshPreview() {
  dirty = true;
  if (gl) resize();
  preview?.postMessage({
    animate: state === "Home",
    dpr: devicePixelRatio,
    width: innerWidth,
    height: innerHeight,
    saver: quality.saver,
    intro: !!prefs.intro,
    decal: profile.decal,
    gear: profile.gear,
    reduced: quality.reduced,
    colorblind: quality.colorblind,
    tier: quality.tier,
  });
}
function interactive() {
  if (preview) introTicks = 300;
  preview?.terminate();
  preview = undefined;
  background.remove();
  if (!gl)
    try {
      initialize(document.createElement("canvas"));
      dirty = true;
    } catch {
      ui.textContent =
        "WebGL 2 is unavailable. Enable hardware acceleration and reload.";
      return false;
    }
  return true;
}
function attract() {
  if (!background.transferControlToOffscreen || cameraMode.clip || debug)
    return interactive();
  try {
    const canvas = background.transferControlToOffscreen();
    preview = new Worker(new URL("./render/attract.ts", import.meta.url), {
      type: "module",
    });
    preview.onerror = preview.onmessage = () => interactive();
    document.body.prepend(background);
    preview.postMessage(
      {
        canvas,
        dpr: devicePixelRatio,
        width: innerWidth,
        height: innerHeight,
        saver: quality.saver,
        intro: !!prefs.intro,
        decal: profile.decal,
        gear: profile.gear,
        reduced: quality.reduced,
        colorblind: quality.colorblind,
        tier: quality.tier,
      },
      [canvas],
    );
    window.onresize = refreshPreview;
    return true;
  } catch {
    return interactive();
  }
}
let tiltTarget: number | undefined;
function resume() {
  tiltTarget = undefined;
  if (!interactive()) return;
  gameplay(true);
  state = "run";
  if (prefs.tilt && !cameraMode.clip)
    listenTilt(
      (value) => {
        tiltTarget = value;
      },
      tiltFailed,
      Number(prefs.tiltGain),
    );
  frames = 0;
  startTime = last = performance.now();
  acc = 0;
  ui.innerHTML = cameraMode.clip
    ? ""
    : hud +
      '<button aria-label="Pause" id="pause" data-id="Pause">Ⅱ</button>' +
      (prefs.tilt
        ? `<button id="recenter" aria-label="${t("Recenter")}" data-id="Recenter">◎</button>`
        : "") +
      (g.adventure && g.rider >= 0 && g.specialTick < 0
        ? '<button id="special" ' +
          (g.tick < 240 ? "disabled" : "") +
          ' data-id="Special">' +
          t(powers[g.skill]) +
          (g.tick < 240 ? " · " + Math.ceil((240 - g.tick) / 60) : "") +
          "</button>"
        : "") +
      (training
        ? '<div class="note"><span></span> ' + iconButton("Skip") + "</div>"
        : "");
}
let previous: ReturnType<typeof receipt> | undefined;
function start(fromTutorial = false) {
  const again = state === "Finish" && rival && !won ? rival.seed : undefined;
  if (state === "Finish" && rival && won)
    division = (rival.tier + 1) % divisions.length;
  resetClip();
  introTicks = 300;
  extras = "";
  previous = undefined;
  cameraMode.fly = !!prefs.intro && !fromTutorial && !quality.saver;
  film.count = film.length = 0;
  film.highlight[119].multi = 1;
  slow = 0;
  revived = false;
  paid = false;
  won = false;
  date = day();
  training = !!prefs.tutorial;
  const race =
    mode === "Challenge"
      ? challenge
      : mode === "Ghost"
        ? decode(
            personal ? readLocal("personalBest") : readLocal("ghost" + date),
          )
        : null;
  ghost = race ? new Ghost(race) : undefined;
  g = new Run(
    race?.seed ??
      again ??
      (mode === "Cup"
        ? cupSeed(date)
        : mode === "Journey"
          ? stage * 137
          : mode === "Daily" || mode === "Ghost"
            ? date
            : undefined),
  );
  if (race) {
    g.expanded = race.expanded === true;
    g.rules = race.rules ?? 1;
  }
  if (training) g.expanded = false;
  if (!training) {
    g.rider = race && !race.adventure ? (race.rider ?? -1) : profile.gear[0];
    g.depart(race?.departure ?? (mode === "Tour" ? departure : 0));
  }
  if (!training) {
    g.variant = race?.variant ?? (mode === "Play" ? selected : "Endless");
    g.tricks = race ? !!race.tricks : true;
  }
  rival =
    g.variant === "Rival Rush" && !race
      ? new Rival(g.seed, division)
      : undefined;
  g.tickets = !training && mode === "Play" && g.variant === "Endless";
  g.adventure = !training && (!race || !!race.adventure);
  if (
    !training &&
    (mode === "Cup" ||
      (mode === "Challenge" &&
        race?.seed === cupSeed(date) &&
        race.rider === 0))
  ) {
    g.rider = 0;
  } else loadout(g);

  if (!training) {
    g.board =
      race?.board ??
      (race || mode === "Cup" || !boardUnlocked(profile.board)
        ? 0
        : profile.board);
    g.pet = profile.pet;
    g.outfit = profile.masterKit && mastered(g.rider);
  }
  if (!training && mode === "Daily" && profile.day !== date) {
    profile.streak = profile.day === date - 1 ? profile.streak + 1 : 1;
    profile.day = date;
    save();
  }
  resume();
}
function finish() {
  quiet();
  if (!g.dead) {
    card();
    return;
  }
  stopTilt();
  state = "replay";
  position = 0;
  ui.innerHTML =
    '<div class="note">' +
    iconButton("SkipReplay", "Skip", false, "Skip") +
    "</div>";
  recordClip(gl.domElement, () => {
    const row = ui.querySelector(".finish [data-id=Highlight]")?.parentElement;
    if (row && !row.querySelector("[data-id=Clip]"))
      row.insertAdjacentHTML("beforeend", iconButton("Clip", "Save clip"));
  });
}
let extras = "";
function bank() {
  if (paid || cameraMode.clip || g.practice) return;
  paid = true;
  if (
    !revived &&
    mode === "Daily" &&
    g.score > (decode(readLocal("ghost" + date))?.score ?? -1)
  ) {
    const code = encode(g);
    if (code.length <= 100000) writeLocal("ghost" + date, code);
  }
  if (won && mode === "Journey") {
    if (stage === profile.stage) profile.stage = Math.min(12, stage + 1);
    unlockItem([1, 4, 7, 10][Math.floor((stage - 1) / 3)]);
  }
  if (
    !revived &&
    !cameraMode.clip &&
    g.variant === "Endless" &&
    ["Play", "Daily", "Journey", "Cup"].includes(mode)
  )
    enqueue(g, mode, date, stage);
  if (
    !revived &&
    mode === "Play" &&
    g.variant === "Endless" &&
    g.score > (decode(readLocal("personalBest"))?.score ?? -1)
  ) {
    const code = encode(g);
    if (code.length <= 100000) writeLocal("personalBest", code);
  }
  if (won && mode === "Tour")
    profile.routes |= 1 << ((departure + tripLength / 384) % 6);
  if (mode === "Cup" && !revived && !training) {
    profile.cupBest = Math.max(
      profile.cup === g.seed ? profile.cupBest : 0,
      g.score,
    );
    profile.cup = g.seed;
  }
  extras = bankExtras(g, mode === "Daily" ? date : null, previous);
  const unlocked = mastered(g.rider),
    pro = boardUnlocked(2);
  reward(g, previous);
  if (rival && won) {
    const prize = awardWin(profile, rival.tier);
    if (prize)
      extras += (extras ? " · " : "") + t(divisions[rival.tier]) + " +" + prize;
  }
  if (!unlocked && mastered(g.rider)) extras += " · " + t("Master kit");
  if (!pro && boardUnlocked(2)) extras += " · " + t("Stunt board");
  save();
}
function title() {
  if (g.variant !== "Endless") return t(g.variant);
  return mode === "Daily"
    ? daily(date)
    : mode === "Journey"
      ? t("Stage") + " " + stage
      : mode === "Play"
        ? t("Endless")
        : t(mode);
}
function card() {
  stopClip();
  cameraMode.photo = false;
  bank();
  stopTilt();
  state = "Finish";
  document.body.classList.remove("streak");
  ui.innerHTML = `<section class="panel finish">
    <header>
      <h2>${won ? t("Victory!") : g.outcome === "lost" && !g.dead ? t("Time up") : t("Finish")}</h2>
      <p>${title()} · ${locationName(g.d, undefined, g.origin)}</p>
      <h1>${g.score.toLocaleString()} <small>${g.variant === "Coin Rush" ? t("Coins") : "pts"}</small></h1>
      <div id="rank">${icon("Scores")}${t("Best")} ${(mode === "Cup" ? profile.cupBest : g.variant !== "Endless" ? profile.arcadeBest[modes.indexOf(g.variant)] : profile.best).toLocaleString()}</div>
      ${extras ? `<div class="prizes">${extras}</div>` : ""}
      ${rival ? `<div class="prizes">${t(divisions[rival.tier])} · ${t("Rival")} · ${rival.scoreAt(g.metres)} pts</div>` : ""}
      ${ticketSummary(g)}
      <div class="run-stats">
        <span>${Math.floor(g.metres)} m</span>
        <span>${icon("coin")}${g.coins}</span>
        <span>×${g.max}</span>
        ${g.perfect ? "<span>" + icon("Highlight") + g.perfect + "</span>" : ""}
      </div>
    </header>
    <footer>
      ${iconButton("Retry", rival ? (won ? "Next race" : "Rematch") : "Retry", true)}
      ${!revived && !won && g.canRevive ? iconButton("Revive", "Revive · free") : ""}
      <div class="row">${iconButton("Share")}${iconButton("Photo")}${iconButton("Story")}</div>
      <div class="row">${iconButton("Highlight")}${clip ? iconButton("Clip", "Save clip") : ""}</div>
      ${iconButton("Home")}
    </footer>
  </section>`;
}
function choose(id: string) {
  unlock();
  if (/^Division[0-2]$/.test(id)) {
    division = Number(id.slice(-1));
    for (const item of ui.querySelectorAll("#divisions button"))
      item.setAttribute(
        "aria-pressed",
        String(item.getAttribute("data-id") === id),
      );
    return;
  }
  if (/^(Album|Prize)[0-2]$/.test(id)) {
    const page = Number(id.slice(-1));
    if (id.startsWith("Prize")) {
      const bonus = claimPage(page);
      if (!bonus) return;
      save();
      note("+" + bonus + " " + t("Coins"));
      tone(880, 0.28, 0.12, false, "sine", 1320);
    }
    const section = ui.querySelector("#album")!;
    section.innerHTML = album(page);
    section
      .querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      ?.focus({ preventScroll: true });
    return;
  }
  if (/^avatar[0-3]$/.test(id)) {
    profile.avatar = Number(id.slice(-1));
    save();
    for (const btn of ui.querySelectorAll(".avatar-row button"))
      btn.setAttribute(
        "aria-pressed",
        String(btn.getAttribute("data-id") === id),
      );
    return;
  }
  if (["Import", "Export", "Upload", "Restore"].includes(id)) {
    void transfer(id);
    return;
  }
  if (/^stop[0-5]$/.test(id)) {
    departure = Number(id.slice(4));
    panel("Journey", routeMap(departure));
    return;
  }
  if (/^trip[12]$/.test(id) && unlocked(departure)) {
    tripLength = Number(id.slice(-1)) * 384;
    mode = "Tour";
    prepare();
    return;
  }
  if (id.startsWith("stage")) {
    stage = +id.slice(5);
    prepare();
    return;
  }
  const scroll = ui.querySelector(".panel")?.scrollTop ?? 0;
  if (id.startsWith("buy")) {
    shopping(+id.slice(3));
    refreshPreview();
    save();
    id = "Shop";
  }
  switch (id) {
    case "Scores":
      panel(id, scores(enabled, boardMode, scope));
      document.querySelector<HTMLInputElement>("#nickname")!.value =
        profile.name;
      ui.querySelector("#profile-name")!.textContent = profile.name;
      if (enabled)
        void board(document.querySelector("#board")!, boardMode, scope);
      break;
    case "Revive":
      if (revived || !g.canRevive) return;
      resetClip();
      revived = true;
      g.dead = false;
      g.chase = 0;
      g.reviveTick = g.tick;
      g.power[3] = 480;
      previous = receipt(g);
      paid = false;
      resume();
      break;
    case "SkipReplay":
    case "Back":
      card();
      break;
    case "Share":
      void share(g, title())
        .then(note)
        .catch(() => note("Sharing unavailable"));
      break;
    case "Photo":
      state = "Photo";
      cameraMode.photo = true;
      ui.innerHTML =
        '<div class="note">' + b("Save", "Save image") + b("Back") + "</div>";
      break;
    case "Save":
      draw(g);
      void canvasFile(gl.domElement).then((f) =>
        download(f, "island-line.png"),
      );
      break;
    case "Story":
      void poster(g, true).then((f) => download(f, "story.png"));
      break;
    case "Clip":
      if (clip)
        download(clip, clip.type.includes("mp4") ? "rush.mp4" : "rush.webm");
      else note("Clip unavailable");
      break;
    case "Highlight":
      position = 0;
      state = "highlight";
      ui.innerHTML = "";
      break;
    case "Shop":
      panel(
        id,
        '<div class="shopbar">' +
          t("Level") +
          " " +
          level() +
          " · " +
          icon("coin") +
          profile.coins +
          "</div>" +
          shop(),
      );
      ui.querySelector(".panel")!.scrollTop = scroll;
      break;
    case "Special":
      if (state === "run" && !cameraMode.clip && g.activate()) {
        document.getElementById("special")?.remove();
        note(t(powers[g.skill]));
      }
      break;
    case "Garage":
      panel("Gear", garage() + b("ReturnPlay", "Play", true));
      break;
    case "ReturnPlay":
      mode = "Play";
      prepare();
      break;
    case "Champion":
      if (level() >= 5) {
        profile.champion = !profile.champion;
        save();
        choose("Scores");
        showBoardTab(ui, "Profile");
      }
      break;
    case "Spin": {
      const result = spin();
      if (!result) break;
      save();
      const wheel = document.getElementById("wheel")!;
      const button =
        document.querySelector<HTMLButtonElement>('[data-id="Spin"]')!;
      button.disabled = true;
      wheel.style.transform = "rotate(" + (1440 - result.index * 60) + "deg)";
      button.textContent = "+" + result.amount + " " + t("Coins");
      break;
    }
    case "Box":
      note(openBox());
      save();
      panel("Missions", missionBoard());
      showBoardTab(ui, "Passport");
      break;
    case "Passport":
    case "Profile":
    case "Records":
    case "Display":
    case "Controls":
    case "Audio":
    case "Goals":
    case "Badges":
      showBoardTab(ui, id);
      break;
    case "Missions":
      panel(id, missionBoard());
      break;
    case "Home":
      cameraMode.photo = false;
      home();
      break;
    case "Journey":
      mode = id;
      departure = 0;
      panel(id, routeMap(departure));
      break;
    case "Island":
    case "Stages":
      showBoardTab(ui, id);
      break;
    case "Cup":
    case "Play":
    case "Daily":
    case "Challenge":
      mode = id;
      prepare();
      break;
    case "Ghost":
      if (decode(readLocal("personalBest"))) {
        panel(
          "Ghost",
          b("BestRace", "Personal best", true) +
            (decode(readLocal("ghost" + day()))
              ? b("DailyRace", "Daily")
              : b("Daily")),
        );
        break;
      }
      personal = false;
      mode = id;
      prepare();
      break;
    case "BestRace":
    case "DailyRace":
      personal = id === "BestRace";
      mode = "Ghost";
      prepare();
      break;
    case "Start":
    case "Retry":
      start();
      break;
    case "Recenter":
      if (state === "run") {
        resume();
        note(t("Hold steady"));
      }
      break;
    case "Pause":
      if (state !== "run") return;
      panel("Pause", b("Resume", "Resume", true) + b("Retry"));
      break;
    case "Skip":
      prefs.tutorial = false;
      apply();
      start(true);
      break;
    case "Resume":
      resume();
      break;
    case "Settings":
      panel(id, settings());
      break;
    default:
      panel(id, "");
  }
}
ui.onclick = (e) => {
  const id = (e.target as HTMLElement).closest("button")?.dataset.id;
  if (id) {
    tone(420, 0.095, 0.12, false, "triangle", 640);
    choose(id);
  }
};
ui.oninput = (e) => {
  const el = e.target;
  if (el instanceof HTMLInputElement && el.type === "range") {
    const value = el.nextElementSibling;
    if (value instanceof HTMLOutputElement)
      value.value = rangeLabel(el.id, el.valueAsNumber);
  }
};
function tiltFailed() {
  tiltTarget = undefined;
  ui.querySelector("#recenter")?.remove();
  prefs.tilt = false;
  apply();
  const toggle = ui.querySelector<HTMLInputElement>("#tilt");
  if (toggle) toggle.checked = false;
  const help = ui.querySelector("#tiltStatus");
  if (help) help.textContent = t("tiltError");
  else note(t("tiltError"));
}
ui.onchange = async (e) => {
  const el = e.target as HTMLInputElement;
  if (el.id === "variant" && modes.includes(el.value as Mode)) {
    selected = el.value as Mode;
    ui.querySelector<HTMLElement>("#divisions")!.hidden =
      selected !== "Rival Rush";
    ui.querySelector("#objective")!.textContent = t(selected + " hint");
    syncBoost();
    return;
  }
  if (el.id === "saveFile" && el.files?.[0]) {
    await transfer("File", el.files[0]);
    el.value = "";
    return;
  }
  if (
    el.id === "boardChoice" ||
    el.id === "petChoice" ||
    el.id === "masterKit"
  ) {
    if (el.id === "boardChoice" && boardUnlocked(+el.value))
      profile.board = +el.value;
    if (el.id === "petChoice") profile.pet = +el.value;
    if (el.id === "masterKit") profile.masterKit = el.checked;
    save();
    return;
  }
  if (el.id === "decal") {
    profile.decal = Number(el.value);
    save();
    refreshPreview();
    return;
  }
  if (el.id === "localBoard") {
    profile.localBoard = el.checked;
    save();
    return;
  }
  if (el.id === "nickname") {
    profile.name = el.value.trim() || "Rider";
    ui.querySelector("#profile-name")!.textContent = profile.name;
    save();
    void post("player", { nickname: profile.name }).catch(() => {});
  }
  if (el.id === "country" || el.id === "scope" || el.id === "boardMode") {
    if (el.id === "scope") scope = el.value;
    else if (el.id === "boardMode") boardMode = el.value;
    const results = document.createElement("div");
    results.id = "board";
    results.setAttribute("aria-live", "polite");
    document.getElementById("board")!.replaceWith(results);
    void board(results, boardMode, scope);
  }
  if (el.id.startsWith("gear")) {
    const i = +el.id.slice(4);
    if (i === 4) profile.equip = +el.value;
    else profile.gear[i] = +el.value;
    if (i === 0 || i === 1) {
      const avatar = ui.querySelector(".portrait");
      if (avatar) avatar.outerHTML = portrait();
    }
    refreshPreview();
    save();
  }
  if (el.id === "tilt") {
    const help = ui.querySelector("#tiltStatus")!;
    help.textContent = "";
    stopTilt();
    if (el.checked) {
      el.disabled = true;
      const granted = await requestTilt();
      el.disabled = false;
      if (!el.isConnected) return;
      if (!granted) return tiltFailed();
      listenTilt(null, tiltFailed);
    }
  }
  if (el.id in prefs) {
    prefs[el.id] =
      el.type === "checkbox"
        ? el.checked
        : el.type === "range"
          ? +el.value
          : el.value;
    apply();
    refreshPreview();
    if (el.id === "language") choose("Settings");
  }
};
function action(a: string) {
  unlock();
  if (a === "p") {
    if (state === "run") choose("Pause");
    else if (state === "Pause") resume();
  } else if (state === "run") {
    g.log.push(g.tick * 4 + "lrud".indexOf(a));
    g.act(a);
  } else if (a === "u") {
    if (state === "Home") choose("Play");
    else if (state === "Finish") start();
    else if (state === mode && ui.querySelector("[data-id=Start]")) start();
  }
}
input(action);
addEventListener("keydown", (e) => {
  if (state === "run" && e.code === "KeyE" && !e.repeat) choose("Special");
});
onblur = () => {
  if (state === "run") choose("Pause");
};
document.onvisibilitychange = () => {
  if (document.hidden && state === "run") choose("Pause");
};
let introTicks = 0;
function tick() {
  if (state === "replay" || state === "highlight") {
    position += state === "replay" ? 0.3 : 0.5;
    if (
      position >=
      (state === "replay"
        ? Math.min(film.count, 120) + (quality.reduced ? 0 : 12)
        : film.length)
    )
      card();
    return;
  }
  if (state === "Home") {
    if (preview) return;
    if (
      !debug &&
      prefs.intro &&
      !quality.reduced &&
      !quality.saver &&
      introTicks < 300
    ) {
      if (++introTicks < 162) return;
    } else introTicks = 300;
    bot(g);
    g.step();
    if (g.dead) g = new Run(12);
    return;
  }
  if (state !== "run") return;
  if (training) {
    g.power[4] = 2;
    if (g.tick >= 1200) {
      choose("Skip");
      return;
    }
  }
  if (cameraMode.clip && params.has("bot")) bot(g);
  if (tiltTarget !== undefined) {
    g.steer(tiltTarget);
    tiltTarget = undefined;
  }
  ghost?.advance();
  // The pacer runs six metres up the track, taking the same 384 m course.
  if (rival) while (!rival.outcome && rival.d < g.d + 6) rival.advance();
  const before = g.d;
  const stamps = ticketCount(g);
  g.step();
  if (g.tickets && !cameraMode.clip && ticketCount(g) > stamps) {
    tone(698, 0.26, 0.1, false, "sine", 1396);
    if (!prefs.reduced)
      document
        .getElementById("ticket")
        ?.animate(
          [
            { transform: "scale(.94)" },
            { transform: "scale(1.08)", filter: "brightness(1.45)" },
            { transform: "scale(1)" },
          ],
          { duration: 420 },
        );
  }
  if (
    !training &&
    !cameraMode.clip &&
    before % 384 < 226 &&
    g.d % 384 >= 226 &&
    zone(g.d) !== 3
  )
    announce(g.d, g.origin);
  if (!training && !cameraMode.clip) {
    const line = passBy(g, before);
    if (line) chatter(line);
  }
  audio(g);
  if (g.tick <= 240 && (g.tick % 60 === 0 || g.tick === 1)) {
    const button = document.querySelector<HTMLButtonElement>("#special");
    if (button) {
      button.disabled = g.tick < 240;
      button.textContent =
        t(powers[g.skill]) +
        (button.disabled ? " · " + Math.ceil((240 - g.tick) / 60) : "");
    }
  }
  if (
    !training &&
    !g.practice &&
    mode !== "Cup" &&
    !(challenge?.seed === cupSeed(date) && mode === "Challenge")
  )
    for (let i = 0; i < 3; i++)
      if (!g.flags[i] && mission(g, i)) {
        g.flags[i] = true;
        g.missions++;
        g.bonus();
        if (!cameraMode.clip) note(tasks[i] + " ✓ +50 🟡");
      }
  if (
    !training &&
    !cameraMode.clip &&
    !g.practice &&
    Math.floor((before - g.origin) / 300) < Math.floor(g.metres / 300)
  )
    note(t("Mystery box") + " +1");
  if (!quality.reduced && !cameraMode.clip) {
    document.body.classList.toggle(
      "streak",
      (!!g.power[4] && !training) || (g.d % 384 < 48 && g.d % 384 > 16),
    );
    if (!g.timed && g.event === "Close call!") slow = 12;
    if (!g.timed && g.hopAt === before && g.onBranch) slow = 16;
    if (
      g.event === "Crash" ||
      g.event === "Inspector!" ||
      (zone(g.d) === 4 && g.d % 384 < 0.5)
    ) {
      document.body.animate(
        [{ filter: "brightness(2)" }, { filter: "brightness(1)" }],
        { duration: 280 },
      );
    }
  }
  if (slow) slow--;
  if (g.event && g.event !== "coin" && g.event !== g.letters) {
    if (!cameraMode.clip)
      note(
        t(g.event) +
          (g.event === "Close call!" && g.combo > 1 ? " ×" + g.combo : ""),
      );
    if (prefs.haptics) navigator.vibrate?.(30);
  }
  film.push(g);
  won =
    !training &&
    ((mode === "Journey" && goal(g, stage)) ||
      (mode === "Tour" && g.metres >= tripLength));
  if (g.outcome === "won") won = true;
  if (g.outcome || won) {
    if (rival) won = !g.dead && g.score > rival.score;
    if (ghost) won = g.score > ghost.race.score;
    slow = 0;
    finish();
    return;
  }
  if (!cameraMode.clip && g.tick % 5 === 1) {
    updateHud(
      g,
      mode === "Journey"
        ? stages[stage - 1][0]
        : mode === "Tour"
          ? tripLength
          : 0,
      ghost?.race.score,
      training,
      rival?.scoreAt(g.metres),
    );
    if (training) {
      const lesson = Math.floor(g.tick / 300);
      const done =
        lesson === 0
          ? g.lane !== 0
          : lesson === 1
            ? !!g.jump
            : lesson === 2
              ? !!g.slide
              : g.coins >= 10;
      document.querySelector(".note span")!.textContent =
        ["← →", "↑ " + t("Jump"), "↓ " + t("Slide"), "🟡 ×10"][lesson] +
        (done ? " ✓" : "");
    }
  }
}
let last = 0,
  acc = 0,
  frames = 0,
  startTime = 0;
const pose = new MotionFrame(0),
  ghostPose = new MotionFrame(0);
let renderedState = "";
const debug = location.search.includes("debug=1");
function frame(now: number) {
  if (
    (state === "Home" || (quality.saver && state === "run")) &&
    now - last < 31
  ) {
    requestAnimationFrame(frame);
    return;
  }
  pad(action);
  acc +=
    Math.min(
      state === "run" && g.tick < 60 ? 1 / 24 : 0.1,
      Math.max(0, now - last) / 1000,
    ) * (slow && state === "run" ? 0.6 : 1);
  last = now;
  while (acc >= 1 / 60) {
    acc -= 1 / 60;
    tick();
  }
  const animated =
    state === "Home" ||
    state === "run" ||
    state === "replay" ||
    state === "highlight";
  if (preview || !gl || (!animated && !dirty && renderedState === state)) {
    if (now - startTime > 1000) {
      const clock = document.querySelector("#reset");
      if (clock) clock.textContent = countdown();
      startTime = now;
    }
    requestAnimationFrame(frame);
    return;
  }
  if (now - startTime > 1000) {
    const clock = document.querySelector("#reset");
    if (clock) clock.textContent = countdown();
    if (
      state === "run" &&
      adapt((frames * (quality.saver ? 2000 : 1000)) / (now - startTime))
    )
      resize();
    if (debug)
      document.querySelector("#debug")!.textContent =
        Math.round((frames * 1000) / (now - startTime)) +
        " FPS · " +
        gl.info.render.calls +
        " calls · " +
        gl.info.render.triangles +
        " triangles · " +
        gl.info.memory.geometries +
        " buffers · Q" +
        quality.tier;
    frames = 0;
    startTime = now;
  }
  dirty = false;
  renderedState = state;
  if (state === "replay" || state === "highlight") {
    const replay = state === "replay",
      rate = replay ? 0.3 : 0.5;
    const length = replay ? Math.min(film.count, 120) : film.length;
    const time = Math.min(length - 1, position + acc * 60 * rate),
      i = Math.floor(time);
    const current = replay ? film.at(i) : film.highlight[i];
    const next =
      i + 1 >= length
        ? current
        : replay
          ? film.at(i + 1)
          : film.highlight[i + 1];
    cameraMode.crash =
      replay && !quality.reduced
        ? Math.max(0, (position - length + 1) / 12)
        : 0;
    draw(pose.sample(current, time - i, next));
    if (replay) capture(gl.domElement);
  } else {
    cameraMode.crash = g.dead && state === "Finish" && !quality.reduced ? 1 : 0;
    const alpha = animated ? acc * 60 : 0;
    cameraMode.boarding =
      state === "Home" && introTicks > 0 && introTicks < 300
        ? introTicks / 60
        : -1;
    const framePose =
      state === "Home" && introTicks < 162 ? g : pose.sample(g, alpha);
    draw(
      framePose,
      framePose.d,
      state === "run" && ghost && !ghost.outcome
        ? ghostPose.sample(ghost, alpha)
        : undefined,
      state === "run" && rival && !rival.outcome
        ? ghostPose.sample(rival, alpha)
        : undefined,
    );
  }
  frames++;
  requestAnimationFrame(frame);
}
void restore().then(() => {
  division = Math.max(
    0,
    divisions.findIndex((_, i) => !(profile.rivalWins & (1 << i))),
  );
  if (profile.arcadeBest.length === modes.length - 1)
    profile.arcadeBest.push(0);
  if (!attract()) return;
  home();
  if (cameraMode.clip) {
    mute.hidden = true;
    const original = prefs.tutorial;
    prefs.tutorial = false;
    start();
    prefs.tutorial = original;
  }
  requestAnimationFrame(frame);
});
