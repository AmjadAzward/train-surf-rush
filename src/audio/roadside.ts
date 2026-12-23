import { encounter, type Clip } from "../game/encounters";
import ele from "./clips/ele.mp3";
import shop from "./clips/shop.mp3";
import birds from "./clips/birds.mp3";
import tuk from "./clips/tuk.mp3";

const clips = { ele, shop, birds, tuk };
const levels = { ele: 0.85, shop: 0.57, birds: 0.4, tuk: 0.32 };
const buffers = new Map<Clip, AudioBuffer>();
let active: AudioBufferSourceNode | undefined;
export function loadRoadside(ctx: AudioContext) {
  for (const key of Object.keys(clips) as Clip[]) {
    void fetch(clips[key])
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => buffers.set(key, buffer))
      .catch(() => {
        /* Keep controls and existing effects available offline. */
      });
  }
}
export function stopRoadside() {
  active?.stop();
  active = undefined;
}
export function roadside(
  ctx: AudioContext,
  before: number,
  d: number,
  seed: number,
  speed: number,
  volume: number,
) {
  if (Math.floor(before) === Math.floor(d)) return;
  const cue = encounter(Math.floor(d), seed);
  if (!cue) return;
  const [key, at, line] = cue;
  const buffer = key && buffers.get(key);
  if (key && buffer) {
    stopRoadside();
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      pan = ctx.createStereoPanner();
    const now = ctx.currentTime,
      approach = (at - (d % 384)) / speed;
    const peak = levels[key] * volume;
    source.buffer = buffer;
    gain.gain.setValueAtTime(peak * 0.45, now);
    gain.gain.linearRampToValueAtTime(peak, now + approach * 0.7);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + Math.min(buffer.duration, approach + 1.65),
    );
    pan.pan.value = key === "birds" ? -0.4 : 0.44;
    source.connect(pan).connect(gain).connect(ctx.destination);
    active = source;
    source.onended = () => {
      if (active === source) active = undefined;
    };
    source.start();
  }
  return line;
}
