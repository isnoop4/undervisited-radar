// Undervisited Radar: rank the eligible games most likely to pass 100,000 visits in 30 days.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

type Game = {
  id: string;
  visits: number;
  favorites: number;
  avg_session_min: number;
  days_since_release: number;
  daily_visits: number[];
};

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

// Largest day-over-day ratio: a one-day spike shows as a big jump.
function jump(days: number[]): number {
  let top = 0;
  for (let i = 1; i < days.length; i++) top = Math.max(top, days[i] / (days[i - 1] + 1));
  return top;
}

function rank(text: string): string[] {
  const games: Game[] = JSON.parse(text).games;

  // Platform drift: how the established games' second week compares with their first.
  const drifts: number[] = [];
  for (const g of games) {
    const d = g.daily_visits;
    if (Array.isArray(d) && g.days_since_release > 60 && jump(d) < 2.6) {
      const half = d.length >> 1;
      drifts.push(Math.log((sum(d.slice(half)) + 1) / (sum(d.slice(0, half)) + 1)));
    }
  }
  const drift = drifts.length ? sum(drifts) / drifts.length : 0;

  const scored: [number, string][] = [];
  let growers = 0;
  for (const g of games) {
    // Only games under 25,000 visits may be picked; skip any record that is not usable.
    if (typeof g.id !== "string" || !Array.isArray(g.daily_visits) || !(g.visits < 25000)) continue;
    const n = Math.max(1, Math.min(g.daily_visits.length, g.days_since_release));
    const days = g.daily_visits.slice(-n);
    const logs = days.map((v) => Math.log(v + 1));
    const mean = sum(logs) / n;
    const mid = (n - 1) / 2;
    let slope = 0;
    if (n > 2) {
      let up = 0;
      let down = 0;
      logs.forEach((y, i) => {
        up += (i - mid) * (y - mean);
        down += (i - mid) ** 2;
      });
      slope = up / down;
    }
    const need = Math.log(100000 - g.visits);
    const fav = Math.log(g.favorites / Math.max(1, g.visits) + 0.01);
    const session = Math.log(g.avg_session_min + 1);
    if (g.days_since_release < 8) {
      // New launch: noisy, so its forecast carries a wider error.
      const last = days.slice(-3);
      const level = Math.log(sum(last) / last.length + 1);
      const trend = Math.max(-0.3, Math.min(0.4, slope));
      const future = 4.85 + 0.81 * level + 1.94 * drift + 0.28 * fav + 0.32 * session - 0.11 * n + 3.56 * trend;
      scored.push([(future - need) / 0.81, g.id]);
    } else if (jump(days) < 2.6 && slope >= 0.06) {
      // Steady grower: extend the fitted trend from today's fitted level.
      growers++;
      const future = 3.08 + mean + slope * mid + 9.04 * slope + 0.25 * drift + 0.34 * fav + 0.41 * session;
      scored.push([(future - need) / 0.51, g.id]);
    }
  }

  // The kind of week sets how many picks are worth making.
  const week = drift + growers / 250;
  const count = week < -0.09 ? 0 : week < 0.03 ? 2 : week < 0.065 ? 3 : week < 0.2 ? 5 : 10;
  const seen = new Set<string>();
  const usable = scored.filter(([score, id]) => Number.isFinite(score) && !seen.has(id) && seen.add(id));
  usable.sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1));
  return usable.slice(0, count).map((pick) => pick[1]);
}

for (const file of readdirSync("/input")) {
  if (!file.endsWith(".in")) continue;
  let picks: string[] = [];
  try {
    picks = rank(readFileSync("/input/" + file, "utf8"));
  } catch {}
  writeFileSync("/output/" + file.slice(0, -3) + ".out", JSON.stringify(picks));
}
