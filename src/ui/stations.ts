import { zone } from "../game/track";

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
  const stop = stops[zone(distance)];
  const sign = document.getElementById("stop")!;
  const at = distance % 384;
  if (!stop || at < 226 || at >= 297) {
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
