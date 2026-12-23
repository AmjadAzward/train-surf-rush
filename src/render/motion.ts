import { Run } from "../game/run";

// Project just the next movement tick on a reusable copy. Never advance
// pickups, collisions, score or the input log while drawing a partial tick.
export class MotionFrame extends Run {
  private elevation: number | undefined;
  override get y() {
    return this.elevation ?? super.y;
  }
  sample(g: Run, alpha: number, next?: Run): Run {
    if (alpha <= 0 || g.dead) return g;
    if (this.seed !== g.seed) {
      this.seed = g.seed;
      for (const c of this.chunks) c.i = -999;
    }
    this.elevation = undefined;
    this.rules = g.rules;
    this.board = g.board;
    this.pet = g.pet;
    this.outfit = g.outfit;
    this.d = g.d;
    this.expanded = g.expanded;
    this.hopAt = g.hopAt;
    this.fork = g.fork;
    this.forkStart = g.forkStart;
    this.returnAt = g.returnAt;

    this.wall = g.wall;
    this.wallSide = g.wallSide;
    this.pursuit = g.pursuit;
    this.origin = g.origin;
    this.rider = g.rider;
    this.adventure = g.adventure;
    this.variant = g.variant;
    this.trick = g.trick;
    this.trickStart = g.trickStart;
    this.tricks = g.tricks;
    this.branchStart = g.branchStart;
    this.landed = g.landed;
    this.fever = g.fever;
    this.tick = g.tick + 1;
    this.x = g.x;
    this.lean = g.lean;
    this.lane = g.lane;
    this.steering = g.steering;
    this.jump = g.jump;
    this.drop = g.drop;
    this.dropHeight = g.dropHeight;
    this.slide = g.slide;
    this.flight = g.flight;
    this.pending = g.pending;
    this.until = g.until;
    this.power[1] = Math.max(0, g.power[1] - 1);
    if (!next) this.move();
    const end = next ?? this;
    if (!next) this.d = g.d + g.speed / 60;
    this.elevation = g.y + alpha * (end.y - g.y);
    this.x = g.x + alpha * (end.x - g.x);
    this.lean = g.lean + alpha * (end.lean - g.lean);
    this.flight = g.flight + alpha * (end.flight - g.flight);
    this.wall = !g.wall && end.wall ? 48 : g.wall + alpha * (end.wall - g.wall);
    // The slide countdown starts at 42. Blend its entry from the standing pose.
    this.slide =
      !g.slide && end.slide
        ? 43 - alpha
        : g.slide + alpha * (end.slide - g.slide);
    if (g.trick) this.jump = Math.max(0, g.jump - alpha);
    // A queued input belongs to the next tick. Never show a negative trick phase.
    this.trick = g.trick;
    this.trickStart = g.trickStart;
    this.tick = g.tick + alpha;
    this.speed = g.speed;
    this.d = g.d + alpha * (next ? next.d - g.d : g.speed / 60);
    this.height = this.onBranch ? this.routeHeight : this.roofAt(this.d);
    this.cameraHeight = next
      ? g.cameraHeight + alpha * (next.cameraHeight - g.cameraHeight)
      : this.onBranch
        ? this.routeHeight
        : this.cameraLift();
    this.chase = g.chase;
    this.lastCoin = g.lastCoin;
    this.letters = g.letters;
    this.radius = g.radius;
    for (let i = 0; i < 5; i++) this.power[i] = g.power[i];
    return this;
  }
}
