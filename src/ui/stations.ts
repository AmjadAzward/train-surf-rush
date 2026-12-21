import { zone } from "../game/track";

import { prefs } from "./menu";

// Sri Lankan locations along the fictional Island Line.
const areas = [
  ["ගාල්ල", "காலி", "Galle"],
  ["රඹුක්කන", "ரம்புக்கனை", "Rambukkana"],
  ["මහනුවර", "கண்டி", "Kandy"],
  ["හැටන්", "ஹட்டன்", "Hatton"],
  ["ඇල්ල", "எல்ல", "Ella"],
  ["බදුල්ල", "பதுளை", "Badulla"],
] as const;
export function locationName(distance: number, language = prefs.language) {
  return areas[zone(distance)][
    language === "si" ? 0 : language === "ta" ? 1 : 2
  ];
}

// Fictional stops shown in travel order. The tunnel stretch has no platform.
export const stops = [
  ["මුතු තොට", "முத்துத் துறை", "Pearl Pier"],
  ["මල් කැලේ", "மலர்க் காடு", "Flower Grove"],
  ["මීදුම් කන්ද", "பனி மலை", "Mist Hill"],
  null,
  ["සඳ වැව", "நிலா ஏரி", "Moon Lake"],
  ["පහන් ගම", "விளக்கு கிராமம்", "Lantern Village"],
];
export function stationSign(distance: number) {
  const area = zone(distance);
  const sign = document.getElementById("stop")!;
  const at = distance % 384;
  const stop =
    at < 55 ? areas[area] : at >= 226 && at < 297 ? stops[area] : null;
  if (!stop) {
    if (!sign.hidden) sign.hidden = true;
    return;
  }
  if (sign.hidden || sign.dataset.stop !== stop[2]) {
    sign.dataset.stop = stop[2];
    sign.hidden = false;
    sign.innerHTML =
      '<span lang="si">' +
      stop[0] +
      '</span><span lang="ta">' +
      stop[1] +
      '</span><strong lang="en">' +
      stop[2] +
      "</strong>";
  }
}
