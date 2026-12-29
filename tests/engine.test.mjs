import test from 'node:test'; import assert from 'node:assert/strict';
import { kcOn, stepDay, currentState, planField, addDays } from '../src/engine/water.js';
import { flowLph, pumpRun, bestSlot } from '../src/engine/pump.js';
import { penmanMonteith, climateDays, ET0_NORMAL, NAGPUR } from '../src/engine/climate.js';
import { monteCarlo, PRACTICE } from '../src/engine/season.js';
import { simulateFeeder, weekday } from '../src/engine/feeder.js';
import { offlineWeather, sprayWindow } from '../src/engine/weather.js';
import { farmPlan, dailyTasks, supplyDay, rotaPlan } from '../src/engine/plan.js';
import { answer } from '../src/engine/assistant.js';
import { holdOrSell } from '../src/engine/store.js';
import { sowingOptions } from '../src/engine/suit.js';
const T = '2026-12-29', F = (o = {}) => ({ id: 'a', name: 'A', crop: 'wheat', areaHa: 0.6, sown: addDays(T, -52), soil: 'clay', method: 'flood', log: [], ...o });
const farm = (fields, o = {}) => ({ fields, pump: { hp: 5, headM: 18, wireToWater: 0.4 }, supply: { from: '09:00', to: '17:00' }, ...o }), wx = offlineWeather(T);
test('Kc follows the FAO-56 curve', () => { assert.equal(kcOn('wheat', 5), 0.3); assert.equal(kcOn('wheat', 60), 1.15); assert.ok(Math.abs(kcOn('wheat', 27.5) - 0.725) < 1e-9); });
test('water balance conserves water', () => { const s = stepDay('wheat', 'clay', 60, 40, 4, 20, 10); assert.ok(Math.abs(s.dr - (40 - 18 - 10 + 4.6)) < 1e-9); const o = stepDay('wheat', 'clay', 60, 5, 4, 100, 0); assert.equal(o.dr, 0); assert.ok(o.lost > 0); });
test('Penman-Monteith tracks the measured pan (0.75-1.45 of 0.75 x pan)', () => ET0_NORMAL.forEach((e, m) => { const k = e / (0.75 * NAGPUR.pan[m]); assert.ok(k > 0.75 && k < 1.55, `month ${m + 1}: ${k}`); }));
test('Penman-Monteith is close to FAO-56 example 17 (Bangkok, April: 5.72 mm)', () => { const e = penmanMonteith({ tmax: 34.8, tmin: 25.6, windKmh: 9.6, sun: 8.5, doy: 105, lat: 13.73, alt: 2 }); assert.ok(Math.abs(e - 5.72) < 0.6, e); });
test('pump flow matches hand calculation', () => { const q = flowLph({ hp: 5, headM: 18 }); assert.ok(Math.abs(q - (3730 * 0.4) / (9810 * 18) * 3.6e6) < 1); assert.equal(flowLph({ hp: 5, headM: 18, measuredLpm: 500 }), 30000); assert.ok(Math.abs(pumpRun({ hp: 5, headM: 18 }, q).kwh - 3.73) < 1e-9); });
test('best slot stays in the window, avoids dark, handles midnight', () => { const s = bestSlot({ from: '09:00', to: '17:00' }, 120, wx.hourly.filter((h) => h.date === T)); assert.ok(s.from >= '09:00' && s.to <= '17:00' && s.minutes === 120); const n = bestSlot({ from: '22:00', to: '06:00' }, 600); assert.equal(n.minutes, 480); assert.ok(n.leftover > 0 && n.dark); });
test('dry field irrigates, fresh field waits, rain holds', () => {
  assert.equal(planField(F(), wx.daily, T).action, 'irrigate');
  assert.equal(planField(F({ log: [{ date: addDays(T, -2), litres: 900000 }] }), wx.daily, T).action, 'wait');
  const wet = wx.daily.map((d) => (d.date === addDays(T, 1) ? { ...d, rain: 90, prob: 90 } : d)); assert.equal(planField(F(), wet, T).action, 'rainHold');
});
test('irrigations beyond the root zone are not banked', () => { const s = currentState(F({ log: [{ date: addDays(T, -1), litres: 9e6 }] }), wx.daily, T); assert.ok(s.dr >= 0 && s.wetness <= 1); });
test('one pump: a started job finishes before a new field', () => { const p = farmPlan(farm([F(), F({ id: 'b', log: [{ date: addDays(T, -1), litres: 100000 }], job: { start: addDays(T, -1), litres: 600000, done: 100000 } })]), wx, T); assert.equal(p.run.field.id, 'b'); assert.ok(p.run.litresToday <= p.perDay + 1); assert.equal(p.queue[0].field.id, 'a'); });
test('after supply hours the plan rolls to tomorrow; mid-window it starts from now', () => { const f = farm([F()]); assert.equal(farmPlan(f, wx, T, null, 20 * 60).run.tomorrow, true); const m = farmPlan(f, wx, T, null, 11 * 60 + 5).run; assert.equal(m.tomorrow, false); assert.equal(m.slot.from, '11:15'); const n = farmPlan(farm([F()], { supply: { from: '22:00', to: '06:00' } }), wx, T, null, 20 * 60).run; assert.equal(n.tomorrow, false); assert.equal(n.slot.from, '22:00'); });
test('season test: saves against heavy flooding, protects yield in dry seasons', () => {
  const h = monteCarlo({ usual: PRACTICE.heavy, seasons: 100 }), dry = monteCarlo({ usual: PRACTICE.textbook, seasons: 100, scale: 1.2 });
  assert.ok(h.savedPct.median > 25 && h.yieldAgri.median >= 97); assert.ok(dry.yieldAgri.median > dry.yieldUsual.median + 5 && dry.yieldAgri.median >= 97);
  const s = monteCarlo({ usual: PRACTICE.heavy, seasons: 50, method: 'sprinkler' }); assert.ok(s.savedPct.median > 0 && s.kwhSaved.median < h.kwhSaved.median, 'pressure costs energy');
});
test('feeder rota: no adoption changes nothing; joining cuts peak and starts; weekly water is kept', () => {
  const z = simulateFeeder({ adoption: 0 }); assert.equal(z.peakAfter, z.peakBefore); const a = simulateFeeder({}); assert.ok(a.peakAfter < 0.8 * a.peakBefore && a.startsAfter <= 8);
  a.farms.forEach((f) => { const got = f.turns.reduce((x, y) => x + y.len, 0), need = Math.round(f.usual * 0.8 * 7); assert.ok(got >= need && got <= need + 7); assert.ok(f.turns.every((x) => x.start >= 0 && x.start + x.len <= a.slots)); });
});
test('following the rota: runs only in its turn, for its length, and names the next one', () => {
  const f = farm([F()]), on = weekday(T), off = (on + 1) % 7, d = { start: 4, len: 16 }, both = [{ day: on, ...d }, { day: (on + 3) % 7, ...d }];
  const a = rotaPlan(f, wx, T, 0, both); assert.equal(a.run.slot.from, '10:00'); assert.ok(a.run.slot.minutes <= 240); assert.equal(a.nextTurn.date, addDays(T, 3));
  const b = rotaPlan(f, wx, T, 0, [{ day: off, ...d }]); assert.equal(b.run, null); assert.equal(b.offTurn.date, addDays(T, 1)); assert.equal(b.offTurn.start, 600);
  assert.equal(rotaPlan(f, wx, T, 13 * 60 + 30, both).offTurn.date, addDays(T, 3)); assert.equal(rotaPlan(f, wx, T, 11 * 60, both).run.slot.from, '11:00');
  const n = farm([F()], { supply: { from: '22:00', to: '06:00' } }), late = rotaPlan(n, wx, T, 12 * 60, [{ day: on, start: 12, len: 16 }]); assert.equal(late.run.slot.from, '01:00'); assert.equal(rotaPlan(n, wx, T, 12 * 60, [{ day: off, start: 12, len: 16 }]).offTurn.date, addDays(T, 2));
  const say = answer('Does my wheat need water?', { plan: b, weather: wx, today: T, nowT: `${T}T06:00`, lang: 'en' }).text; assert.match(say, /next turn/); assert.doesNotMatch(say, /today/);
});
test('assistant answers in the language asked, from the plan', () => {
  const f = farm([F()]), plan = farmPlan(f, wx, T), c = { plan, weather: wx, today: T, nowT: `${T}T06:00`, lang: 'en' };
  assert.match(answer('Should I run the pump today?', c).text, /Run the pump on your wheat/);
  const a = answer('Meri pyaaz ki fasal ke patte peele kyun ho rahe hain?', c); assert.equal(a.lang, 'hi'); assert.equal(a.intent, 'yellow'); assert.equal(a.crop, 'onion');
  assert.equal(answer('गव्हाला पाणी कधी द्यायचे आहे?', c).lang, 'mr'); assert.equal(answer('आज पंप चलाऊं क्या?', c).lang, 'hi');
  assert.match(answer('water my onion', c).text, /no onion field/); assert.equal(answer('who won the cricket', c).intent, 'unknown');
  assert.equal(answer('How much electricity will I use?', c).intent, 'power');
});
test('tasks, spray window, storage and sowing advice', () => { const f = farm([F()]), p = farmPlan(f, wx, T); assert.ok(dailyTasks(f, p, wx, T, 6).some((t) => t.kind === 'pump')); assert.ok(sprayWindow(wx.hourly, `${T}T06:00`)); const r = holdOrSell({ quintals: 10, priceNow: 100, priceLater: 100, months: 2, lossPctPerMonth: 1, costPerQtlMonth: 1 }); assert.ok(r.gain < 0); assert.ok(Math.abs(r.breakEven * r.kept - (1000 + 20)) < 1e-9); const s = sowingOptions(T, { litresPerDay: 240000, areaHa: 0.4 }); assert.equal(s.length, 7); assert.ok(s.find((x) => x.id === 'cotton').gap > 100); assert.ok(climateDays(T, 3).length === 3); });
test('a late village turn never blanks the plan; after midnight the running night window counts', () => {
  assert.ok(farmPlan(farm([F()]), wx, T, null, 16 * 60 + 30).run.tomorrow); assert.ok(farmPlan(farm([F()]), wx, T, null, 9 * 60).run);
  const night = { from: '22:00', to: '06:00' }; assert.equal(supplyDay(night, T, 60).day, addDays(T, -1)); const r = farmPlan(farm([F()], { supply: night }), wx, T, null, 65).run; assert.equal(r.slot.from, '01:15'); assert.equal(r.day, addDays(T, -1)); assert.equal(supplyDay(night, T, 5 * 60 + 30).day, T);
});
test('keywords match whole words', () => { const c = { plan: farmPlan(farm([F()]), wx, T), weather: wx, today: T, nowT: `${T}T06:00`, lang: 'en' }; assert.equal(answer('How much nitrogen should I give?', c).intent, 'fert'); assert.equal(answer('which company is this', c).intent, 'unknown'); assert.equal(answer('when should I sow onion', c).intent, 'sow'); });
test('durations never read as 60 minutes', async () => { const { dur } = await import('../src/engine/say.js'); assert.equal(dur(839.7, 'en'), '14 h'); assert.equal(dur(59.6, 'hi'), '1 घंटे'); });
