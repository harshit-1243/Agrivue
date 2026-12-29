// Village feeder simulation: every pump starting when power arrives vs staggered start times.
import { rng } from './climate.js';
import { KW_PER_HP } from './pump.js';
export const STEP = 15; // minutes
export function solarShape(minOfDay) { const x = (minOfDay - 390) / 690; return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x) ** 1.3; } // 06:30-18:00
export function simulateFeeder({ pumps = 60, adoption = 1, from = 540, to = 1020, waterSaving = 0.3, solarKw = 0, seed = 11 }) {
  const r = rng(seed), slots = Math.round((to - from) / STEP), before = Array(slots).fill(0), after = Array(slots).fill(0);
  const farms = Array.from({ length: pumps }, (_, i) => {
    const hp = [3, 5, 5, 5, 7.5][Math.floor(r() * 5)], hours = 4 + r() * 4; // usual run: 4 to 8 h of an 8 h supply
    return { id: i, hp, kw: hp * KW_PER_HP, usual: Math.min(slots, Math.round((hours * 60) / STEP)), joins: r() < adoption };
  });
  farms[0] = { ...farms[0], hp: 5, kw: 5 * KW_PER_HP, joins: adoption > 0 };
  farms.forEach((f) => { for (let s = 0; s < f.usual; s++) before[s] += f.kw; });
  const sun = Array.from({ length: slots }, (_, s) => solarKw * solarShape(from + s * STEP));
  farms.filter((f) => !f.joins).forEach((f) => { f.start = 0; f.run = f.usual; for (let s = 0; s < f.run; s++) after[s] += f.kw; });
  const maxStarts = Math.max(2, Math.ceil(pumps / 12)); // no more than this many motors switch on in one quarter-hour
  // Longest and largest first; each pump takes the slot that leaves the lowest grid draw.
  farms.filter((f) => f.joins).sort((a, b) => b.usual * b.kw - a.usual * a.kw).forEach((f) => {
    f.run = Math.max(1, Math.round(f.usual * (1 - waterSaving))); let best = null;
    const starts = after.map((_, s) => farms.filter((x) => x.joins && x.start === s).length);
    for (let s = 0; s + f.run <= slots; s++) {
      let peak = 0, sq = 0;
      for (let k = s; k < s + f.run; k++) { const v = Math.max(0, after[k] + f.kw - sun[k]); peak = Math.max(peak, v); sq += v * v; }
      const score = sq / f.run + peak * peak + (starts[s] >= maxStarts ? 1e9 : 0); if (!best || score < best.score) best = { score, s };
    }
    f.start = best.s; for (let k = best.s; k < best.s + f.run; k++) after[k] += f.kw;
  });
  const peak = (a) => Math.max(...a), kwh = (a) => (a.reduce((x, y) => x + y, 0) * STEP) / 60;
  const grid = (a) => a.map((v, s) => Math.max(0, v - sun[s]));
  const startsMax = (key) => { const c = {}; farms.forEach((f) => { const s = key === 'before' ? 0 : f.start; c[s] = (c[s] || 0) + 1; }); return Math.max(...Object.values(c)); };
  return { farms, before, after, sun, from, slots, peakBefore: peak(before), peakAfter: peak(after), kwhBefore: kwh(before), kwhAfter: kwh(after), gridBefore: kwh(grid(before)), gridAfter: kwh(grid(after)), gridPeakBefore: peak(grid(before)), gridPeakAfter: peak(grid(after)), startsBefore: startsMax('before'), startsAfter: startsMax('after') };
}
