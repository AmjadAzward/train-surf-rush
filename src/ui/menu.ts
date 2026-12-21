import en from "../../public/locales/en.json";
import si from "../../public/locales/si.json";
import ta from "../../public/locales/ta.json";
import { storedObject } from "../core/local";
export const prefs = {
  language: "en",
  quality: "Auto",
  reduced:
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  contrast: false,
  left: false,
  colorblind: false,
  haptics: true,
  tilt: false,
  tiltGain: 1,
  camera: 1,
  saver: false,
  intro: true,
  announcements: true,
  sensitivity: 26,
  music: 0.38,
  sfx: 0.6,
  mute: false,
  tutorial: true,
} as Record<string, string | number | boolean>;
const stored = storedObject("settings");
for (const key of Object.keys(prefs)) {
  const value = stored[key];
  if (typeof value === typeof prefs[key])
    prefs[key] = value as (typeof prefs)[string];
}
for (const [key, min, max] of [
  ["camera", 0.8, 1.4],
  ["tiltGain", 0.5, 2],
  ["sensitivity", 12, 60],
  ["sfx", 0, 1],
  ["music", 0, 1],
] as const) {
  prefs[key] = Math.max(min, Math.min(max, Number(prefs[key])));
}
export function t(key: string) {
  const dict: Record<string, string> =
    prefs.language === "si" ? si : prefs.language === "ta" ? ta : en;
  return dict[key] || key;
}
export function button(id: string, name = id, primary = false) {
  return (
    '<button data-id="' +
    id +
    '" class="' +
    (primary ? "primary" : "") +
    '">' +
    t(name) +
    "</button>"
  );
}
