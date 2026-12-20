import { Chunk, blocked, zone, words, powers } from "./track.js";
export class Run {
  constructor(public seed = Math.floor(Math.random() * 1e8)) {}
  chunks = Array.from({ length: 8 }, () => new Chunk());
  chunk(i: number) {
    const c = this.chunks[i & 7];
    if (c.i !== i) c.set(i, this.seed);
    return c;
  }
  reviveTick = 0;
  missions = 0;
  flags = [false, false, false];
  coins = 0;
  multi = 1;
  max = 1;
  chase = 0;
  streak = 0;
  near = 0;
  slides = 0;
  lastCoin = 0;
  event = "";
  letters = "";
  completed = 0;
  power = [0, 0, 0, 0, 0];
  duration = 0;
  radius = 0;
  get score() {
    return Math.floor(this.d * this.multi * (this.power[2] ? 2 : 1));
  }
  bonus() {
    this.multi = Math.min(10, this.multi + 1);
    this.max = Math.max(this.max, this.multi);
  }
  last = 0;
  height = 0;

  log: number[] = [];
  equip = -1;
  boost = 0;
  d = 0;
  tick = 0;
  lane = 0;
  x = 0;
  jump = 0;
  slide = 0;
  dead = false;
  speed = 15;
  pending = "";
  until = 0;
  get y() {
    return this.power[1] ? 4 : (this.jump * (48 - this.jump)) / 275;
  }
  act(a: string) {
    this.pending = a;
    this.until = this.tick + 7;
  }
  step() {
    if (this.dead) return;
    this.tick++;
    this.event = "";
    if (this.chase) this.chase--;
    for (let j = 0; j < 5; j++) if (this.power[j]) this.power[j]--;

    if (this.jump) this.jump--;
    if (this.slide) this.slide--;
    if (this.pending && this.tick <= this.until) {
      const a = this.pending;
      if (a === "l" || a === "r") {
        this.lane = Math.max(-1, Math.min(1, this.lane + (a === "l" ? -1 : 1)));
        this.pending = "";
      } else if (!this.jump && !this.slide) {
        if (a === "u") this.jump = 48;
        else this.slide = 42;
        this.pending = "";
      }
    }
    this.x += Math.min(0.25, Math.max(-0.25, this.lane * 1.75 - this.x));
    this.d += this.speed / 60;

    this.speed = Math.min(26, 15 + this.d * 0.004) + (this.power[4] ? 4 : 0);
    const n = Math.floor(this.d / 4);
    if (n > this.lastCoin) {
      this.lastCoin = n;
      const i = Math.floor(n / 8),
        j = n % 8,
        z = zone(this.d),
        word = words[z],
        station = i % 12 === 8 || i % 12 === 9,
        x = station ? 1.75 : this.chunk(i).lane * 1.75;
      if (n % 96 === 0) this.letters = "";
      if (j >= 2 && j <= 6) {
        if (
          Math.abs(x - this.x) < 1 ||
          (this.power[0] && Math.abs(x - this.x) < 2.1 + this.radius)
        ) {
          if (j === 4 && i % 3 === 2) {
            const k = (i + this.seed) % 5;
            this.power[k] = 480 + this.duration * 60;
            this.event = powers[k];
          } else if (j === 3) {
            this.letters += word[this.letters.length];
            this.event = this.letters;
            if (this.letters === word) {
              this.completed++;
              this.coins += 30;
              this.letters = "";
              this.bonus();
            }
          } else {
            this.coins += station ? 2 : 1;
            this.event = "coin";
            if (++this.streak % 8 === 0) this.bonus();
          }
        } else this.streak = 0;
      }
    }

    const c = this.chunk(Math.floor((this.d + 16) / 32)),
      s = c.at - this.d;
    const floor = this.chunk(Math.floor(this.d / 32));
    this.height =
      floor.high *
      Math.max(
        0,
        Math.min(1, (floor.at + 19 - this.d) / 3, (this.d - floor.at + 2) / 2),
      );
    if (c.i > this.last && s <= 0) {
      this.last = c.i;
      const hit =
        c.kind === "gap" || c.kind === "step"
          ? this.y < 0.69
          : blocked(c, this.x) &&
            (c.kind === "cargo" ||
              (c.kind === "rock" ? this.y < 1.65 : !this.slide));
      if (hit && !this.power[1] && !this.power[4]) {
        if (this.power[3]) {
          this.power[3] = 0;
          this.event = "Shield";
        } else if (this.chase) {
          this.dead = true;
          this.event = "Crash";
        } else {
          this.chase = 600;
          this.event = "Inspector!";
        }
      } else if (!hit) {
        if (this.slide && blocked(c, this.x) && c.kind !== "cargo")
          this.slides++;
        if (
          (Math.abs(this.x - c.lane * 1.75) < 2 && c.kind === "cargo") ||
          (this.slide && this.slide < 10)
        ) {
          this.near++;
          this.bonus();
          this.event = "Close call!";
        }
      }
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
