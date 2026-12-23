import { Run, bot } from "./run.js";
import { trailX } from "./track.js";

// A separate simulation lets the opponent see the same barriers without
// consuming the player's pickups or sending inputs to the player's replay.
export class Rival extends Run {
  constructor(seed: number) {
    super(seed);
    this.variant = "Rival Rush";
    this.tricks = true;
    this.rider = [1, 2, 12][seed % 3];
    this.x = 1.75;
    this.lane = 1;
  }
  advance() {
    if (this.outcome) return;
    const i = Math.floor(this.d / 32),
      next = this.chunk(i + 1);
    const gap = next.at - this.d;
    if (gap < this.speed * 0.36) bot(this);
    else if (this.jump === 39) this.act("u");
    else if (this.tick % 12 === 0 && gap > 10 && (i + this.seed) % 3 === 0) {
      const path = trailX(this.chunk(i), next, Math.floor((this.d % 32) / 2));
      const lane = Math.round(path / 1.75);
      if (this.lane !== lane) this.act(lane > this.lane ? "r" : "l");
    }
    this.step();
  }
}
