// Season comparison: usual calendar flooding vs AgriVue scheduling, on the same weather and field.
import { CROPS, SOILS, METHODS } from './crops.js';
import { stepDay, cropLength, rootDepth, limits, kcOn } from './water.js';
import { flowLph, KW_PER_HP } from './pump.js';
import { climateDays, rng } from './climate.js';
// "Usual" wheat practice, both taken from published descriptions of Indian farms:
// textbook = 5 floodings of 7.5 cm (CERES-Wheat study, Field Crops Research 2017);
// heavy    = 6 floodings of 10 cm (farmers "usually apply up to 10 cm or more ... up to 8 times", Int. J. Agriculture Sciences 2020).
export const PRACTICE = { textbook: { everyDays: 20, grossMm: 75 }, heavy: { everyDays: 17, grossMm: 100 } };
export const USUAL = PRACTICE.textbook;
// Water the crop can still use before harvest, so the last irrigation does not leave a full profile in the ground.
function remainingNeed(crop, soil, i, n, et0) {
  let need = 0; for (let k = i; k < n; k++) need += kcOn(crop, k) * et0;
  return need - limits(crop, soil, n - 1, kcOn(crop, n - 1) * et0).raw;
}
export function runSeason({ crop, soil, method, mode, days, usual = USUAL, startDepletion = 0.25, seed = 1 }) {
  const n = Math.min(cropLength(crop), days.length), eff = METHODS[method].eff, r = rng(seed * 7919 + 13);
  let dr = startDepletion * SOILS[soil].taw * rootDepth(crop, 0), gross = 0, count = 0, lost = 0, eta = 0, etc = 0, stress = 0;
  for (let i = 0; i < n; i++) {
    let net = 0; const w = days[i], etcToday = kcOn(crop, i) * w.et0;
    if (mode === 'usual') {
      if (i > 0 && i % usual.everyDays === 0 && i < n - 12) { gross += usual.grossMm; net = usual.grossMm * eff; count++; }
    } else {
      const { raw } = limits(crop, soil, i, etcToday);
      if (dr + etcToday >= raw && i < n - 12) {
        // imperfect forecast: rain in the next 3 days is seen 70% of the time
        const seen = days.slice(i, i + 3).reduce((a, d) => a + (r() < 0.7 ? d.rain * 0.8 : 0), 0);
        if (seen < 0.5 * dr) {
          net = Math.max(0, Math.min(dr + etcToday - seen, dr + remainingNeed(crop, soil, i, n, w.et0)));
          if (net >= 10) { gross += net / eff; count++; } else net = 0;
        }
      }
    }
    const s = stepDay(crop, soil, i, dr, w.et0, w.rain, net);
    dr = s.dr; lost += s.lost; eta += s.eta; etc += s.etcFull; if (s.ks < 0.95) stress++;
  }
  return { gross, count, lost, stress, yieldPct: 100 * (1 - CROPS[crop].ky * (1 - eta / etc)) };
}
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
export const summary = (a) => ({ median: pct(a, 0.5), low: pct(a, 0.1), high: pct(a, 0.9) });
export function monteCarlo({ crop = 'wheat', soil = 'clay', method = 'flood', usualMethod = 'flood', year = 2025, seasons = 300, usual = USUAL, areaHa = 1, pump = { hp: 5, headM: 45 } }) {
  const kwhPerMm = (areaHa * 10000) / flowLph(pump) * pump.hp * KW_PER_HP, rows = [];
  for (let s = 1; s <= seasons; s++) {
    const days = climateDays(`${year}-${CROPS[crop].sow}`, cropLength(crop), s);
    const u = runSeason({ crop, soil, method: usualMethod, mode: 'usual', days, usual, seed: s }), a = runSeason({ crop, soil, method, mode: 'agrivue', days, seed: s });
    rows.push({ usual: u.gross, agri: a.gross, saved: 100 * (1 - a.gross / u.gross), yu: u.yieldPct, ya: a.yieldPct, cu: u.count, ca: a.count, kwhSaved: (u.gross - a.gross) * kwhPerMm });
  }
  const col = (k) => summary(rows.map((x) => x[k]));
  return { seasons, usualMm: col('usual'), agriMm: col('agri'), savedPct: col('saved'), yieldUsual: col('yu'), yieldAgri: col('ya'), countUsual: col('cu'), countAgri: col('ca'), kwhSaved: col('kwhSaved'), kwhPerMm };
}
