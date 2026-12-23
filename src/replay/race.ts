import { modes, type Mode } from "../game/modes.js";
import { Run } from "../game/run.js";
export const day = () => Math.floor(Date.now() / 86400000);
export const daily = (d = day()) => "Daily #" + (d - 19722);
export const countdown = () =>
  new Date(86400000 - (Date.now() % 86400000)).toISOString().slice(11, 19);
export const stages = [
  [250, 0, 0],
  [320, 12, 0],
  [400, 0, 3],
  [480, 25, 0],
  [580, 12, 4],
  [700, 32, 3],
  [800, 40, 0],
  [900, 0, 10],
  [1050, 55, 6],
  [1200, 65, 10],
  [1500, 80, 15],
  [2000, 100, 18],
];
export function goal(g: Run, n: number) {
  const [d, c, s] = stages[n - 1];
  return g.d >= d && g.coins >= c && g.slides >= s;
}
export const cupSeed = (date = day()) => 70000000 + Math.floor((date + 3) / 7);
export type Race = {
  board?: number;
  rules?: number;
  variant?: Mode;
  tricks?: boolean;
  adventure?: boolean;
  specialTick?: number;
  rider?: number;
  departure?: number;
  expanded?: boolean;
  reviveTick?: number;
  seed: number;
  score: number;
  log: number[];
  duration: number;
  radius: number;
  equip: number;
  boost: number;
};
export function record(g: Run) {
  return {
    board: g.board,
    rules: g.rules,
    variant: g.variant,
    tricks: g.tricks,
    adventure: g.adventure,
    specialTick: g.specialTick,
    rider: g.rider,
    departure: g.origin / 384,
    expanded: g.expanded,
    reviveTick: g.reviveTick,
    seed: g.seed,
    score: g.score,
    log: g.log,
    duration: g.duration,
    radius: g.radius,
    equip: g.equip,
    boost: g.boost,
  };
}
export function encode(g: Run) {
  return btoa(JSON.stringify(record(g)))
    .replaceAll("+", "-")
    .replaceAll("/", "_");
}
export function decode(code: string | null): Race | null {
  if (!code || code.length > 100000) return null;
  try {
    const r: Race = JSON.parse(
      atob(code.replaceAll("-", "+").replaceAll("_", "/")),
    );
    if (
      [r.seed, r.score, r.duration, r.radius, r.boost, r.equip].every(
        Number.isSafeInteger,
      ) &&
      validRoute(r) &&
      r.seed >= 0 &&
      r.seed <= 1e8 &&
      r.score >= 0 &&
      r.equip >= -1 &&
      r.equip < 5 &&
      r.duration >= 0 &&
      r.duration <= 4 &&
      r.radius >= 0 &&
      r.radius <= 4 &&
      r.boost >= 0 &&
      r.boost <= 10 &&
      Array.isArray(r.log) &&
      r.log.every(Number.isSafeInteger)
    )
      return r;
  } catch {
    return null;
  }
  return null;
}
export function validRoute(r: Race) {
  return (
    (r.rules === undefined ||
      r.rules === 1 ||
      r.rules === 2 ||
      r.rules === 3 ||
      r.rules === 4) &&
    (r.board === undefined ||
      r.board === 0 ||
      ((r.rules === 3 || r.rules === 4) && (r.board === 1 || r.board === 2))) &&
    (r.variant === undefined || modes.includes(r.variant)) &&
    (r.tricks === undefined || typeof r.tricks === "boolean") &&
    (r.adventure === undefined || typeof r.adventure === "boolean") &&
    (r.specialTick === undefined ||
      r.specialTick === -1 ||
      (r.adventure === true &&
        Number.isSafeInteger(r.specialTick) &&
        r.specialTick >= 240)) &&
    [-1, 0, 1, 2, 12].includes(r.rider ?? -1) &&
    [0, 1, 2, 3, 4, 5].includes(r.departure ?? 0)
  );
}
export function inputTick(entry: number) {
  return Math.floor(entry < 0 ? -entry / 64 : entry / 4);
}
export class Ghost extends Run {
  cursor = 0;
  constructor(public race: Race) {
    super(race.seed);
    this.board = race.board ?? 0;
    this.rules = race.rules ?? 1;
    this.variant = race.variant ?? "Endless";
    this.tricks = !!race.tricks;
    this.adventure = !!race.adventure;
    this.rider = race.rider ?? -1;
    this.depart(race.departure ?? 0);
    this.expanded = race.expanded === true;
    this.duration = race.duration;
    this.radius = race.radius;
    if (race.equip >= 0) this.power[race.equip] = race.boost * 60;
  }
  advance() {
    if (this.canRevive && this.race.reviveTick === this.tick) {
      this.dead = false;
      this.chase = 0;
      this.power[3] = 480;
    }
    if (this.outcome) return;
    while (
      this.cursor < this.race.log.length &&
      inputTick(this.race.log[this.cursor]) === this.tick
    ) {
      const entry = this.race.log[this.cursor++];
      if (entry < 0) this.steer(((-entry % 64) - 32) / 31, false);
      else this.act("lrud"[entry & 3]);
    }
    if (this.tick === this.race.specialTick) this.activate();
    this.step();
  }
}
