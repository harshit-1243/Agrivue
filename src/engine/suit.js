// What to sow next: sowing window, growing-season temperature and water need against what the pump can supply.
import { CROPS } from './crops.js';
import { NAGPUR, ET0_NORMAL } from './climate.js';
import { kcOn, cropLength, addDays, daysBetween } from './water.js';
// Comfortable mean temperature for growth, degC (FAO ECOCROP optimum ranges).
const TEMP = { wheat: [15, 23], mustard: [15, 25], maize: [18, 33], onion: [12, 25], tomato: [20, 27], cotton: [22, 36], soybean: [20, 33] };
export function sowingOptions(today, { litresPerDay, areaHa }) {
  return Object.keys(CROPS).map((id) => {
    const y = +today.slice(0, 4), cand = [y - 1, y, y + 1].map((k) => `${k}-${CROPS[id].sow}`).sort((a, b) => Math.abs(daysBetween(today, a)) - Math.abs(daysBetween(today, b)))[0];
    let gap = daysBetween(today, cand); if (gap < -20) gap = daysBetween(today, `${+cand.slice(0, 4) + 1}${cand.slice(4)}`);
    const start = gap > 0 ? addDays(today, gap) : today, n = cropLength(id); let t = 0, need = 0, rain = 0;
    for (let i = 0; i < n; i++) { const m = +addDays(start, i).slice(5, 7) - 1; t += (NAGPUR.tmax[m] + NAGPUR.tmin[m]) / 2; need += kcOn(id, i) * ET0_NORMAL[m]; rain += (NAGPUR.rain[m] * 0.75) / 30.4; }
    t /= n; const irr = Math.max(0, need - Math.min(need, rain)), days = (irr / 0.6) * areaHa * 10000 / litresPerDay, [lo, hi] = TEMP[id], off = t < lo ? lo - t : t > hi ? t - hi : 0;
    const verdict = off > 3 ? 'poor' : Math.abs(gap) <= 20 && gap <= 15 && days < n * 0.6 ? 'now' : days >= n * 0.6 ? 'thirsty' : 'later';
    return { id, gap, start, meanTemp: t, irrigationMm: irr, pumpDays: days, verdict, off };
  }).sort((a, b) => ['now', 'later', 'thirsty', 'poor'].indexOf(a.verdict) - ['now', 'later', 'thirsty', 'poor'].indexOf(b.verdict) || a.gap - b.gap);
}
