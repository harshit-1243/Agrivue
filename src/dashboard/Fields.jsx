import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CROPS, SOILS, METHODS } from '../engine/crops.js';
import { findPlace } from '../engine/weather.js';
import { flowLph } from '../engine/pump.js';
import { stageName, cropName, num } from '../engine/say.js';
import { cropLength, addDays } from '../engine/water.js';
import { areaTotal } from '../engine/plan.js';
import { sowingOptions } from '../engine/suit.js';
import { Panel, Btn, Field, inputCls, Sprite, Seg } from './ui.jsx';
const ACRE = 0.404686;
function PlotArt({ p }) {
  const c = CROPS[p.field.crop], grow = Math.min(1, Math.max(0.35, p.das / (c.stages[0] + c.stages[1])));
  return (
    <div className="relative h-32 grid place-items-center overflow-hidden" aria-hidden="true" style={{ background: 'repeating-linear-gradient(0deg,#1b1208,#1b1208 8px,#2a1c0d 8px,#2a1c0d 14px,#150e07 14px,#150e07 20px)' }}>
      {[0, 1].map((row) => <div key={row} className="flex items-end justify-center gap-4" style={{ marginTop: row ? -6 : 8 }}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className="crop-stalk" style={{ animationDelay: `${i * 0.3 + row * 0.2}s` }}><Sprite crop={c} size={Math.round((row ? 44 : 34) * grow)} /></span>)}</div>)}
    </div>
  );
}
export default function Fields({ s }) {
  const { farm, plan, update, setField, today, reset } = s, [open, setOpen] = useState(null), [q, setQ] = useState(''), [hits, setHits] = useState(null);
  const edit = farm.fields.find((f) => f.id === open);
  const search = async (e) => { e.preventDefault(); if (!q.trim()) return; try { setHits(await findPlace(q)); } catch { setHits('error'); } };
  const add = () => { const id = `f${Date.now()}`; update((f) => ({ sample: false, fields: [...f.fields, { id, name: `Field ${f.fields.length + 1}`, crop: 'wheat', areaHa: +(ACRE).toFixed(2), sown: addDays(today, -20), soil: 'clay', method: 'flood', log: [] }] })); setOpen(id); };
  const pump = (p) => update((f) => ({ sample: false, pump: { ...f.pump, ...p } }));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-black text-2xl sm:text-3xl">{farm.farmer}'s farm</h2><p className="text-[#dfe6d8]">{num(areaTotal(farm) / ACRE, 1)} acres ({num(areaTotal(farm), 1)} ha), {farm.place}</p></div><Btn onClick={add}><Plus className="inline w-4 h-4 mr-1 -mt-0.5" />Add a field</Btn></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {plan.fields.map((p) => <article key={p.field.id} className={`rounded-xl border-2 overflow-hidden bg-[#0d1c11] ${open === p.field.id ? 'border-[#fbc33c]' : 'border-[#23472f]'}`}><PlotArt p={p} /><div className="p-4"><h3 className="font-black text-lg">{p.field.name}</h3><p className="text-sm text-[#dfe6d8]">{CROPS[p.field.crop].name} ({cropName(p.field.crop, 'hi')}), {num(p.field.areaHa / ACRE, 1)} {num(p.field.areaHa / ACRE, 1) === '1' ? 'acre' : 'acres'}</p><p className="text-sm text-[#dfe6d8] mt-1">Day {p.das} of {cropLength(p.field.crop)}: {stageName(p.stage, 'en').toLowerCase()}</p><Btn kind="line" className="mt-3" aria-expanded={open === p.field.id} onClick={() => setOpen(open === p.field.id ? null : p.field.id)}>{open === p.field.id ? 'Close' : 'Edit field'}</Btn></div></article>)}
      </div>
      {edit && <Panel title={`Edit ${edit.name}`} right={farm.fields.length > 1 && <button type="button" className="min-h-11 text-sm underline cursor-pointer -mt-2.5" onClick={() => { update((f) => ({ sample: false, fields: f.fields.filter((x) => x.id !== edit.id) })); setOpen(null); }}><Trash2 className="inline w-4 h-4 mr-1" />Remove</button>}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Field name"><input className={inputCls} value={edit.name} onChange={(e) => setField(edit.id, { name: e.target.value })} /></Field>
          <Field label="Crop"><select className={inputCls} value={edit.crop} onChange={(e) => setField(edit.id, { crop: e.target.value, job: null })}>{Object.entries(CROPS).map(([k, c]) => <option key={k} value={k}>{c.name} ({c.hi})</option>)}</select></Field>
          <Field label="Area in acres"><input type="number" min="0.1" max="25" step="0.1" className={inputCls} defaultValue={+(edit.areaHa / ACRE).toFixed(1)} key={edit.id} onChange={(e) => +e.target.value > 0 && setField(edit.id, { areaHa: Math.min(25, +e.target.value) * ACRE, job: null })} /></Field>
          <Field label="Sowing date"><input type="date" max={today} className={inputCls} value={edit.sown} onChange={(e) => e.target.value && setField(edit.id, { sown: e.target.value, job: null })} /></Field>
          <Field label="Soil"><select className={inputCls} value={edit.soil} onChange={(e) => setField(edit.id, { soil: e.target.value })}>{Object.entries(SOILS).map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}</select></Field>
          <Field label="How you water"><select className={inputCls} value={edit.method} onChange={(e) => setField(edit.id, { method: e.target.value })}>{Object.entries(METHODS).map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}</select></Field>
          <Field label="Last watered on" hint="Leave empty if you have not watered since sowing."><input type="date" min={edit.sown} max={today} className={inputCls} value={edit.log?.length ? edit.log[edit.log.length - 1].date : ''} onChange={(e) => setField(edit.id, { job: null, log: e.target.value ? [{ date: e.target.value, litres: Math.round((45 / METHODS[edit.method].eff) * edit.areaHa * 10000) }] : [] })} /></Field>
        </div></Panel>}
      <Panel title="What to sow next, on 1 acre">
        <ul className="grid sm:grid-cols-2 gap-x-8">{sowingOptions(today, { litresPerDay: plan.perDay, areaHa: ACRE }).slice(0, 6).map((o) => <li key={o.id} className="flex gap-3 items-center py-2.5 border-b border-[#23472f]"><Sprite crop={CROPS[o.id]} size={36} /><div><p className="font-bold">{CROPS[o.id].name}: {{ now: 'good time to sow now', later: `sow around ${new Date(`${o.start}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}`, thirsty: 'too much water for your pump', poor: o.meanTemp > 25 ? 'too hot in this season' : 'too cold in this season' }[o.verdict]}</p><p className="text-sm text-[#dfe6d8]">{o.irrigationMm < 20 ? 'Usual monsoon rain covers its need' : `Needs about ${Math.round(o.irrigationMm / 10) * 10} mm from the pump, about ${Math.max(1, Math.round(o.pumpDays))} full pump days`}</p></div></li>)}</ul>
        <p className="text-[13px] text-[#b9c7b6] mt-3">Worked out from usual Vidarbha weather (IMD averages), your pump and flood watering. Ask your KVK about varieties.</p>
      </Panel>
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Pump and power supply">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Pump size (HP)"><select className={inputCls} value={farm.pump.hp} onChange={(e) => pump({ hp: +e.target.value })}>{[2, 3, 5, 7.5, 10].map((h) => <option key={h} value={h}>{h} HP</option>)}</select></Field>
            <Field label="Water level below ground (metres)"><input type="number" min="3" max="200" className={inputCls} value={farm.pump.headM} onChange={(e) => +e.target.value >= 3 && pump({ headM: Math.min(200, +e.target.value) })} /></Field>
            <Field label="Bucket test (litres a minute)" hint="Time how long the pump takes to fill a drum. Leave 0 to use our estimate."><input type="number" min="0" className={inputCls} value={farm.pump.measuredLpm} onChange={(e) => pump({ measuredLpm: Math.min(3000, Math.max(0, +e.target.value)) })} /></Field>
            <div className="text-sm self-center"><p className="font-bold">Pump gives about {num(flowLph(farm.pump) / 60)} litres a minute</p><p className="text-[#dfe6d8]">{farm.pump.measuredLpm ? 'From your bucket test.' : 'Estimated from pump size and water depth at 40% overall efficiency.'}</p></div>
          </div>
          <div className="mt-4"><p className="font-bold text-sm mb-2">3-phase supply this week</p><Seg label="Supply" value={farm.supply.from === '09:00' ? 'day' : farm.supply.from === '22:00' ? 'night' : 'own'} onChange={(v) => update({ supply: v === 'day' ? { from: '09:00', to: '17:00' } : v === 'night' ? { from: '22:00', to: '06:00' } : { from: '08:00', to: '16:00' } })} options={[['day', 'Day, 9 to 5'], ['night', 'Night, 10 to 6'], ['own', 'Other']]} />
            {!['09:00', '22:00'].includes(farm.supply.from) && <div className="flex gap-3 mt-3"><Field label="From"><input type="time" className={inputCls} value={farm.supply.from} onChange={(e) => e.target.value && update((f) => ({ supply: { ...f.supply, from: e.target.value } }))} /></Field><Field label="To"><input type="time" className={inputCls} value={farm.supply.to} onChange={(e) => e.target.value && update((f) => ({ supply: { ...f.supply, to: e.target.value } }))} /></Field></div>}</div>
        </Panel>
        <Panel title="Farmer and place">
          <Field label="Farmer's name"><input className={inputCls} value={farm.farmer} onChange={(e) => update({ farmer: e.target.value, sample: false })} /></Field>
          <form onSubmit={search} className="mt-4 flex gap-2 items-end"><div className="flex-1"><Field label="Village, taluka or district"><input className={inputCls} value={q} placeholder={farm.place} onChange={(e) => setQ(e.target.value)} /></Field></div><Btn type="submit" kind="line">Search</Btn></form>
          {hits === 'error' && <p className="mt-2 text-sm">Could not search. Check your internet and try again.</p>}
          {Array.isArray(hits) && (hits.length ? <ul className="mt-2 divide-y divide-[#23472f]">{hits.map((h) => <li key={`${h.lat},${h.lon}`}><button type="button" className="py-2.5 text-left w-full underline cursor-pointer min-h-11" onClick={() => { update({ place: h.name, lat: h.lat, lon: h.lon, sample: false }); setHits(null); setQ(''); }}>{h.name}</button></li>)}</ul> : <p className="mt-2 text-sm">No place found. Try the taluka name.</p>)}
          {!farm.sample && <button type="button" className="underline text-sm mt-4 cursor-pointer min-h-11" onClick={() => { reset(); setOpen(null); }}>Go back to the sample farm (clears your entries)</button>}
        </Panel>
      </div>
    </div>
  );
}
