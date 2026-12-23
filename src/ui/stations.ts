import { routeIndex } from "../game/track";

import { prefs } from "./menu";

// Sri Lankan locations along the fictional Island Line.
const areas = [
  ["ගාල්ල", "காலி", "Galle"],
  ["රඹුක්කන", "ரம்புக்கனை", "Rambukkana"],
  ["මහනුවර", "கண்டி", "Kandy"],
  ["හැටන්", "ஹட்டன்", "Hatton"],
  ["ඇල්ල", "எல்ல", "Ella"],
  ["බදුල්ල", "பதுளை", "Badulla"],
  ["මීගමුව", "நீர்கொழும்பு", "Negombo"],
  ["අනුරාධපුරය", "அனுராதபுரம்", "Anuradhapura"],
  ["දඹුල්ල", "தம்புள்ளை", "Dambulla"],
  ["කඩුගන්නාව", "கடுகண்ணாவை", "Kadugannawa"],
  ["හපුතලේ", "ஹப்புத்தளை", "Haputale"],
  ["මන්නාරම", "மன்னார்", "Mannar"],
  ["ත්‍රිකුණාමලය", "திருகோணமலை", "Trincomalee"],
  ["පොළොන්නරුව", "பொலன்னறுவை", "Polonnaruwa"],
  ["මාතලේ", "மாத்தளை", "Matale"],
  ["ඉදල්ගස්හින්න", "இடல்கஸ்ஹின்ன", "Idalgashinna"],
  ["දියතලාව", "தியத்தலாவை", "Diyatalawa"],
  ["හම්බන්තොට", "அம்பாந்தோட்டை", "Hambantota"],
] as const;
export function locationName(
  distance: number,
  language = prefs.language,
  origin = 0,
) {
  return areas[routeIndex(distance, origin)][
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
  ["කලපු තොට", "களப்புத் துறை", "Lagoon Pier"],
  ["සුදු වැව", "வெள்ளைக் குளம்", "White Tank"],
  ["ගල් ලෙන", "கற்குகை", "Rock Cave"],
  null,
  ["තේ කන්ද", "தேயிலை மலை", "Tea Ridge"],
  ["සුළං තුඩුව", "காற்று முனை", "Wind Point"],
  ["නිල් බොක්ක", "நீலக் குடா", "Blue Bay"],
  ["ගල් උයන", "கல் பூங்கா", "Stone Garden"],
  ["කුරුඳු වත්ත", "கறுவாத் தோட்டம்", "Cinnamon Grove"],
  null,
  ["පයින් කැලේ", "பைன் காடு", "Pine Woods"],
  ["ලුණු ලේවාය", "உப்பளம்", "Salt Pan"],
];
export function stationSign(distance: number, origin = 0, fresh = false) {
  const area = routeIndex(distance, origin);
  const sign = document.getElementById("stop")!;
  const at = distance % 384;
  if (fresh && at >= 55 && at < 78) {
    if (sign.dataset.stop !== "stamp") {
      sign.dataset.stop = "stamp";
      sign.hidden = false;
      sign.textContent =
        "✓ " + locationName(distance, undefined, origin) + " +25";
    }
    return;
  }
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
