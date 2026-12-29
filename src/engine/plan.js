// Turns the water balance into one farm-wide instruction for today: which field, which section, how long, when.
import { planField, addDays } from './water.js';
import { METHODS } from './crops.js';
import { flowLph, pumpRun, bestSlot, KW_PER_HP } from './pump.js';
import { sprayWindow, diseaseWeather } from './weather.js';

export const areaTotal = (farm) => farm.fields.reduce((a, f) => a + f.areaHa, 0);
export function windowMinutes(w) { const m = (s) => { const [h, x] = s.split(':').map(Number); return h * 60 + x; }; return m(w.to) - m(w.from) + (m(w.to) <= m(w.from) ? 1440 : 0); }
// notBefore: start of the village-schedule turn; nowMin: minutes since midnight, so a window that has passed rolls to tomorrow.
const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
// The day a supply window belongs to. At 1 am in a 22:00-06:00 window, that is still yesterday's supply.
export function supplyDay(supply, today, nowMin) {
  const a = mins(supply.from), b = mins(supply.to);
  return b <= a && nowMin < b - 60 ? { day: addDays(today, -1), now: nowMin + 1440 } : { day: today, now: nowMin };
}
export function farmPlan(farm, weather, today, notBefore = 0, nowMin = 0) {
  const hours = windowMinutes(farm.supply) / 60;
  const fields = farm.fields.map((f) => {
    const p = planField(f, weather.daily, today), eff = METHODS[f.method].eff, flow = flowLph(farm.pump, f.method), perDay = flow * hours;
    // An irrigation already under way is finished section by section before a new decision is taken.
    const job = f.job && f.job.done < f.job.litres * 0.97 && f.job.start >= addDays(today, -14) ? f.job : null;
    let litres = p.litres, action = p.action;
    if (job && !['harvest', 'notSown'].includes(action)) { litres = job.litres - job.done; action = p.rain3 >= 0.5 * p.dr && p.rain3 > 5 ? 'rainHold' : 'irrigate'; }
    else if (action === 'wait' && p.dueIn != null) {
      // Big fields take several days to cover, so start early enough to finish on time.
      const need = (p.netDue / eff) * f.areaHa * 10000, daysNeeded = need / perDay;
      if (p.dueIn <= Math.floor(daysNeeded / 2) && p.rain3 < 0.5 * p.dr) { action = 'irrigate'; litres = Math.round((Math.min(p.netDue, p.dr) / eff) * f.areaHa * 10000); }
    }
    const total = job ? job.litres : litres, sections = Math.max(1, Math.ceil(total / perDay)), section = job ? Math.min(sections, Math.floor(job.done / perDay) + 1) : 1;
    return { field: f, ...p, flow, action, litres: action === 'irrigate' ? litres : 0, sections, section, stress: p.dr / p.raw };
  });
  // One pump: serve a started job first, then the driest field.
  const queue = fields.filter((x) => x.action === 'irrigate').sort((a, b) => (b.field.job ? 1 : 0) - (a.field.job ? 1 : 0) || b.stress - a.stress);
  let run = null;
  if (queue.length) {
    const q = queue[0], want = pumpRun(farm.pump, q.litres, q.field.method);
    const a = mins(farm.supply.from), end = a + windowMinutes(farm.supply), op = supplyDay(farm.supply, today, nowMin), now = Math.ceil(op.now / 15) * 15;
    const turn = notBefore > a && end - notBefore >= 60 ? notBefore : a; // a village turn with under an hour left is ignored
    const tomorrow = now > a && end - now < 60, day = tomorrow ? addDays(today, 1) : op.day, start = tomorrow ? turn : end - Math.max(turn, now) >= 60 ? Math.max(turn, now) : now;
    const slot = bestSlot(farm.supply, want.minutes, weather.hourly.filter((h) => h.date === day), start);
    if (slot) { const litres = Math.min(q.litres, (q.flow * slot.minutes) / 60); run = { ...q, slot, day, tomorrow, fillsWindow: slot.minutes >= end - a - 15, litresToday: Math.round(litres), kwh: (slot.minutes / 60) * farm.pump.hp * KW_PER_HP }; }
  }
  return { fields, run, queue: queue.slice(1), flow: run ? run.flow : flowLph(farm.pump), perDay: flowLph(farm.pump) * hours };
}
export function dailyTasks(farm, plan, weather, today, nowHour, scans = []) {
  const T = [], from = `${today}T${String(nowHour).padStart(2, '0')}:00`;
  if (plan.run) T.push({ id: `pump-${plan.run.field.id}`, kind: 'pump', field: plan.run.field, slot: plan.run.slot, tomorrow: plan.run.tomorrow });
  plan.fields.filter((f) => f.action === 'rainHold').forEach((f) => T.push({ id: `hold-${f.field.id}`, kind: 'rainHold', field: f.field, rain: f.rain3 }));
  plan.fields.filter((f) => f.action === 'harvest').forEach((f) => T.push({ id: `harvest-${f.field.id}`, kind: 'harvest', field: f.field }));
  plan.fields.forEach((f) => {
    if (f.das >= 20 && f.das <= 25 && f.field.crop === 'wheat') T.push({ id: `cri-${f.field.id}`, kind: 'crownRoot', field: f.field });
    if ((f.das >= 25 && f.das <= 32) || (f.das >= 42 && f.das <= 48)) T.push({ id: `weed-${f.field.id}`, kind: 'weed', field: f.field });
  });
  const last = scans.length ? scans[scans.length - 1].date : null;
  if (!last || last <= addDays(today, -7)) T.push({ id: 'scan', kind: 'scan' });
  const risk = diseaseWeather(weather.hourly.filter((h) => h.date >= addDays(today, -2) && h.date <= addDays(today, 2)));
  if (risk.level !== 'low') T.push({ id: 'risk', kind: 'disease', risk });
  const sw = sprayWindow(weather.hourly.filter((h) => h.t > from), from); T.push({ id: 'spray', kind: sw ? 'spray' : 'noSpray', window: sw });
  return T;
}
