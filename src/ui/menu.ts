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
export function settings() {
  return (
    Object.keys(prefs)
      .filter((k) => k !== "mute")
      .map((k) => {
        const v = prefs[k],
          opts =
            k === "language"
              ? ["en", "si", "ta"]
              : ["Auto", "Low", "Medium", "High"];
        return (
          "<label>" +
          t(k) +
          (typeof v === "string"
            ? '<select id="' +
              k +
              '">' +
              opts
                .map(
                  (o) =>
                    "<option " +
                    (o === v ? "selected" : "") +
                    ">" +
                    o +
                    "</option>",
                )
                .join("") +
              "</select>"
            : '<input id="' +
              k +
              '" ' +
              (typeof v === "boolean"
                ? "type=checkbox " + (v ? "checked" : "")
                : 'type=range min="' +
                  (k === "sensitivity" ? 12 : 0) +
                  '" max="' +
                  (k === "sensitivity" ? 60 : 1) +
                  '" step=".01" value="' +
                  v +
                  '"') +
              ">") +
          "</label>"
        );
      })
      .join("") +
    "<small>" +
    t(
      "Progress stays on this device. Submitted scores and nicknames are public.",
    ) +
    "</small>"
  );
}
