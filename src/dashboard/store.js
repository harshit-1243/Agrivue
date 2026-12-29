import { useCallback, useEffect, useMemo, useState } from 'react';
import { addDays } from '../engine/water.js';
import { loadWeather, offlineWeather, todayIso } from '../engine/weather.js';
import { farmPlan, rotaPlan, dailyTasks, supplyDay, windowMinutes } from '../engine/plan.js';
import { simulateFeeder } from '../engine/feeder.js';
const KEY = 'agrivue.farm.v2';
export function sampleFarm(today) {
  return {
    sample: true, farmer: 'Ramesh Patil', place: 'Wardha, Maharashtra', lat: 20.75, lon: 78.6, lang: 'en', joinFeeder: false,
    pump: { hp: 5, headM: 18, wireToWater: 0.4, measuredLpm: 0 }, supply: { from: '09:00', to: '17:00' },
    usual: { everyDays: 17, grossMm: 100 },
    fields: [
      { id: 'f1', name: 'Well field', crop: 'wheat', areaHa: 0.6, sown: addDays(today, -52), soil: 'clay', method: 'flood', log: [{ date: addDays(today, -31), litres: 640000 }] },
      { id: 'f2', name: 'Road field', crop: 'mustard', areaHa: 0.4, sown: addDays(today, -66), soil: 'clay', method: 'sprinkler', log: [{ date: addDays(today, -24), litres: 380000 }] },
      { id: 'f3', name: 'House field', crop: 'maize', areaHa: 0.5, sown: addDays(today, -58), soil: 'loam', method: 'drip', log: [{ date: addDays(today, -26), litres: 260000 }, { date: addDays(today, -9), litres: 300000 }] },
    ],
    scans: [], done: {},
  };
}
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export function useFarm() {
  const today = todayIso();
  const [farm, setFarm] = useState(() => load() || sampleFarm(today));
  const [weather, setWeather] = useState(() => offlineWeather(today));
  const [loading, setLoading] = useState(true), [clock, setClock] = useState(() => new Date());
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(farm)); } catch { /* private mode */ } }, [farm]);
  useEffect(() => { const t = setInterval(() => setClock(new Date()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => { let on = true; setLoading(true); loadWeather(farm).then((w) => { if (on) { setWeather(w); setLoading(false); } }); return () => { on = false; }; }, [farm.lat, farm.lon]); // eslint-disable-line
  const hhmm = clock.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }), nowMin = +hhmm.slice(0, 2) * 60 + +hhmm.slice(3);
  const turns = useMemo(() => { const [h, m] = farm.supply.from.split(':').map(Number); return simulateFeeder({ from: h * 60 + m, to: h * 60 + m + windowMinutes(farm.supply) }).farms[0].turns; }, [farm.supply]);
  const opDay = supplyDay(farm.supply, today, nowMin).day, doneRun = farm.done[`run-${opDay}`];
  const quarter = Math.floor(nowMin / 15) * 15;
  const plan = useMemo(() => (farm.joinFeeder ? rotaPlan(farm, weather, today, quarter, turns) : farmPlan(farm, weather, today, null, quarter)), [farm, weather, today, turns, quarter]);
  const tasks = useMemo(() => dailyTasks(farm, plan, weather, today, Math.floor(nowMin / 60), farm.scans), [farm, plan, weather, today, nowMin]);
  const update = useCallback((p) => setFarm((f) => ({ ...f, ...(typeof p === 'function' ? p(f) : p) })), []);
  const setField = useCallback((id, p) => setFarm((f) => ({ ...f, sample: false, fields: f.fields.map((x) => (x.id === id ? { ...x, ...p } : x)) })), []);
  // Record a finished run: it feeds the water balance and moves the job to its next section.
  const logRun = useCallback((run, minutes) => { const litres = Math.round((plan.flow * minutes) / 60); setFarm((f) => ({ ...f, fields: f.fields.map((x) => {
    if (x.id !== run.field.id) return x;
    const job = x.job && x.job.done < x.job.litres * 0.97 ? x.job : { start: opDay, litres: run.litres, done: 0 }, done = job.done + litres;
    return { ...x, log: [...(x.log || []), { date: opDay, litres }], job: done >= job.litres * 0.97 ? null : { ...job, done } };
  }), done: { ...f.done, [`run-${opDay}`]: { field: run.field.id, litres, minutes, undo: { job: run.field.job || null, log: run.field.log || [] } } } })); }, [opDay, plan.flow]);
  const undoRun = useCallback(() => setFarm((f) => { const k = `run-${opDay}`, d = f.done[k]; if (!d) return f; const done = { ...f.done }; delete done[k]; return { ...f, done, fields: f.fields.map((x) => (x.id === d.field && d.undo ? { ...x, ...d.undo } : x)) }; }), [opDay]);
  const reset = useCallback(() => setFarm(sampleFarm(today)), [today]);
  return { farm, update, setField, weather, loading, today, nowMin, hhmm, plan, tasks, logRun, undoRun, doneRun, reset, turns };
}
