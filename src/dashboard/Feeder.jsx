import React, { useMemo, useState } from 'react';
import { simulateFeeder, STEP } from '../engine/feeder.js';
import { fmt } from '../engine/pump.js';
import { num } from '../engine/say.js';
import { Panel, Legend, USUAL_C, AGRI_C, Seg } from './ui.jsx';
export function LoadChart({ r, solar }) {
  const [at, setAt] = useState(null), W = 640, H = 250, L = 44, B = 28, T = 10, top = Math.ceil(Math.max(r.peakBefore, ...r.sun) / 50) * 50;
  const x = (i) => L + ((W - L - 8) * i) / r.slots, y = (v) => T + (H - T - B) * (1 - v / top);
  const line = (a) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}L${x(i + 1)},${y(v)}`).join('');
  const move = (e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(r.slots - 1, Math.floor((((e.clientX - b.left) / b.width) * W - L) / ((W - L - 8) / r.slots))))); };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y" role="img" aria-label={`Pump load through the supply window. Peak ${num(r.peakBefore)} kW when all start together, ${num(r.peakAfter)} kW when staggered.`} onPointerMove={move} onPointerLeave={() => setAt(null)}>
        {[0, 1, 2, 3, 4].map((k) => { const v = (top * k) / 4; return <g key={k}><line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} stroke="#23472f" /><text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="13" fill="#b9c7b6">{Math.round(v)}</text></g>; })}
        {solar && <path d={`${line(r.sun)}L${x(r.slots)},${y(0)}L${x(0)},${y(0)}Z`} fill="#fbc33c" opacity="0.14" />}
        <path d={line(r.before)} fill="none" stroke={USUAL_C} strokeWidth="2.5" strokeLinejoin="round" /><path d={line(r.after)} fill="none" stroke={AGRI_C} strokeWidth="2.5" strokeLinejoin="round" />
        {Array.from({ length: 5 }, (_, k) => Math.round((r.slots * k) / 4)).map((i) => <text key={i} x={Math.min(W - 24, x(i))} y={H - 8} textAnchor="middle" fontSize="13" fill="#b9c7b6">{fmt(r.from + i * STEP)}</text>)}
        {at != null && <line x1={x(at + 0.5)} x2={x(at + 0.5)} y1={T} y2={H - B} stroke="#FCF2DF" strokeWidth="1" />}
      </svg>
      <p className="text-sm min-h-6 text-[#dfe6d8]" aria-live="polite">{at != null ? `${fmt(r.from + at * STEP)}: ${num(r.before[at])} kW together, ${num(r.after[at])} kW staggered${solar ? `, solar ${num(r.sun[at])} kW` : ''}` : 'Load on the feeder, kW. Touch the chart to read a time.'}</p>
    </div>
  );
}
export default function Feeder({ s }) {
  const { farm, update, turns } = s, [pumps, setPumps] = useState(60), [join, setJoin] = useState(100), [save, setSave] = useState(20), [solar, setSolar] = useState('grid');
  const r = useMemo(() => simulateFeeder({ pumps, adoption: join / 100, waterSaving: save / 100, solarKw: solar === 'solar' ? pumps * 3.3 : 0 }), [pumps, join, save, solar]);
  const cut = 100 * (1 - r.peakAfter / r.peakBefore), kwhCut = 100 * (1 - r.kwhAfter / r.kwhBefore);
  const Slide = ({ label, v, set, min, max, step, unit }) => <label className="block"><span className="flex justify-between text-sm font-bold"><span>{label}</span><span>{v}{unit}</span></span><input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} className="w-full h-11 accent-[#fbc33c] cursor-pointer" /></label>;
  return (
    <div className="space-y-4">
      <div><h2 className="font-black text-2xl sm:text-3xl">When the whole village pumps at once</h2><p className="text-[#dfe6d8] max-w-3xl mt-1">Most pumps have auto-starters, so every motor kicks in the moment 3-phase power arrives. AgriVue gives each pump its own days of the week and its own start time, inside the same supply hours.</p></div>
      <div className="grid lg:grid-cols-[1fr_300px] gap-4">
        <Panel title={cut >= 1 ? `Peak load falls ${Math.round(cut)}%, from ${num(r.peakBefore)} to ${num(r.peakAfter)} kW` : `Peak load stays at ${num(r.peakBefore)} kW`} right={<span className="text-[13px] font-bold border border-[#6b8f76] rounded px-2 py-1 shrink-0">Simulated</span>}>
          <LoadChart r={r} solar={solar === 'solar'} /><Legend items={[[USUAL_C, 'All start together'], [AGRI_C, 'AgriVue rota, busiest day'], ...(solar === 'solar' ? [['#6b5a22', 'Solar plant output']] : [])]} />
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5 text-sm"><div><dt className="text-[#dfe6d8]">Most motors starting in one 15 minutes</dt><dd className="font-black text-xl">{r.startsBefore} to {r.startsAfter}</dd></div><div><dt className="text-[#dfe6d8]">Energy drawn in the window</dt><dd className="font-black text-xl">{Math.round(kwhCut)}% less</dd></div>{solar === 'solar' && <div><dt className="text-[#dfe6d8]">Pumping done on local solar</dt><dd className="font-black text-xl">{Math.round(100 * (1 - r.gridBefore / r.kwhBefore))}% to {Math.round(100 * (1 - r.gridAfter / r.kwhAfter))}%</dd></div>}</dl>
        </Panel>
        <Panel title="Change the village">
          {Slide({ label: 'Pumps on the feeder', v: pumps, set: setPumps, min: 20, max: 200, step: 10, unit: '' })}
          {Slide({ label: 'Farmers who join', v: join, set: setJoin, min: 0, max: 100, step: 10, unit: '%' })}
          {Slide({ label: 'Shorter pump runs', v: save, set: setSave, min: 0, max: 50, step: 5, unit: '%' })}
          <p className="text-sm font-bold mt-2 mb-2">Feeder supply</p><Seg label="Feeder supply" value={solar} onChange={setSolar} options={[['grid', 'Grid'], ['solar', 'Solar feeder']]} />
        </Panel>
      </div>
      <Panel title="Your own pump in this schedule"><p className="text-[15px] mb-2">Your turns in the week:</p><ul className="flex flex-wrap gap-2 mb-3">{turns.map((t) => <li key={t.day} className="border-2 border-[#3b6b4b] rounded-lg px-3 py-1.5 text-sm font-bold">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][t.day]} from {fmt(+farm.supply.from.slice(0, 2) * 60 + +farm.supply.from.slice(3) + t.start * STEP)} to {fmt(+farm.supply.from.slice(0, 2) * 60 + +farm.supply.from.slice(3) + (t.start + t.len) * STEP)}</li>)}</ul><p className="text-[15px] mb-3">If you follow the rota, the Today tab waters only in these turns. Every pump in the village has to keep its turns for the peak to fall.</p><Seg label="Follow village schedule" value={farm.joinFeeder ? 'y' : 'n'} onChange={(v) => update({ joinFeeder: v === 'y' })} options={[['n', 'Use my best time'], ['y', 'Follow the village schedule']]} /></Panel>
      <p className="text-[13px] text-[#b9c7b6] max-w-3xl">How this is worked out: pumps of 3, 5 and 7.5 HP, each normally run every day for 4 to 8 hours of an 8-hour supply. Shorter pump runs start at 20%, close to the saving in our season test. The neighbours are simulated, not real farms. Real use would need the electricity company's feeder timetable.</p>
    </div>
  );
}
