// Season comparison: usual calendar flooding vs AgriVue scheduling, on the same weather and field.
import { CROPS, SOILS, METHODS } from './crops.js';
import { stepDay, cropLength, rootDepth, waterNeed } from './water.js';
import { flowLph, KW_PER_HP } from './pump.js';
import { climateDays, rng } from './climate.js';
// "Usual" wheat practice, both taken from published descriptions of Indian farms:
// textbook = 5 floodings of 7.5 cm (CERES-Wheat study, Field Crops Research 2017);
// heavy    = 6 floodings of 10 cm (farmers "usually apply up to 10 cm or more ... up to 8 times", Int. J. Agriculture Sciences 2020).
export const PRACTICE = { textbook: { everyDays: 20, grossMm: 75 }, heavy: { everyDays: 17, grossMm: 100 } };
export const USUAL = PRACTICE.textbook;
export function runSeason({ crop, soil, method, mode, days, usual = USUAL, startDepletion = 0.25, seed = 1 }) {
  const n = Math.min(cropLength(crop), days.length), eff = METHODS[method].eff, r = rng(seed * 7919 + 13);
  let dr = startDepletion * SOILS[soil].taw * rootDepth(crop, 0), gross = 0, count = 0, lost = 0, eta = 0, etc = 0, stress = 0;
  for (let i = 0; i < n; i++) {
    let net = 0; const w = days[i];
    if (mode === 'usual') {
      if (i > 0 && i % usual.everyDays === 0 && i < n - 12) { gross += usual.grossMm; net = usual.grossMm * eff; count++; }
    } else {
      // imperfect forecast: rain in the next 3 days is seen 70% of the time
      const seen = days.slice(i, i + 3).reduce((a, d) => a + (r() < 0.7 ? d.rain * 0.8 : 0), 0), et0 = days.slice(Math.max(0, i - 6), i + 1).reduce((a, d, _, q) => a + d.et0 / q.length, 0);
      const w3 = waterNeed({ crop, soil, das: i, dr, et0, rainAhead: seen });
      if (w3.due && seen < 0.5 * dr && w3.net) { net = w3.net; gross += net / eff; count++; }
    }
    const s = stepDay(crop, soil, i, dr, w.et0, w.rain, net);
    dr = s.dr; lost += s.lost; eta += s.eta; etc += s.etcFull; if (s.ks < 0.95) stress++;
  }
  return { gross, count, lost, stress, yieldPct: 100 * (1 - CROPS[crop].ky * (1 - eta / etc)) };
}
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
export const summary = (a) => ({ median: pct(a, 0.5), low: pct(a, 0.1), high: pct(a, 0.9) });
export function monteCarlo({ crop = 'wheat', soil = 'clay', method = 'flood', usualMethod = 'flood', year = 2025, seasons = 300, usual = USUAL, areaHa = 1, pump = { hp: 5, headM: 18 }, scale = 1 }) {
  const kwh = (m) => ((areaHa * 10000) / flowLph(pump, m)) * pump.hp * KW_PER_HP, ku = kwh(usualMethod), ka = kwh(method), rows = [];
  for (let s = 1; s <= seasons; s++) {
    const days = climateDays(`${year}-${CROPS[crop].sow}`, cropLength(crop), s).map((d) => ({ ...d, et0: d.et0 * scale }));
    const u = runSeason({ crop, soil, method: usualMethod, mode: 'usual', days, usual, seed: s }), a = runSeason({ crop, soil, method, mode: 'agrivue', days, seed: s });
    rows.push({ usual: u.gross, agri: a.gross, saved: 100 * (1 - a.gross / u.gross), yu: u.yieldPct, ya: a.yieldPct, cu: u.count, ca: a.count, kwhSaved: u.gross * ku - a.gross * ka });
  }
  const col = (k) => summary(rows.map((x) => x[k]));
  return { seasons, usualMm: col('usual'), agriMm: col('agri'), savedPct: col('saved'), yieldUsual: col('yu'), yieldAgri: col('ya'), countUsual: col('cu'), countAgri: col('ca'), kwhSaved: col('kwhSaved') };
}
