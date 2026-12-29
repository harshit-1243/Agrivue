import React, { useState } from 'react';
import { Volume2, Check, CloudRain, Sun, Camera, SprayCan, Shovel, Wheat, Droplets, AlertTriangle } from 'lucide-react';
import { CROPS } from '../engine/crops.js';
import { say, cropName, stageName, dur, num, LANGS, ui, amount, dayDone, weekdayName, dueIn } from '../engine/say.js';
import { windowMinutes } from '../engine/plan.js';
import { fmt } from '../engine/pump.js';
import { Panel, Btn, Sprite, Legend } from './ui.jsx';

export function speak(text, lang) {
  if (!('speechSynthesis' in window)) return false;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = LANGS[lang].voice; u.rate = 0.92;
  const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-') === u.lang) || (lang === 'mr' && speechSynthesis.getVoices().find((x) => x.lang.startsWith('hi'))); if (v) u.voice = v;
  speechSynthesis.speak(u); return true;
}
// Soil water as a tank: full at the top, watering line where the crop starts to suffer.
export function SoilTank({ p, small }) {
  const h = small ? 84 : 150, full = p.taw, y = (dr) => (Math.min(full, dr) / full) * h, pct = Math.round(p.wetness * 100), line = y(p.raw);
  const label = `Soil water ${pct}% of capacity. Water before it drops to ${Math.round(100 - (p.raw / full) * 100)}%.`;
  return (
    <svg viewBox={`0 0 ${small ? 64 : 150} ${h + 2}`} width={small ? 64 : 150} height={h + 2} role="img" aria-label={label}>
      <title>{label}</title>
      <rect x="1" y="1" width={small ? 30 : 58} height={h} fill="#3a2612" stroke="#7a5a33" strokeWidth="2" />
      <rect x="2" y={1 + y(p.dr)} width={small ? 28 : 56} height={Math.max(0, h - y(p.dr) - 1)} fill="#3987e5" />
      <line x1="0" x2={small ? 36 : 66} y1={1 + line} y2={1 + line} stroke="#FCF2DF" strokeWidth="1.5" strokeDasharray="6 4" />
      <text x={small ? 38 : 70} y={Math.min(h - 2, Math.max(12, line + 5))} fill="#FCF2DF" fontSize={small ? 11 : 13} fontFamily="Neris">{small ? 'dry' : 'water by here'}</text>
    </svg>
  );
}
const TASK = {
  pump: [Droplets, (t, l) => [say('run', l, { crop: cropName(t.field.crop, l), time: dur(t.slot.minutes, l), from: t.slot.from, to: t.slot.to, tomorrow: t.tomorrow })]],
  rainHold: [CloudRain, (t, l) => [say('rainHold', l, { crop: cropName(t.field.crop, l), mm: Math.round(t.rain) })]],
  harvest: [Wheat, (t) => [`${CROPS[t.field.crop].name} should be ready. Check grain hardness, then cut on a dry day.`]],
  crownRoot: [Droplets, () => ['Wheat is at crown-root stage. This is the watering you must not miss.']],
  weed: [Shovel, (t) => [`Weed the ${CROPS[t.field.crop].name.toLowerCase()} this week, while the crop is still open.`]],
  scan: [Camera, () => ['Take this week\'s two photos: one leaf, one whole field.']],
  disease: [AlertTriangle, (t) => [`${t.risk.level === 'high' ? 'High' : 'Some'} disease risk: about ${Math.round(t.risk.hoursPerDay)} damp hours a day. Look under the leaves.`]],
  spray: [SprayCan, (t, l) => [say('spray', l, { w: `${t.window.date.slice(8)}/${t.window.date.slice(5, 7)}, ${t.window.from}:00-${t.window.to}:00` })]],
  noSpray: [SprayCan, (t, l) => [say('spray', l, { w: null })]],
};
export default function Today({ s, go }) {
  const { farm, plan, weather, tasks, today, update, logRun, undoRun, doneRun, loading } = s, l = farm.lang, r = plan.run, [asking, setAsking] = useState(false);
  const window8 = windowMinutes(farm.supply), choices = Array.from({ length: Math.floor(window8 / 30) }, (_, i) => (i + 1) * 30), [ran, setRan] = useState(0);
  const next = plan.fields.filter((f) => f.dueIn != null && f.action === 'wait').sort((a, b) => a.dueIn - b.dueIn)[0], hold = plan.fields.find((f) => f.action === 'rainHold');
  const doneField = doneRun && farm.fields.find((f) => f.id === doneRun.field);
  const head = doneRun ? null : r ? say('run', l, { crop: cropName(r.field.crop, l), time: dur(r.slot.minutes, l), from: r.slot.from, to: r.slot.to, tomorrow: r.tomorrow })
    : plan.offTurn ? say('offTurn', l, { crop: cropName(plan.offTurn.crop, l), day: weekdayName(plan.offTurn.date, l), from: fmt(plan.offTurn.start) })
    : hold ? say('rainHold', l, { crop: cropName(hold.field.crop, l), mm: Math.round(hold.rain3) }) : say('none', l, { days: next?.dueIn, crop: next ? cropName(next.field.crop, l) : '' });
  const nextName = plan.nextTurn && weekdayName(plan.nextTurn.date, l);
  const sub = r && !doneRun && r.sections > 1 ? say('section', l, { a: r.section, b: r.sections, tomorrow: r.tomorrow, next: nextName }) : '';
  const fc = weather.daily.filter((d) => d.date >= today).slice(0, 7), key = `tasks-${today}`, ticks = farm.done[key] || [];
  const toggle = (id) => update((f) => ({ done: { ...f.done, [key]: ticks.includes(id) ? ticks.filter((x) => x !== id) : [...ticks, id] } }));
  const main = r || next || plan.fields[0];
  return (
    <div className="space-y-4">
      <section className="rounded-xl border-2 border-[#121c15] bg-[#FCF2DF] text-stone-900 p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row gap-5 sm:items-center justify-between">
          <div className="max-w-2xl">
            <p className="font-bold text-emerald-900 text-sm mb-2">{new Date(`${today}T00:00`).toLocaleDateString(LANGS[l].voice, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            {doneRun ? <h2 className="font-black text-2xl sm:text-4xl leading-tight">{dayDone(!!doneField?.job, l, nextName)}</h2> : <h2 lang={l} className="font-black text-2xl sm:text-4xl leading-tight">{head}</h2>}
            {sub && <p lang={l} className="mt-2 text-base">{sub}</p>}
            {r && !doneRun && <p className="mt-3 text-base text-stone-800">{amount(num(r.litresToday), num(r.kwh, 1), l)} {l !== 'en' ? '' : r.slot.dark ? 'Your supply is at night this week, so carry a torch and boots.' : plan.nextTurn ? "This is your pump's turn in the village rota." : r.slot.leftover > 0 || r.sections > r.section ? 'The field is large for this pump, so it needs all the supply hours left.' : 'This is the calmest, coolest time within the supply hours left.'}</p>}
            <div className="flex flex-wrap gap-2 mt-4">
              {r && !doneRun && !asking && <Btn kind="dark" onClick={() => { setRan(Math.min(window8, Math.max(30, Math.round(r.slot.minutes / 30) * 30))); setAsking(true); }}><Check className="inline w-4 h-4 mr-1.5 -mt-0.5" />{ui(r.tomorrow ? 'I already ran it today' : 'I ran the pump', l)}</Btn>}
              {head && <Btn kind="dark" onClick={() => speak(`${head} ${sub}`, l)}><Volume2 className="inline w-4 h-4 mr-1.5 -mt-0.5" />{ui('Listen', l)}</Btn>}
            </div>
            {asking && !doneRun && r && <div className="flex flex-wrap items-end gap-2 mt-3"><label className="text-sm font-bold">{ui('How long did it run?', l)}<select className="block mt-1 min-h-11 rounded-lg border-2 border-[#121c15] bg-white px-3 text-base" value={ran} onChange={(e) => setRan(+e.target.value)}>{choices.map((m) => <option key={m} value={m}>{dur(m, l)}</option>)}</select></label><Btn kind="dark" onClick={() => { logRun(r, ran); setAsking(false); }}>{ui('Save', l)}</Btn><button type="button" className="min-h-11 px-3 underline font-bold cursor-pointer" onClick={() => setAsking(false)}>{ui('Cancel', l)}</button></div>}
            {doneRun && <p className="mt-3 text-base">{dur(doneRun.minutes, l)}, {num(doneRun.litres)} L <button type="button" className="min-h-11 px-2 underline font-bold cursor-pointer" onClick={undoRun}>{ui('Undo', l)}</button></p>}
          </div>
          {main && main.raw && <div className="bg-[#0d1c11] text-[#FCF2DF] rounded-lg p-4 self-start sm:self-auto shrink-0"><div className="flex items-center gap-2 mb-2"><Sprite crop={CROPS[main.field.crop]} size={28} /><span className="font-bold text-sm">{main.field.name} soil: {Math.round(main.wetness * 100)}%</span></div><SoilTank p={main} /></div>}
        </div>
      </section>
      {farm.sample && <p className="text-sm text-[#dfe6d8] px-1">This is a sample farm. {loading ? 'Getting live weather.' : weather.source === 'climate' ? 'You are offline, so it uses the usual weather for this month.' : 'The weather and the sums are real.'} Ramesh and his fields are made up. <button type="button" className="underline font-bold cursor-pointer text-[#fbc33c] min-h-11" onClick={() => go('fields')}>Enter your own farm</button></p>}
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={ui('To do today', l)}>
          <ul className="divide-y divide-[#23472f]">
            {tasks.map((t) => { const [Icon, f] = TASK[t.kind], on = ticks.includes(t.id) || (t.kind === 'pump' && doneRun); return (
              <li key={t.id}><button type="button" aria-pressed={!!on} onClick={() => (t.kind === 'scan' && !on ? go('leaf') : toggle(t.id))} className="w-full text-left flex gap-3 items-start py-3 cursor-pointer min-h-11">
                <span className={`mt-0.5 w-6 h-6 shrink-0 rounded border-2 grid place-items-center ${on ? 'bg-[#fbc33c] border-[#fbc33c] text-stone-950' : 'border-[#6b8f76]'}`}>{on && <Check className="w-4 h-4" strokeWidth={3} />}</span>
                <Icon className="w-5 h-5 mt-0.5 shrink-0 text-[#fbc33c]" aria-hidden="true" /><span lang={l} className={`text-[15px] leading-snug ${on ? 'line-through opacity-70' : ''}`}>{f(t, l)[0]}</span></button></li>); })}
          </ul>
        </Panel>
        <Panel title={ui('Your fields', l)} right={<button type="button" className="text-sm underline cursor-pointer min-h-11 -mt-2.5" onClick={() => go('fields')}>Edit</button>}>
          <ul className="space-y-3">
            {plan.fields.map((p) => <li key={p.field.id} className="flex items-center gap-3"><Sprite crop={CROPS[p.field.crop]} size={44} /><div className="flex-1 min-w-0"><p className="font-bold">{p.field.name}: {CROPS[p.field.crop].name}{l !== 'en' && ` (${cropName(p.field.crop, l)})`}</p><p lang={l} className="text-sm text-[#dfe6d8]">{p.das >= 0 ? `Day ${p.das}, ${stageName(p.stage, l)}` : 'Not sown yet'}</p><p className="text-sm text-[#dfe6d8]">{p.action === 'irrigate' ? (p.field.id === r?.field.id ? ui('Watering today', l) : plan.offTurn ? ui('Waiting for its turn', l) : ui('Next in the queue for the pump', l)) : p.action === 'rainHold' ? 'Waiting for rain' : p.action === 'dryDown' ? 'Enough water stored to finish the crop' : p.action === 'harvest' ? 'Ready to harvest' : p.dueIn == null ? ui('No water needed this week', l) : dueIn(p.dueIn, l)}</p></div>{p.raw && p.das >= 0 && <SoilTank p={p} small />}</li>)}
          </ul>
          <div className="mt-3"><Legend items={[['#3987e5', 'Water in the root zone'], ['#3a2612', 'Used up']]} /></div>
        </Panel>
      </div>
      <Panel title={`Next 7 days in ${farm.place.split(',')[0]}`} right={<span className="text-[13px] text-[#b9c7b6] text-right">{loading ? 'Loading weather' : { live: 'Live forecast, Open-Meteo', saved: 'Saved forecast (offline)', climate: 'Offline: usual weather for the month' }[weather.source]}</span>}>
        <div className="grid grid-cols-7 gap-1 sm:gap-3 text-center">
          {fc.map((d) => <div key={d.date} className="rounded-lg bg-[#08120b] py-3 px-0.5"><p className="text-[13px] font-bold">{new Date(`${d.date}T00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}</p>{d.rain >= 1 ? <CloudRain className="mx-auto my-2 w-5 h-5 text-[#7ab6ff]" /> : <Sun className="mx-auto my-2 w-5 h-5 text-[#fbc33c]" />}<p className="text-sm font-bold">{Math.round(d.tmax)}°</p><p className="text-[13px] text-[#b9c7b6]">{Math.round(d.tmin)}°</p><p className="text-[13px] mt-1">{d.rain >= 1 ? `${Math.round(d.rain)} mm` : 'dry'}</p></div>)}
        </div>
      </Panel>
    </div>
  );
}
