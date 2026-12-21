import { zone } from "../game/track";
import { Run } from "../game/run";
export const sound = { music: 0.38, sfx: 0.6, mute: false };
let ctx: AudioContext | undefined,
  echo: DelayNode,
  wet: GainNode,
  next = 0,
  beat = 0;
const scale = [0, 3, 5, 7, 10, 12, 10, 7, 3, 5, 0, 7];
export function unlock() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    echo = ctx.createDelay();
    echo.delayTime.value = 0.21;
    wet = ctx.createGain();
    echo.connect(wet).connect(ctx.destination);
  }
  void ctx.resume();
}
export function tone(
  hz: number,
  length = 0.12,
  volume = 0.15,
  music = false,
  wave: OscillatorType = "sine",
  end = hz,
) {
  if (!ctx || sound.mute) return;
  const t = ctx.currentTime,
    o = ctx.createOscillator(),
    v = ctx.createGain();
  o.type = wave;
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(end, t + length);
  v.gain.value = volume * (music ? sound.music : sound.sfx);
  v.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(v);
  v.connect(ctx.destination);
  v.connect(echo);
  o.start();
  o.stop(t + length);
}
export function audio(g: Run) {
  if (!ctx || sound.mute) return;
  const z = zone(g.d);
  wet.gain.value = z === 3 ? 0.45 : 0;
  if (ctx.currentTime >= next) {
    next = ctx.currentTime + 3 / g.speed;
    tone(143, 0.06, 0.1, false, "triangle", 39);
    if (++beat % 4 === 0) tone(130, 0.24, 0.27, true, "sine", 40);
    if (beat % 2 || g.speed > 20)
      tone(
        220 * 2 ** ((scale[beat % 12] + z) / 12),
        0.32,
        0.18,
        true,
        "triangle",
      );
    if (z > 0 && beat % 4 === 2) tone(110 * 2 ** (z / 12), 0.48, 0.18, true);
    if (g.d % 384 < 50) tone(72, 0.36, 0.035, false, "sawtooth", 45);
    if (Math.abs((g.d % 384) - 256) < 2) tone(880, 0.8);
  }
  if (g.event === "coin") {
    const pitch = 587 * 2 ** (scale[g.streak % 8] / 12);
    tone(pitch, 0.146, 0.145);
    tone(pitch * 2.004, 0.09, 0.042);
  } else if (g.pickupTick === g.tick && g.pickupType >= 0) {
    tone(392, 0.21, 0.15, false, "triangle", 784);
    tone(587, 0.32, 0.14, false, "sine", 1174);
    tone(880, 0.44, 0.08, false, "sine", 1760);
  } else if (g.event === "Crash" || g.event === "Inspector!")
    tone(155, 0.42, 0.26, false, "sawtooth", 26);
  else if (g.event) tone(440, 0.39, 0.22, false, "sine", 1318);
  if (g.jump === 48) tone(230, 0.19, 0.1, false, "triangle", 710);
  if (g.slide === 42) tone(330, 0.17, 0.09, false, "triangle", 80);
}
