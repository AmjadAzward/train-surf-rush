import {
  trailX,
  boostAt,
  boostType,
  Chunk,
  blocked,
  zone,
  words,
  routeIndex,
  powers,
} from "./track.js";
import { deadlines, type Mode } from "./modes.js";
export class Run {
  // Old ghost files keep their original pickup durations and landing rules.
  rules = 4;
  // Scenic forks share the original station distances and track clearance.
  fork = 0;
  forkStart = -384;
  returnAt = 0;
  get canFork() {
    return this.rules >= 4 && this.adventure && zone(this.d) !== 3;
  }
  get path() {
    return this.d >= this.forkStart + 96 && this.d < this.forkStart + 224
      ? this.fork
      : 0;
  }

  board = 0;
  pet = 0;
  outfit = false;
  get golden() {
    const section = Math.floor(this.d / 384);
    return (
      this.rules >= 3 &&
      this.adventure &&
      section % 6 !== 3 &&
      (Math.imul((this.seed + section * 31) ^ 0x54ba, 2654435761) >>> 0) % 5 ===
        0
    );
  }
  variant: Mode = "Endless";
  checkpoint = 0;
  tricks = false;
  trick = 0;
  trickStart = 0;
  tickets = false;
  pickups = 0;
  landedTricks = 0;
  get practice() {
    return this.variant === "Relax Mode";
  }
  get timed() {
    return this.variant === "Time Attack" || this.variant === "Coin Rush";
  }
  get remaining() {
    return Math.max(
      0,
      (this.variant === "Coin Rush" ? 60 : (deadlines[this.checkpoint] ?? 0)) *
        60 -
        this.tick,
    );
  }
  get outcome() {
    if (this.dead) return "lost";
    if (this.variant === "Rival Rush" && this.metres >= 384) return "complete";
    if (this.variant === "Treasure Hunt")
      return this.treasures >= 3 ? "won" : this.metres >= 1200 ? "lost" : "";
    if (this.variant === "Time Attack")
      return this.checkpoint === 5 ? "won" : !this.remaining ? "lost" : "";
    if (this.variant === "Coin Rush" && !this.remaining) return "complete";
    return "";
  }
  get canRevive() {
    return (
      this.dead &&
      this.variant !== "One Life" &&
      this.variant !== "Rival Rush" &&
      !this.timed &&
      !(this.variant === "Treasure Hunt" && this.metres >= 1200)
    );
  }
  pickup(i: number) {
    const k = boostType(i, this.seed);
    return k === 3 && this.variant === "One Life" ? 0 : k;
  }

  constructor(public seed = Math.floor(Math.random() * 1e8)) {}
  chunks = Array.from({ length: 8 }, () => new Chunk());
  chunk(i: number) {
    const c = this.chunks[i & 7];
    if (c.i !== i) c.set(i, this.seed);
    return c;
  }
  // Original saved ghosts retain their pre-expansion pickup and obstacle rules.
  expanded = true;
  adventure = false;
  specialTick = -1;
  treasures = 0;
  souvenirs = 0;
  get skill() {
    if (this.variant === "One Life" && this.rider === 2) return 0;
    return this.rider === 0
      ? 4
      : this.rider === 1
        ? 0
        : this.rider === 2
          ? 3
          : 2;
  }
  activate() {
    if (
      !this.adventure ||
      this.rider < 0 ||
      this.specialTick >= 0 ||
      this.tick < 240 ||
      this.dead
    )
      return false;
    this.specialTick = this.tick;
    this.power[this.skill] += this.skill === 4 ? 240 : 420;
    return true;
  }
  collectible(distance: number) {
    if (!this.adventure) return "";
    const at = distance % 384;
    if (
      (at === 178 || at === 106) &&
      this.onBranch &&
      distance < this.branchEnd
    )
      return "Treasure";
    if (at === 276 && ((this.onBranch && this.rooftop) || zone(distance) === 3))
      return "Souvenir";
    return "";
  }
  origin = 0;
  get metres() {
    return this.d - this.origin;
  }
  depart(area: number) {
    this.origin = this.d = area * 384;
    this.lastCoin = this.d / 2;
    this.last = this.d / 32;
    if (this.origin) this.height = this.roofAt(this.d);
  }
  rider = -1;
  wall = 0;
  wallSide = 0;
  jumps = 0;
  landings = 0;
  pursuit = 0;
  escapes = 0;
  charge = 0;
  fever = 0;
  combo = 0;
  comboUntil = 0;
  hops = 0;
  hopAt = -1000;
  branchStart = -1000;
  landed = -100;
  get rooftop() {
    return this.hopAt - this.branchStart > 220;
  }
  get shortcut() {
    return (
      this.adventure && this.hopAt >= 0 && this.hopAt - this.branchStart < 100
    );
  }
  get branchEnd() {
    if (this.returnAt) return this.returnAt + 14;
    return this.branchStart + (this.rooftop ? 311 : this.shortcut ? 119 : 214);
  }
  get onBranch() {
    return this.d >= this.hopAt && this.d < this.branchEnd;
  }
  get crossing() {
    return this.crossingAt(this.d);
  }
  crossingAt(distance: number) {
    if (!this.onBranch) return 0;
    const enter =
      (distance - this.hopAt) /
      (this.rooftop ? 254 - (this.hopAt - this.branchStart) : 11);
    return Math.max(0, Math.min(1, enter, (this.branchEnd - distance) / 14));
  }
  routeMixAt(distance: number) {
    const u = this.crossingAt(distance);
    return u * u * (3 - 2 * u);
  }
  get routeX() {
    if (!this.onBranch) return 0;
    return (this.rooftop ? 6 : -6.4) * this.routeMixAt(this.d);
  }
  get routeHeight() {
    return this.rooftop ? 4.23 * this.routeMixAt(this.d) : 0;
  }
  private energize(amount: number) {
    if (!this.expanded || this.fever) return;
    this.charge += amount;
    if (this.charge >= 32) {
      this.charge = 0;
      this.fever = 360;
      this.event = "Gold rush";
    }
  }
  reviveTick = 0;
  missions = 0;
  flags = [false, false, false];
  coins = 0;
  multi = 1;
  max = 1;
  chase = 0;
  streak = 0;
  trail = 0;
  perfect = 0;
  lastDodge = -100;
  impact = -100;
  near = 0;
  slides = 0;
  lastCoin = 0;
  event = "";
  letters = "";
  completed = 0;
  power = [0, 0, 0, 0, 0];
  duration = 0;
  radius = 0;
  extraDistance = 0;
  get score() {
    if (this.variant === "Rival Rush")
      return this.pickups + 3 * this.landedTricks;
    if (this.variant === "Coin Rush") return this.coins;
    return Math.floor((this.metres + this.extraDistance) * this.multi);
  }
  bonus() {
    this.multi = Math.min(10, this.multi + 1);
    this.max = Math.max(this.max, this.multi);
  }
  last = 0;
  height = 0;
  cameraHeight = 0;
  roofAt(distance: number) {
    return distance % 32 < 16 ? this.chunk(Math.floor(distance / 32)).high : 0;
  }

  log: number[] = [];
  equip = -1;
  boost = 0;
  d = 0;
  tick = 0;
  lean = 0;
  pickupTick = -100;
  pickupType = -1;
  lane = 0;
  steering: number | null = null;
  // Negative entries encode a tick and a target from -31 to 31. Existing
  // nonnegative swipe, jump and slide recordings keep their original format.
  steer(target: number, record = true) {
    const step = Math.round(Math.max(-1, Math.min(1, target)) * 31);
    if (this.steering === step / 31) return;
    this.steering = step / 31;
    if (record) this.log.push(-(this.tick * 64 + step + 32));
  }
  x = 0;
  jump = 0;
  drop = 0;
  dropHeight = 0;
  flight = 0;
  slide = 0;
  dead = false;
  speed = 15;
  pending = "";
  until = 0;
  get y() {
    if (this.wall) return 1.32 * Math.sin((Math.PI * this.wall) / 48);
    if (this.onBranch && !this.flight) {
      const u = this.crossing;
      if (u < 1) return (this.rooftop ? 10 : 7) * u * (1 - u);
    }
    return (
      this.flight ||
      this.dropHeight * (this.drop / 6) ** 2 ||
      (this.jump * (48 - this.jump)) / 275
    );
  }
  act(a: string) {
    this.pending = a;
    this.until = this.tick + 7;
  }
  protected cameraLift() {
    const offset = this.d % 32;
    return (
      this.chunk(Math.floor(this.d / 32)).high *
      Math.min(1, Math.max(0, (18 - offset) / 3), offset / 2)
    );
  }
  protected move() {
    this.flight = Math.min(4, this.flight + 0.25, this.power[1] / 4);
    if (this.drop) this.drop--;
    if (this.jump) this.jump--;
    if (this.wall) this.wall--;
    if (this.slide) this.slide--;
    if (this.tick > this.until) this.pending = "";
    if (this.pending) {
      const a = this.pending;
      if (
        this.tricks &&
        this.jump >= 26 &&
        !this.trick &&
        !this.flight &&
        !this.wall &&
        !this.onBranch &&
        a !== "d"
      ) {
        this.trick = a === "u" ? 2 : a === "l" ? -1 : 1;
        this.trickStart = this.tick;
        if (a === "u") this.pending = "";
      }
      if (a === "l" || a === "r") {
        this.steering = null;
        this.lastDodge = this.tick;
        this.lane = Math.max(-1, Math.min(1, this.lane + (a === "l" ? -1 : 1)));
        this.pending = "";
      } else if (a === "d" && this.jump && !this.flight) {
        this.dropHeight = this.y;
        this.drop = 6;
        this.jump = 0;
        this.slide = 42;
        this.pending = "";
      } else if (!this.jump && !this.slide) {
        if (a === "u") this.jump = 48;
        else this.slide = 42;
        this.pending = "";
      }
    }
    const limit = this.board === 1 ? 0.32 : 0.25;
    if (this.steering !== null) {
      const delta = this.steering * 1.75 - this.x;
      const speed = Math.max(
        -limit,
        Math.min(limit, delta * (this.board === 1 ? 0.36 : 0.28)),
      );
      this.x += Math.abs(delta) < 0.001 ? delta : speed;
      this.lean += (speed * 4 - this.lean) * 0.3;
      const lane = Math.round(this.x / 1.75);
      if (lane !== this.lane) this.lastDodge = this.tick;
      this.lane = lane;
      return;
    }
    this.lean += 0.32 * (Math.sign(this.lane * 1.75 - this.x) - this.lean);
    this.x += Math.min(limit, Math.max(-limit, this.lane * 1.75 - this.x));
  }
  private rewardLanding() {
    this.landings++;
    this.coins += this.rider === 12 ? 6 : 3;
    this.event =
      this.rider === 12 ? "Perfect landing +6" : "Perfect landing +3";
  }
  step() {
    if (this.outcome) return;
    this.tick++;
    this.event = "";
    if (this.chase) this.chase--;
    for (let j = 0; j < 5; j++) if (this.power[j]) this.power[j]--;

    if (this.fever) this.fever--;
    if (this.tick > this.comboUntil) this.combo = 0;
    const airborne = this.y > 0;
    this.move();
    const at = this.d % 384;
    if (this.rider >= 0 && (!this.practice || this.rules >= 2)) {
      if (this.jump === 48 && !this.flight) {
        this.jumps++;
        if (zone(this.d) === 3 && Math.abs(this.x) > 1.18 && at < 371) {
          this.wall = 48;
          this.wallSide = Math.sign(this.x);
          this.event = "Wall run";
        }
      }
      if (this.drop || this.flight) this.wall = 0;
      if (this.pursuit && !--this.pursuit) {
        this.coins += 20;
        this.escapes++;
        this.event = "Escaped +20";
      }
      if (
        !this.practice &&
        !this.pursuit &&
        this.metres > 0 &&
        this.metres % 768 >= 540 &&
        this.metres % 768 < 540 + this.speed / 60
      ) {
        this.pursuit = 480;
        this.event = "Inspector sprint";
      }
    }
    if (this.canFork && at < 48 && at + this.speed / 60 >= 48) {
      this.forkStart = Math.floor(this.d / 384) * 384;
      this.fork = this.x < -0.95 ? -1 : this.x > 0.95 ? 1 : 0;
      if (this.fork)
        this.event = this.fork < 0 ? "Lagoon line" : "Highland line";
    }
    const transfer = this.canFork && at >= 162 && at <= 174 && !this.flight;
    if (
      transfer &&
      this.onBranch &&
      !this.returnAt &&
      this.x > 0.95 &&
      this.jump === 48
    ) {
      this.returnAt = this.d;
      this.jump = 0;
      this.event = "Main train";
    }
    const gate =
      (transfer && this.x < -0.95) ||
      (this.adventure && at >= 72 && at <= 80 && this.x < -0.95) ||
      (at >= 136 && at <= 148 && this.x < -0.95) ||
      (at >= 238 && at <= 246 && this.x > 0.95);
    if (
      this.expanded &&
      !this.onBranch &&
      zone(this.d) !== 3 &&
      gate &&
      this.jump === 48 &&
      !this.flight
    ) {
      this.branchStart = Math.floor(this.d / 384) * 384;
      this.returnAt = 0;
      this.hopAt = this.d;
      this.jump = 0;
      this.hops++;
      this.event = this.rooftop
        ? "Station roof"
        : this.shortcut
          ? "Secret local"
          : "Hidden express";
    }

    if (this.power[2]) this.extraDistance += this.speed / 60;
    this.d += this.speed / 60;
    if (
      this.variant === "Time Attack" &&
      this.metres >= 192 * (this.checkpoint + 1)
    ) {
      this.checkpoint++;
      this.event = "Checkpoint";
    }
    if (this.trick && (this.drop || this.flight || this.wall)) this.trick = 0;
    const landed = airborne && !this.y;
    if (landed) this.landed = this.tick;
    const precise =
      landed &&
      this.rider >= 0 &&
      !this.slide &&
      !this.onBranch &&
      Math.abs(this.x - 1.75 * this.lane) < 0.14 &&
      this.tick - this.lastDodge < 23;
    if (precise && this.rules < 2) this.rewardLanding();

    this.speed =
      Math.min(26, 15 + this.metres * 0.006) +
      (this.power[4] ? 4 : this.pursuit ? 2 : 0);
    const n = Math.floor(this.d / 2);
    if (n > this.lastCoin) {
      this.lastCoin = n;
      const i = Math.floor(n / 16),
        j = n % 16,
        z = zone(this.d),
        word = words[routeIndex(this.d, this.origin)],
        station = i % 12 === 8 || i % 12 === 9,
        x = this.onBranch ? 0 : trailX(this.chunk(i), this.chunk(i + 1), j);
      if (n % 192 === 0) this.letters = "";
      if (j === 3) this.trail = 0;
      if (j >= 3 && j <= 13) {
        if (
          this.fever ||
          Math.abs(x - this.x) < 1 ||
          (this.power[0] && Math.abs(x - this.x) < 2.1 + this.radius)
        ) {
          this.trail++;
          this.pickupTick = this.tick;
          this.pickupType = -1;
          const item = this.collectible(n * 2);
          if (item === "Treasure") {
            this.treasures++;
            this.event = item;
          } else if (item === "Souvenir") {
            this.souvenirs |= 1 << z;
            this.coins += 15;
            this.event = item;
          } else if (boostAt(i, j)) {
            const k = this.pickup(i);
            this.pickupType = k;
            const duration = 480 + this.duration * 60;
            this.power[k] =
              this.rules >= 2 ? Math.max(this.power[k], duration) : duration;
            this.event = powers[k];
          } else if (j === 6) {
            this.pickupType = 5;
            this.letters += word[this.letters.length];
            this.event = this.letters;
            if (this.letters === word) {
              this.completed++;
              this.coins += this.rider === 1 ? 40 : 30;
              this.letters = "";
              this.bonus();
            }
          } else {
            this.coins +=
              (this.onBranch && !this.rooftop && this.golden
                ? 5
                : this.onBranch && this.rooftop
                  ? 3
                  : station || this.onBranch
                    ? 2
                    : 1) * (this.fever ? 2 : 1);
            if (this.path === -1 && this.pickups % 4 === 3) this.coins++;
            this.pickups++;
            this.event = "coin";
            this.energize(this.rider === 0 && this.streak % 8 === 7 ? 2 : 1);
            if (++this.streak % 8 === 0) this.bonus();
          }
          if (j === 13 && this.trail === 11) {
            this.perfect++;
            this.coins += 5;
            this.event = "Perfect trail +5";
          }
        } else this.streak = 0;
      }
    }

    const c = this.chunk(Math.floor((this.d + 16) / 32)),
      s = c.at - this.d;
    this.height = this.onBranch ? this.routeHeight : this.roofAt(this.d);
    // Ease only the camera over the edge. Foot contact follows the actual deck.
    this.cameraHeight = this.onBranch ? this.routeHeight : this.cameraLift();
    if (c.i > this.last && s <= 0) {
      this.last = c.i;
      if (this.onBranch) return;
      const hit =
        c.kind === "gap" || c.kind === "step"
          ? this.y < 0.69
          : blocked(c, this.x) &&
            (c.kind === "cargo" ||
              (c.kind === "rock" ? this.y < 1.65 : !this.slide));
      if (
        hit &&
        !this.practice &&
        !this.wall &&
        !this.power[1] &&
        !this.power[4]
      ) {
        this.impact = this.tick;
        this.pursuit = 0;
        this.combo = 0;
        this.streak = 0;
        if (this.variant === "One Life") {
          this.dead = true;
          this.event = "Crash";
        } else if (this.power[3]) {
          this.power[3] = 0;
          this.event = "Shield";
        } else if (this.variant === "Coin Rush") {
          this.coins = Math.max(0, this.coins - 5);
          this.event = "Dropped coins";
        } else if (this.chase) {
          this.dead = true;
          this.event = "Crash";
        } else {
          this.chase = 600;
          this.event = "Inspector!";
        }
      } else if (!hit) {
        if (this.slide && blocked(c, this.x) && c.kind !== "cargo") {
          this.slides++;
          if (this.rider === 2) this.coins += 2;
        }
        if (
          (this.tick - this.lastDodge < 13 &&
            Math.abs(this.x - c.lane * 1.75) < 2 &&
            c.kind === "cargo") ||
          (this.slide && this.slide < 10)
        ) {
          this.near++;
          this.bonus();
          this.event = "Close call!";
          if (this.expanded) {
            this.combo++;
            this.comboUntil = this.tick + 420;
            this.coins += 2 * (Math.min(this.combo, 5) - 1);
            this.energize(8);
          }
        }
      }
    }
    // Resolve the obstacle first. A crash or a consumed shield is not a clean landing.
    if (precise && this.rules >= 2 && this.tick - this.impact > 22)
      this.rewardLanding();
    if (this.trick && !this.jump) {
      if (this.impact < this.trickStart) {
        this.landedTricks++;
        this.coins += (this.board === 2 ? 6 : 3) + (this.path === 1 ? 5 : 0);
        this.event =
          this.path === 1
            ? this.board === 2
              ? "Hill trick +11"
              : "Hill trick +8"
            : this.board === 2
              ? "Board trick +6"
              : this.trick === 2
                ? "Backflip +3"
                : "Spin +3";
      }
      this.trick = 0;
    }
  }
}

export function bot(g: Run) {
  const c = g.chunk(Math.floor(g.d / 32) + 1);
  if (c.at - g.d < g.speed * 0.32) {
    if (c.kind === "cargo") {
      const target = c.lane === -1 ? 1 : -1;
      if (g.lane !== target) g.act(g.lane < target ? "r" : "l");
    } else g.act(["gap", "step", "rock"].includes(c.kind) ? "u" : "d");
  }
}
