// Village feeder simulation: every pump starting daily when power arrives, against a weekly rota
// that gives each pump its own days and start times inside the same supply hours.
import { rng } from './climate.js';
import { KW_PER_HP } from './pump.js';
export const STEP = 15; // minutes
export const DAYS = 7; // 0 = Monday
export const weekday = (iso) => (new Date(`${iso}T00:00Z`).getUTCDay() + 6) % 7;
export function solarShape(minOfDay) { const x = (minOfDay - 390) / 690; return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x) ** 1.3; } // 06:30-18:00
export function simulateFeeder({ pumps = 60, adoption = 1, from = 540, to = 1020, waterSaving = 0.2, solarKw = 0, seed = 11 }) {
  const r = rng(seed), slots = Math.round((to - from) / STEP), week = Array.from({ length: DAYS }, () => Array(slots).fill(0)), before = Array(slots).fill(0);
  const farms = Array.from({ length: pumps }, (_, i) => {
    const hp = [3, 5, 5, 5, 7.5][Math.floor(r() * 5)], hours = 4 + r() * 4; // usual run: 4 to 8 h of an 8 h supply, every day
    return { id: i, hp, kw: hp * KW_PER_HP, usual: Math.min(slots, Math.round((hours * 60) / STEP)), joins: r() < adoption, turns: [] };
  });
  farms[0] = { ...farms[0], hp: 5, kw: 5 * KW_PER_HP, joins: adoption > 0 };
  farms.forEach((f) => { for (let s = 0; s < f.usual; s++) { before[s] += f.kw; if (!f.joins) week.forEach((d) => { d[s] += f.kw; }); } });
  const sun = Array.from({ length: slots }, (_, s) => solarKw * solarShape(from + s * STEP)), over = (v, s) => Math.max(0, v - sun[s]) ** 2;
  const starts = week.map(() => Array(slots).fill(0)), maxStarts = Math.max(2, Math.ceil(pumps / 8)); // motors allowed to switch on together
  const put = (f, sign) => f.turns.forEach((t) => { starts[t.day][t.start] += sign; for (let k = t.start; k < t.start + t.len; k++) week[t.day][k] += sign * f.kw; });
  const joined = farms.filter((f) => f.joins).sort((a, b) => b.usual * b.kw - a.usual * a.kw);
  // Same water in the week, on the days and at the times that keep the load flattest. Three passes let early choices be revised.
  for (let pass = 0; pass < 3; pass++) for (const f of joined) {
    put(f, -1); const need = Math.max(1, Math.round(f.usual * (1 - waterSaving) * DAYS)); let best = null;
    for (let k = Math.ceil(need / slots); k <= DAYS; k++) {
      const len = Math.ceil(need / k), picks = week.map((load, day) => {
        let b = null, cost = 0; for (let s = 0; s < len; s++) cost += over(load[s] + f.kw, s) - over(load[s], s);
        for (let s = 0; s + len <= slots; s++) {
          if (s) cost += over(load[s + len - 1] + f.kw, s + len - 1) - over(load[s + len - 1], s + len - 1) - over(load[s - 1] + f.kw, s - 1) + over(load[s - 1], s - 1);
          if (starts[day][s] < maxStarts && (!b || cost < b.cost - 1e-9)) b = { day, start: s, len, cost };
        }
        return b;
      }).filter(Boolean).sort((a, b) => a.cost - b.cost).slice(0, k);
      const cost = picks.reduce((a, p) => a + p.cost, 0); if (picks.length === k && (!best || cost < best.cost - 1e-9)) best = { cost, picks };
    }
    f.turns = (best?.picks || []).map(({ day, start, len }) => ({ day, start, len })).sort((a, b) => a.day - b.day); put(f, 1);
  }
  const peak = (a) => Math.max(...a), sum = (a) => (a.reduce((x, y) => x + y, 0) * STEP) / 60, grid = (a) => a.map((v, s) => Math.max(0, v - sun[s])), avg = (fn) => week.reduce((a, d) => a + fn(d), 0) / DAYS;
  const busiest = week.reduce((m, d, i) => (peak(d) > peak(week[m]) + 1e-9 ? i : m), 0), solo = pumps - joined.length;
  return { farms, before, week, busiest, after: week[busiest], sun, from, slots, peakBefore: peak(before), peakAfter: peak(week[busiest]), kwhBefore: sum(before), kwhAfter: avg(sum), gridBefore: sum(grid(before)), gridAfter: avg((d) => sum(grid(d))), startsBefore: pumps, startsAfter: Math.max(...starts.map((d) => Math.max(d[0] + solo, ...d.slice(1)))) };
}
