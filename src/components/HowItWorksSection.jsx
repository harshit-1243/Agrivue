import React, { useMemo, useState } from 'react';
import { CROPS, METHODS } from '../engine/crops.js';
import { addDays } from '../engine/water.js';
import { offlineWeather, todayIso } from '../engine/weather.js';
import { farmPlan } from '../engine/plan.js';
import { dur, num } from '../engine/say.js';

// A worked example on the same engine the app uses. Weather here is the usual (IMD) weather for the month.
const ACRE = 0.404686, AGE = 60;
const Card = ({ n, title, value, children }) => (
  <div className="bg-[#f5e9d2] border-2 border-[#121c15] rounded-lg p-4 sm:p-5">
    <div className="flex items-center gap-3 mb-2"><span className="w-9 h-9 shrink-0 grid place-items-center rounded bg-[#0a160e] text-[#fbc33c] font-black text-lg">{n}</span><h3 className="font-black text-base text-stone-950">{title}</h3></div>
    <p className="font-black text-2xl text-emerald-900 leading-tight">{value}</p>
    <p className="text-sm text-stone-800 mt-2 leading-relaxed">{children}</p>
  </div>
);
const Pick = ({ label, value, options, onChange }) => (
  <label className="block text-sm font-bold text-stone-900">{label}<select className="block w-full mt-1 min-h-11 rounded-lg border-2 border-[#121c15] bg-white px-3 text-base font-medium" value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
);
export default function HowItWorksSection() {
  const [crop, setCrop] = useState('wheat'), [ago, setAgo] = useState(30), [hp, setHp] = useState('5'), [method, setMethod] = useState('flood');
  const { field: f, run, flow } = useMemo(() => {
    const today = todayIso(), full = Math.round((130 / METHODS[method].eff) * ACRE * 10000);
    const farm = { fields: [{ id: 'x', name: 'Field', crop, areaHa: ACRE, sown: addDays(today, -AGE), soil: 'clay', method, log: [{ date: addDays(today, -ago), litres: full }] }], pump: { hp: +hp, headM: 18, wireToWater: 0.4 }, supply: { from: '09:00', to: '17:00' } };
    const p = farmPlan(farm, offlineWeather(today), today); return { field: p.fields[0], run: p.run, flow: p.fields[0].flow };
  }, [crop, ago, hp, method]);
  const name = CROPS[crop].name.toLowerCase(), pct = Math.round(f.wetness * 100), line = Math.round(100 * (1 - f.raw / f.taw));
  return (
    <section className="relative w-full bg-black text-[#FCF2DF] pt-6 sm:pt-8 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-12 overflow-hidden border-t-4 border-stone-900">
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
      <div className="relative max-w-7xl mx-auto flex flex-col items-center font-neris">
        <h2 className="font-black text-4xl sm:text-5xl md:text-6xl text-center tracking-tight leading-tight mt-10">How It Works</h2>
        <p className="mt-3 mb-8 bg-black text-stone-200 text-base sm:text-lg text-center max-w-2xl">Try it on one acre of black soil, {AGE} days after sowing. Change anything and the plan changes with it.</p>
        <div className="pixel-box-stepped w-full"><div className="pixel-box-inner bg-[#FCF2DF] p-4 sm:p-7 text-stone-900">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Pick label="Crop" value={crop} onChange={setCrop} options={['wheat', 'mustard', 'maize', 'onion', 'tomato'].map((c) => [c, CROPS[c].name])} />
            <label className="block text-sm font-bold">Last watered {ago} days ago<input type="range" min="2" max="45" value={ago} onChange={(e) => setAgo(+e.target.value)} className="block w-full h-11 mt-1 accent-[#1b7a43] cursor-pointer" /></label>
            <Pick label="Pump" value={hp} onChange={setHp} options={[['3', '3 HP'], ['5', '5 HP'], ['7.5', '7.5 HP']]} />
            <Pick label="Watering method" value={method} onChange={setMethod} options={Object.entries(METHODS).map(([k, m]) => [k, m.name])} />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-live="polite">
            <Card n="1" title="How much water is left?" value={`${pct}% in the soil`}>Each day the {name} drinks some and rain adds some. AgriVue keeps count from the day of sowing.</Card>
            <Card n="2" title="Does it need water now?" value={run ? 'Yes, water it' : f.dueIn == null ? 'No, not this week' : `Not yet, in ${f.dueIn} day${f.dueIn === 1 ? '' : 's'}`}>At this stage {name} starts to suffer below about {line}%. If enough rain is coming, the pump stays off.</Card>
            <Card n="3" title="How long should the pump run?" value={run ? dur((f.litres / flow) * 60, 'en') : 'Pump off'}>{run ? `${num(Math.round(f.litres / 1000) * 1000)} litres, from a pump giving about ${num(flow / 60)} litres a minute.` : `When it is time, this pump gives about ${num(flow / 60)} litres a minute.`}</Card>
            <Card n="4" title="When should it run?" value={run ? `${run.slot.from} to ${run.slot.to}` : 'No start time today'}>{run ? (run.sections > 1 ? `Power comes for 8 hours, so the field is split over ${run.sections} days.` : 'The calmest, coolest hours while the power is on.') : 'A start time appears on the day water is due.'}</Card>
          </div>
          <p className="text-[13px] text-stone-700 mt-5">This example uses the usual weather for the month, a water level 18 m down and power from 9 to 5. The app uses the live forecast for your village and your own supply hours.</p>
        </div></div>
      </div>
    </section>
  );
}
