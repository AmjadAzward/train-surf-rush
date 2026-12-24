import { Run, bot } from "./run.js";
import { trailX } from "./track.js";

export const divisions = ["Bronze", "Silver", "Gold"] as const;
export const purses = [25, 50, 100];
export function awardWin(
  wallet: { rivalWins: number; coins: number },
  tier: number,
) {
  if (
    !Number.isInteger(tier) ||
    tier < 0 ||
    tier >= divisions.length ||
    wallet.rivalWins & (1 << tier)
  )
    return 0;
  wallet.rivalWins |= 1 << tier;
  wallet.coins += purses[tier];
  return purses[tier];
}
// A separate simulation lets the opponent see the same barriers without
// consuming the player's pickups or sending inputs to the player's replay.
export class Rival extends Run {
  // The visible runner leads by six metres. Reveal each point only when
  // the player crosses the same mark, including trick landings between coins.
  private marks: number[] = [];
  private visible = 0;
  scoreAt(distance: number) {
    while (
      this.visible < this.marks.length &&
      this.marks[this.visible] <= distance
    )
      this.visible++;
    return this.visible;
  }
  constructor(
    seed: number,
    readonly tier = 0,
  ) {
    super(seed);
    this.variant = "Rival Rush";
    this.tricks = true;
    this.rider = [2, 1, 12][tier];
    this.x = 1.75;
    this.lane = 1;
  }
  advance() {
    if (this.outcome) return;
    const i = Math.floor(this.d / 32),
      next = this.chunk(i + 1);
    const gap = next.at - this.d;
    if (gap < this.speed * 0.36) bot(this);
    else if (this.jump === 39 && (this.tier > 0 || i % 2 === 0)) this.act("u");
    else if (
      this.tick % 12 === 0 &&
      gap > 10 &&
      (i + this.seed) % 3 <= this.tier
    ) {
      const path = trailX(this.chunk(i), next, Math.floor((this.d % 32) / 2));
      const lane = Math.round(path / 1.75);
      if (this.lane !== lane) this.act(lane > this.lane ? "r" : "l");
    }
    this.step();
    while (this.marks.length < this.score) this.marks.push(this.d);
  }
}
