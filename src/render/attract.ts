import { MotionFrame } from "./motion";
import { initialize, resize, draw, cameraMode } from "./view";
import { Run, bot } from "../game/run";
import { profile } from "../game/progress";
import { quality } from "./quality";

const pose = new MotionFrame(0);
let intro = 0,
  showIntro = true;
let animate = true,
  dirty = true;
let game = new Run(12),
  last = 0,
  acc = 0;
function frame(now: number) {
  if ((animate || dirty) && now - last >= (quality.saver ? 48 : 31)) {
    dirty = false;
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= 1 / 60) {
      if (animate && showIntro && intro < 300) intro++;
      if (showIntro && intro < 162) {
        acc -= 1 / 60;
        continue;
      }
      bot(game);
      game.step();
      acc -= 1 / 60;
    }
    if (game.dead) game = new Run(12);
    cameraMode.boarding = showIntro && intro < 300 ? intro / 60 : -1;
    draw(showIntro && intro < 162 ? game : pose.sample(game, acc * 60));
  }
  requestAnimationFrame(frame);
}
self.onmessage = ({ data }) => {
  try {
    animate = data.animate ?? true;
    dirty = true;
    showIntro = !!data.intro && !data.reduced && !data.saver;
    quality.tier = data.tier;
    quality.saver = data.saver;
    profile.decal = data.decal;
    if (data.canvas) initialize(data.canvas);
    profile.gear = data.gear;
    quality.reduced = data.reduced;
    quality.colorblind = data.colorblind;
    resize(data.width, data.height, data.dpr);
    if (data.canvas) requestAnimationFrame(frame);
  } catch {
    globalThis.postMessage("fallback");
  }
};
