import { Run } from "../game/run";
export class Film {
  ring = Array.from({ length: 120 }, () => new Run(0));
  highlight = Array.from({ length: 120 }, () => new Run(0));
  count = 0;
  length = 0;
  push(g: Run) {
    const f = this.ring[this.count++ % 120];
    this.copy(f, g);
    if (
      this.count === 1 ||
      (g.dead && this.count < 120) ||
      g.event === "Perfect trail +5" ||
      g.event === "Close call!" ||
      (this.count > 120 && g.multi > this.highlight[119].multi) ||
      this.count === 120
    ) {
      this.length = Math.min(this.count, 120);
      for (let i = 0; i < this.length; i++)
        this.copy(
          this.highlight[i],
          this.ring[(this.count - this.length + i) % 120],
        );
    }
  }
  copy(f: Run, g: Run) {
    if (g.seed !== f.seed) for (const c of f.chunks) c.i = -999;
    f.rules = g.rules;
    f.board = g.board;
    f.pet = g.pet;
    f.outfit = g.outfit;
    f.hopAt = g.hopAt;
    f.fork = g.fork;
    f.forkStart = g.forkStart;
    f.returnAt = g.returnAt;

    f.wall = g.wall;
    f.wallSide = g.wallSide;
    f.pursuit = g.pursuit;
    f.origin = g.origin;
    f.rider = g.rider;
    f.adventure = g.adventure;
    f.variant = g.variant;
    f.trick = g.trick;
    f.trickStart = g.trickStart;
    f.tricks = g.tricks;
    f.branchStart = g.branchStart;
    f.fever = g.fever;
    f.landed = g.landed;
    f.seed = g.seed;
    f.d = g.d;
    f.tick = g.tick;
    f.lane = g.lane;
    f.x = g.x;
    f.letters = g.letters;
    f.pickupTick = g.pickupTick;
    f.pickupType = g.pickupType;
    f.lean = g.lean;
    f.impact = g.impact;
    f.radius = g.radius;
    f.dead = g.dead;
    f.slide = g.slide;
    f.jump = g.jump;
    f.drop = g.drop;
    f.dropHeight = g.dropHeight;
    f.flight = g.flight;
    f.height = g.height;
    f.cameraHeight = g.cameraHeight;
    f.speed = g.speed;
    f.multi = g.multi;
    f.chase = g.chase;
    f.lastCoin = g.lastCoin;
    for (let i = 0; i < 5; i++) f.power[i] = g.power[i];
  }
  at(index: number) {
    return this.ring[(this.count - Math.min(this.count, 120) + index) % 120];
  }
}
