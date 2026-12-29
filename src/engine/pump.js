// Pump hydraulics, energy and the choice of when to run.
import { METHODS } from './crops.js';
export const KW_PER_HP = 0.746;
// Litres per hour at a given head. `wireToWater` is overall efficiency (motor x pump x pipe).
export function flowLph({ hp, headM, wireToWater = 0.4, measuredLpm }, method = 'flood') {
  const head = headM + METHODS[method].pressureM;
  if (measuredLpm > 0) return (measuredLpm * 60 * headM) / head; // bucket test beats the estimate
  return ((hp * KW_PER_HP * 1000 * wireToWater) / (1000 * 9.81 * head)) * 3600 * 1000;
}
export function pumpRun(pump, litres, method) {
  const hours = litres / flowLph(pump, method);
  return { minutes: Math.round(hours * 60), kwh: hours * pump.hp * KW_PER_HP };
}
const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
export const fmt = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
// Pick the start time inside the supply window that loses least water to wind and heat,
// avoids darkness and keeps clear of the evening grid peak. hourly = [{h, et0, wind, sun}]
export function bestSlot(window, minutes, hourly = [], notBefore = 0) {
  const num = typeof window.from === 'number', a0 = num ? window.from : toMin(window.from), b = num ? window.to : toMin(window.to) + (toMin(window.to) <= a0 ? 1440 : 0); // numbers: minutes since midnight
  const a = Math.max(a0, notBefore), run = Math.min(minutes, b - a);
  if (b - a < 15) return null;
  const at = (m) => hourly.find((x) => x.h === Math.floor(m / 60) % 24) || { et0: 0.2, wind: 8, sun: 0 };
  let best = null;
  for (let s = a; s + run <= b; s += 15) {
    let evap = 0, wind = 0, dark = 0, peak = 0, n = 0;
    for (let m = s; m < s + run; m += 15) {
      const w = at(m), h = Math.floor(m / 60) % 24; n++;
      evap += w.et0; wind += w.wind; if (h < 6 || h >= 19) dark++; if (h >= 18 && h < 22) peak++;
    }
    if (!n) break;
    const score = (evap / n) * 2 + (wind / n) * 0.03 + (dark / n) * 3 + (peak / n) * 2;
    if (!best || score < best.score - 1e-6) best = { score, start: s, end: s + run, evap: evap / n, wind: wind / n, dark: dark > 0 };
  }
  return best && { ...best, from: fmt(best.start), to: fmt(best.end), minutes: run, leftover: Math.max(0, minutes - run) };
}
