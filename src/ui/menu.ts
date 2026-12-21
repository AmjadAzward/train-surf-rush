import en from "../../public/locales/en.json";
import si from "../../public/locales/si.json";
import ta from "../../public/locales/ta.json";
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
  ...JSON.parse(
    typeof window === "undefined" ? "{}" : localStorage.settings || "{}",
  ),
} as Record<string, string | number | boolean>;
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
