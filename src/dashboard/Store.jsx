import React, { useState } from 'react';
import { holdOrSell, SAFE_MOISTURE } from '../engine/store.js';
import { num } from '../engine/say.js';
import { CROPS } from '../engine/crops.js';
import { Panel, Field, inputCls } from './ui.jsx';
export default function Store() {
  const [v, setV] = useState({ crop: 'wheat', quintals: 20, priceNow: 2500, priceLater: 2750, months: 3, lossQ: 1, cost: 12 }), set = (k) => (e) => setV({ ...v, [k]: k === 'crop' ? e.target.value : Math.max(0, +e.target.value) });
  const r = holdOrSell({ quintals: v.quintals, priceNow: v.priceNow, priceLater: v.priceLater, months: v.months, lossPctPerMonth: v.lossQ, costPerQtlMonth: v.cost }), hold = r.gain > 0;
  const F = (k, label, hint) => <Field label={label} hint={hint}><input type="number" min="0" inputMode="decimal" className={inputCls} value={v[k]} onChange={set(k)} /></Field>;
  return (
    <div className="space-y-4"><div><h2 className="font-black text-2xl sm:text-3xl">Sell now or store?</h2><p className="text-[#dfe6d8]">Put in today's mandi rate and the rate you expect later. We take off storage cost and spoilage.</p></div>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <Panel title="Your harvest"><div className="grid sm:grid-cols-2 gap-4">
          <Field label="Crop"><select className={inputCls} value={v.crop} onChange={set('crop')}>{Object.keys(SAFE_MOISTURE).map((c) => <option key={c} value={c}>{CROPS[c].name}</option>)}</select></Field>
          {F('quintals', 'Quantity (quintals)')}{F('priceNow', "Today's rate (₹ per quintal)")}{F('priceLater', 'Rate you expect later (₹ per quintal)')}{F('months', 'Months in storage')}{F('lossQ', 'Spoilage each month (%)')}{F('cost', 'Storage cost (₹ per quintal, per month)')}
        </div><p className="text-sm mt-4">The numbers here are examples. For real rates use <a className="underline" href="https://enam.gov.in" target="_blank" rel="noreferrer">eNAM</a> or <a className="underline" href="https://agmarknet.gov.in" target="_blank" rel="noreferrer">Agmarknet</a>.</p></Panel>
        <section className="rounded-xl border-2 border-[#121c15] bg-[#FCF2DF] text-stone-900 p-5 sm:p-6" aria-live="polite">
          <h3 className="font-black text-2xl sm:text-3xl leading-tight">{hold ? `Storing earns ₹${num(r.gain)} more` : `Selling now is better by ₹${num(-r.gain)}`}</h3>
          <dl className="mt-4 space-y-2 text-base"><div className="flex justify-between gap-4"><dt>Sell today</dt><dd className="font-bold">₹{num(r.now)}</dd></div><div className="flex justify-between gap-4"><dt>Sell after {v.months} months, costs taken off</dt><dd className="font-bold">₹{num(r.later)}</dd></div><div className="flex justify-between gap-4"><dt>Grain left after spoilage</dt><dd className="font-bold">{num(r.kept, 1)} quintals</dd></div></dl>
          <p className="mt-4 text-base">Storing only pays if the later rate is above <b>₹{num(r.breakEven)}</b> a quintal.</p>
          <p className="mt-3 text-base">Dry {CROPS[v.crop].name.toLowerCase()} to about {SAFE_MOISTURE[v.crop]}% moisture before you bag it. Damp grain grows mould.</p>
        </section>
      </div></div>
  );
}
