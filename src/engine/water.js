// Daily root-zone water balance (FAO-56, single crop coefficient).
import { CROPS, SOILS, METHODS } from './crops.js';
const DAY = 86400000;
export const iso = (d) => new Date(d).toISOString().slice(0, 10);
export const addDays = (s, n) => iso(Date.parse(s) + n * DAY);
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export const cropLength = (c) => CROPS[c].stages.reduce((a, b) => a + b, 0);

export function kcOn(cropId, das) {
  const { stages: [a, b, c, d], kc: [ini, mid, end] } = CROPS[cropId];
  if (das < a) return ini;
  if (das < a + b) return ini + ((mid - ini) * (das - a)) / b;
  if (das < a + b + c) return mid;
  if (das < a + b + c + d) return mid + ((end - mid) * (das - a - b - c)) / d;
  return end;
}
export function stageOn(cropId, das) {
  let s = 0; const st = CROPS[cropId].stages;
  for (let i = 0; i < 4; i++) { s += st[i]; if (das < s) return i; }
  return 4;
}
export function rootDepth(cropId, das) {
  const { zr: [lo, hi], stages: [a, b] } = CROPS[cropId];
  return lo + (hi - lo) * Math.min(1, Math.max(0, das / (a + b)));
}
export function limits(cropId, soilId, das, etc) {
  const taw = SOILS[soilId].taw * rootDepth(cropId, das);
  const p = Math.min(0.8, Math.max(0.1, CROPS[cropId].p + 0.04 * (5 - etc)));
  return { taw, raw: p * taw, p };
}
// Advance one day. `dr` = root-zone depletion in mm (0 = full, taw = wilting point).
export function stepDay(cropId, soilId, das, dr, et0, rain, netIrr) {
  const kc = kcOn(cropId, das), etcFull = kc * et0;
  const { taw, raw } = limits(cropId, soilId, das, etcFull);
  const start = Math.max(0, dr);
  const ks = start <= raw ? 1 : Math.max(0, (taw - start) / (taw - raw));
  const eta = ks * etcFull;
  const effRain = rain < 0.2 * et0 ? 0 : rain * 0.9; // small showers evaporate off the canopy
  const bal = start - effRain - netIrr + eta;
  return { dr: Math.min(taw, Math.max(0, bal)), lost: Math.max(0, -bal), eta, etcFull, ks, taw, raw, kc };
}
// Replay from sowing to `today` using recorded weather and the farmer's logged irrigations.
export function currentState(field, daily, today) {
  let dr = (field.startDepletion ?? 0.25) * SOILS[field.soil].taw * rootDepth(field.crop, 0);
  let last = null; const byDate = Object.fromEntries(daily.map((d) => [d.date, d]));
  const eff = METHODS[field.method].eff, trace = [];
  const from = daily.length && field.sown < daily[0].date ? daily[0].date : field.sown;
  for (let t = from; t < today; t = addDays(t, 1)) {
    const w = byDate[t]; if (!w) continue;
    const net = (field.log || []).filter((l) => l.date === t).reduce((s, l) => s + (l.litres * eff) / (field.areaHa * 10000), 0);
    last = stepDay(field.crop, field.soil, daysBetween(field.sown, t), dr, w.et0, w.rain, net);
    dr = last.dr; trace.push({ date: t, dr, taw: last.taw, raw: last.raw, net, rain: w.rain });
  }
  const das = daysBetween(field.sown, today), et0 = byDate[today]?.et0 ?? 3.5;
  const lim = limits(field.crop, field.soil, Math.max(0, das), kcOn(field.crop, das) * et0);
  return { das, dr, ...lim, stage: stageOn(field.crop, das), wetness: Math.max(0, 1 - dr / lim.taw), trace };
}
// Decide what to do today, looking a week ahead.
export function planField(field, daily, today) {
  const s = currentState(field, daily, today);
  const eff = METHODS[field.method].eff, area = field.areaHa * 10000;
  if (s.das < 0) return { ...s, action: 'notSown' };
  if (s.stage === 4) return { ...s, action: 'harvest' };
  const fc = daily.filter((d) => d.date >= today).slice(0, 7);
  // Only count rain that is likely, and discount it.
  const rain3 = fc.slice(0, 3).reduce((a, d) => a + (d.prob == null || d.prob >= 50 ? d.rain * 0.8 : 0), 0);
  let dr = s.dr, dueIn = null; const ahead = [];
  fc.forEach((d, i) => {
    const r = stepDay(field.crop, field.soil, s.das + i, dr, d.et0, d.prob == null || d.prob >= 50 ? d.rain * 0.8 : 0, 0);
    const hit = dr + r.etcFull >= r.raw; if (hit && dueIn == null) dueIn = i;
    dr = r.dr; ahead.push({ date: d.date, dr, raw: r.raw, taw: r.taw });
  });
  const net = Math.max(0, s.dr + (fc[0] ? kcOn(field.crop, s.das) * fc[0].et0 : 3) - rain3);
  const nearHarvest = s.das > cropLength(field.crop) - 12;
  let action = 'wait';
  if (dueIn === 0) action = rain3 >= 0.5 * s.dr ? 'rainHold' : 'irrigate';
  if (nearHarvest && action === 'irrigate') action = 'dryDown';
  const mm = action === 'irrigate' ? net / eff : 0;
  return { ...s, action, dueIn, rain3, netMm: action === 'irrigate' ? net : 0, grossMm: mm, litres: Math.round((mm / 1000) * area * 1000), ahead };
}
