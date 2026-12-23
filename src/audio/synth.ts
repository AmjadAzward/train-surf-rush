import { loadRoadside, roadside } from "./roadside";
import { rainFloor } from "../game/modes";
import { rainAt } from "../game/weather";
import { zone } from "../game/track";
import { Run } from "../game/run";
export const sound = { music: 0.38, sfx: 0.6, mute: false };
let ctx: AudioContext | undefined,
  echo: DelayNode,
  wet: GainNode,
  next = 0,
  beat = 0;
// Two groups of three pulses, with offbeat plucks and a longer answering phrase.
const tune = [
  0, 4, 7, 9, -1, 7, 4, 2, 0, 2, -1, 4, 7, 9, 12, 14, -1, 12, 9, 7, 4, 2, -1,
  -1,
];
const root = [196, 174.61, 220, 164.81, 196, 233.08];
let nextMusic = 0;
function music(now: number, region: number, speed: number) {
  if (now < nextMusic || sound.music === 0) return;
  const interval = 60 / (3 * (105 + Math.min(26, speed - 15) * 1.65));
  nextMusic = now + interval;
  const pulse = beat % 6,
    base = root[region],
    degree = tune[beat % tune.length];
  if (pulse === 0 || pulse === 3) {
    tone(
      pulse === 0 ? 188 : 244,
      0.19,
      0.32,
      true,
      "sine",
      pulse === 0 ? 61 : 92,
    );
    tone(base / 2, 0.31, 0.21, true, "triangle");
  } else {
    tone(650, 0.056, 0.082, true, "triangle", 170);
    if (pulse === 2 || pulse === 5)
      tone(base * 1.5, 0.089, 0.127, true, "triangle", base * 1.46);
  }
  if (degree >= 0) {
    const freq = base * 2 ** (degree / 12);
    tone(freq, interval * 1.92, 0.19, true, "triangle", freq * 0.995);
    if (region === 2 || region === 5 || speed > 20)
      tone(freq * 2, interval * 1.78, 0.072, true, "sine", freq * 2.008);
  }
  beat++;
}
const scale = [0, 3, 5, 7, 10, 12, 10, 7, 3, 5, 0, 7];
export function unlock() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    loadRoadside(ctx);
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
export function passBy(g: Run, before: number) {
  if (ctx && !sound.mute && sound.sfx > 0 && !g.dead)
    return roadside(ctx, before, g.d, g.seed, g.speed, sound.sfx);
}
export function audio(g: Run) {
  if (!ctx || sound.mute) return;
  const z = zone(g.d);
  if (
    g.tick % 660 === 270 &&
    Math.max(rainFloor(g.variant, g.d), rainAt(g.seed, g.d)) > 0.65
  ) {
    ambience(0.48, 185);
    tone(72, 0.82, 0.18, false, "sine", 29);
  }
  music(ctx.currentTime, z, g.speed);
  wet.gain.value = z === 3 ? 0.45 : 0;
  if (ctx.currentTime >= next) {
    if (sound.sfx > 0 && !g.dead) {
      const rain = Math.max(rainFloor(g.variant, g.d), rainAt(g.seed, g.d));
      if (rain > 0 || z === 0)
        ambience(0.033 * rain + (z === 0 ? 0.022 : 0), rain > 0 ? 3200 : 750);
      if (z === 1 && g.tick % 180 < 12)
        tone(1380, 0.18, 0.026, false, "sine", 2280);
      if (z === 2 && g.d % 384 > 195 && g.d % 384 < 252)
        tone(185, 0.14, 0.18, false, "triangle", 62);
    }
    next = ctx.currentTime + 3 / g.speed;
    tone(143, 0.06, 0.1, false, "triangle", 39);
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

let noise: AudioBuffer | undefined;
function ambience(volume: number, frequency: number) {
  if (!ctx) return;
  if (!noise) {
    noise = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * 0.5),
      ctx.sampleRate,
    );
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const node = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  node.buffer = noise;
  filter.type = "lowpass";
  filter.frequency.value = frequency;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume * sound.sfx, now + 0.12);
  gain.gain.linearRampToValueAtTime(0, now + 0.38);
  node.connect(filter).connect(gain).connect(ctx.destination);
  node.start(now, Math.random() * 0.1);
}
