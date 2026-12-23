import { routeIndex } from "../game/track";
import { prefs, t } from "../ui/menu";
import { locationName, stops } from "../ui/stations";
import { stopRoadside } from "./roadside";
import { tone } from "./synth";

let speaking = false;
export function quiet() {
  stopRoadside();
  if (speaking) window.speechSynthesis?.cancel();
  speaking = false;
}
export function chatter(words: string) {
  if (
    !prefs.announcements ||
    prefs.mute ||
    !prefs.sfx ||
    speaking ||
    !window.speechSynthesis ||
    !window.SpeechSynthesisUtterance ||
    speechSynthesis.speaking ||
    speechSynthesis.pending
  )
    return;
  const voices = speechSynthesis
    .getVoices()
    .filter((v) => v.localService && /^si([-_]|$)/i.test(v.lang));
  if (!voices.length) return;
  const line = new SpeechSynthesisUtterance(words);
  line.voice = voices[words.length % voices.length];
  line.lang = line.voice.lang;
  line.volume = Number(prefs.sfx) * 0.64;
  line.rate = 1.05;
  line.onend = line.onerror = () => {
    speaking = false;
  };
  speaking = true;
  speechSynthesis.speak(line);
}
export function announce(distance: number, origin = 0) {
  if (prefs.mute || !prefs.sfx) return;
  tone(659, 0.53, 0.09);
  tone(988, 0.75, 0.055);
  if (
    !prefs.announcements ||
    !window.speechSynthesis ||
    !window.SpeechSynthesisUtterance
  )
    return;
  const voices = speechSynthesis.getVoices().filter((v) => v.localService);
  const voice =
    voices.find((v) => v.lang.startsWith(String(prefs.language))) ??
    voices.find((v) => v.lang.startsWith("en"));
  if (!voice) return;
  const language = voice.lang.split("-")[0];
  const stop = stops[routeIndex(distance, origin)];
  if (!stop) return;
  const text =
    (language === prefs.language ? t("Arriving at") : "Arriving at") +
    " " +
    stop[language === "ta" ? 1 : language === "si" ? 0 : 2] +
    ", " +
    locationName(distance, language, origin);
  const line = new SpeechSynthesisUtterance(text);
  line.voice = voice;
  line.lang = voice.lang;
  line.rate = 0.95;
  line.volume = Number(prefs.sfx);
  line.onend = line.onerror = () => {
    speaking = false;
  };
  speaking = true;
  speechSynthesis.speak(line);
}
