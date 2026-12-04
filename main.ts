import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const S = (a) => a.reduce((x, y) => x + y, 0);
const J = (d) => d.slice(1).every((v, i) => v / (d[i] + 1) < 2.6);
for (const e of readdirSync("/input")) {
if (e.endsWith(".in")) {
let o = [];
try {
const G = JSON.parse(readFileSync("/input/" + e)).games;
let s = 0;
let c = 0;
for (const g of G) {
const d = g.daily_visits;
if (Array.isArray(d) && g.days_since_release > 60 && J(d)) {
s += Math.log((S(d.slice(d.length / 2)) + 1) / (S(d.slice(0, d.length / 2)) + 1));
c++;
}
}
const D = c ? s / c : 0;
const m = new Map();
let k = 0;
for (const g of G.reverse()) {
const v = g.visits;
const r = g.days_since_release;
if (typeof g.id == "string" && Array.isArray(g.daily_visits) && v < 25000) {
const n = Math.max(1, Math.min(g.daily_visits.length, r));
const d = g.daily_visits.slice(-n);
const b = d.slice(-3);
const l = d.map((x) => Math.log(x + 1));
const a = S(l) / n;
const h = (n - 1) / 2;
const p = n > 2 ? S(l.map((y, i) => (i - h) * (y - a))) / S(l.map((y, i) => (i - h) ** 2)) : 0;
const q = Math.log(1e5 - v);
const f = Math.log(g.favorites / Math.max(1, v) + 0.01);
const t = Math.log(g.avg_session_min + 1);
const z = r < 8
? (4.85 + 0.81 * Math.log(S(b) / b.length + 1) + 1.94 * D + 0.28 * f + 0.32 * t - 0.11 * n + 3.56 * Math.max(-0.3, Math.min(0.4, p)) - q) / 0.81
: J(d) && p >= 0.06 && ++k
? (3.08 + a + p * h + 9.04 * p + 0.25 * D + 0.34 * f + 0.41 * t - q) / 0.51
: NaN;
if (isFinite(z)) m.set(g.id, z);
}
}
const w = D + k / 250;
o = [...m.keys()].sort().sort((x, y) => m.get(y) - m.get(x)).slice(0, w < -0.09 ? 0 : w < 0.03 ? 2 : w < 0.065 ? 3 : w < 0.2 ? 5 : 10);
} catch {}
writeFileSync("/output/" + e.slice(0, -3) + ".out", JSON.stringify(o));
}
}
