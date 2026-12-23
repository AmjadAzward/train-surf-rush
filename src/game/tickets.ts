import type { Run } from "./run";

// Targets accumulate within one run. Payouts are banked separately from score.
export const tickets = [
  { name: "Coast ticket", pickups: 8, tricks: 1, distance: 100, payout: 15 },
  { name: "Hill ticket", pickups: 25, tricks: 3, distance: 320, payout: 35 },
  { name: "Island ticket", pickups: 55, tricks: 5, distance: 700, payout: 75 },
];
export function ticketCount(g: Run) {
  if (!g.tickets) return 0;
  let count = 0;
  for (const t of tickets) {
    if (
      g.pickups < t.pickups ||
      g.landedTricks < t.tricks ||
      g.metres < t.distance
    )
      break;
    count++;
  }
  return count;
}
export function ticketCoins(g: Run) {
  const count = ticketCount(g);
  let sum = 0;
  for (let i = 0; i < count; i++) sum += tickets[i].payout;
  return sum;
}
