import React, { useEffect, useMemo, useState } from 'react';
import { monteCarlo, runSeason, PRACTICE } from '../engine/season.js';
import { cropLength } from '../engine/water.js';
import { loadPastSeasons } from '../engine/weather.js';
import { flowLph, KW_PER_HP } from '../engine/pump.js';
import { num } from '../engine/say.js';
import { CROPS } from '../engine/crops.js';
import { Panel, Bars, Seg, Btn, USUAL_C, AGRI_C } from './ui.jsx';
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
export default function Proof({ s }) {
  const { farm, today } = s, [practice, setPractice] = useState('heavy'), [method, setMethod] = useState('flood'), [real, setReal] = useState(null), [state, setState] = useState(''), [leaf, setLeaf] = useState(null);
  const r = useMemo(() => monteCarlo({ method, usual: PRACTICE[practice], pump: farm.pump }), [practice, method, farm.pump]);
  useEffect(() => { fetch('model/leaf.json?v=2').then((x) => x.json()).then(setLeaf).catch(() => {}); }, []);
  useEffect(() => { replay(); }, [farm.lat, farm.lon]); // eslint-disable-line
  async function replay() {
    setState('loading');
    try {
      const n = cropLength('wheat'), y = +today.slice(0, 4), last = today.slice(5) > '04-01' ? y - 1 : y - 2;
      setReal(await loadPastSeasons(farm, CROPS.wheat.sow, n, last)); setState('');
    } catch { setReal(null); setState('error'); }
  }
  const rows = real && real.map(({ year, days }) => ({ year, u: runSeason({ crop: 'wheat', soil: 'clay', method: 'flood', mode: 'usual', days, usual: PRACTICE[practice] }), a: runSeason({ crop: 'wheat', soil: 'clay', method, mode: 'agrivue', days }) }));
  const per = (m) => (10000 / flowLph(farm.pump, m)) * farm.pump.hp * KW_PER_HP, usualUnits = per('flood'), ourUnits = per(method);
  const saved = rows ? med(rows.map((x) => 100 * (1 - x.a.gross / x.u.gross))) : r.savedPct.median, kwh = rows ? med(rows.map((x) => x.u.gross * usualUnits - x.a.gross * ourUnits)) : r.kwhSaved.median;
  const yu = rows ? med(rows.map((x) => x.u.yieldPct)) : r.yieldUsual.median, ya = rows ? med(rows.map((x) => x.a.yieldPct)) : r.yieldAgri.median;
  const M = leaf?.metrics;
  return (
    <div className="space-y-4">
      <div><h2 className="font-black text-2xl sm:text-3xl">Does it really save water?</h2><p className="text-[#dfe6d8] max-w-3xl">We run one hectare of wheat on black soil through whole seasons, once with the usual habit and once with AgriVue, under exactly the same weather.</p></div>
      <div className="grid sm:grid-cols-2 gap-4"><div><p className="font-bold text-sm mb-2">Farmer's usual habit</p><Seg label="Usual habit" value={practice} onChange={setPractice} options={[['heavy', '6 floodings of 10 cm'], ['textbook', '5 floodings of 7.5 cm']]} /></div><div><p className="font-bold text-sm mb-2">With AgriVue, water by</p><Seg label="Method" value={method} onChange={setMethod} options={[['flood', 'Flood'], ['sprinkler', 'Sprinkler'], ['drip', 'Drip']]} /></div></div>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <Panel title={saved >= 5 ? `${Math.round(saved)}% less water, ${num(Math.abs(kwh))} ${kwh >= 0 ? 'fewer' : 'more'} units of power per hectare` : saved <= -5 ? `${Math.round(-saved)}% more water, to avoid crop stress` : 'About the same water'} right={<span className="text-[13px] font-bold border border-[#6b8f76] rounded px-2 py-1 shrink-0">Simulated</span>}>
          <Bars unit=" mm" rows={[{ label: 'Usual habit', value: rows ? med(rows.map((x) => x.u.gross)) : r.usualMm.median, color: USUAL_C, note: `${rows ? med(rows.map((x) => x.u.count)) : r.countUsual.median} waterings a season` }, { label: 'AgriVue', value: rows ? med(rows.map((x) => x.a.gross)) : r.agriMm.median, color: AGRI_C, note: `${rows ? med(rows.map((x) => x.a.count)) : r.countAgri.median} waterings a season` }]} />
          <p className="text-sm text-[#dfe6d8] mt-4">{rows ? `Median of ${rows.length} real winters at ${farm.place.split(',')[0]}.` : `Median of ${r.seasons} seasons generated from India Meteorological Department averages for Nagpur. In 8 of 10 seasons the change was between ${Math.round(r.savedPct.low)}% and ${Math.round(r.savedPct.high)}%.`} Expected yield: {Math.round(rows ? med(rows.map((x) => x.u.yieldPct)) : r.yieldUsual.median)}% of the maximum with the usual habit, {Math.round(rows ? med(rows.map((x) => x.a.yieldPct)) : r.yieldAgri.median)}% with AgriVue.</p>
          {kwh < 0 && saved >= 5 && <p className="text-sm mt-2">Sprinklers and drip lines need pressure, so each litre takes more power. From a shallow well that can cancel the energy saved.</p>}
          {saved < 5 && <p className="text-sm mt-2">{yu < ya - 4 ? `This habit gives the crop too little water in most winters. AgriVue spends more water here to protect the harvest.` : 'A farmer who already waters carefully gains little from scheduling alone.'}</p>}
        </Panel>
        <Panel title="Five real winters">
          <p className="text-[15px] mb-3">The same test on the recorded weather of the last five wheat seasons at your place.</p>
          <Btn onClick={replay} disabled={state === 'loading'}>{state === 'loading' ? 'Downloading weather' : rows ? 'Run again' : 'Run on 5 real winters'}</Btn>{state === 'error' && <p className="text-sm mt-3">Could not reach the weather archive. Connect to the internet and try again.</p>}
          {rows && <div className="overflow-x-auto mt-4"><table className="w-full text-sm text-left"><thead><tr className="border-b border-[#3b6b4b]"><th className="py-2 pr-3">Winter</th><th className="pr-3">Usual</th><th className="pr-3">AgriVue</th><th className="pr-3">Saved</th><th>Yield, usual / AgriVue</th></tr></thead><tbody>{rows.map((x) => <tr key={x.year} className="border-b border-[#23472f]"><td className="py-2 pr-3">{x.year}-{String(x.year + 1).slice(2)}</td><td className="pr-3">{num(x.u.gross)} mm</td><td className="pr-3">{num(x.a.gross)} mm</td><td className="pr-3">{Math.round(100 * (1 - x.a.gross / x.u.gross))}%</td><td>{Math.round(x.u.yieldPct)}% / {Math.round(x.a.yieldPct)}%</td></tr>)}</tbody></table></div>}
        </Panel>
        {M && <Panel title={`Leaf checker: ${Math.round(M.field.acc * 100)}% right on field photos, ${Math.round(M.lab.acc * 100)}% on clean ones`} right={<span className="text-[13px] font-bold border border-[#6b8f76] rounded px-2 py-1 shrink-0">Tested</span>}><p className="text-[15px]">Checked on photos it had never seen: {num(M.field.n)} taken in real fields and gardens and {num(M.lab.n)} taken on a plain background. In field photos the right answer is among its top three {Math.round(M.field.top3 * 100)}% of the time.</p><p className="text-[15px] mt-3">It answers only when at least 60% sure. In field photos that is {Math.round(M.field.answered * 100)}% of the time, and then it is right {Math.round(M.field.accWhenAnswered * 100)}% of the time. Otherwise it says it is not sure.</p><p className="text-sm text-[#dfe6d8] mt-3">Weakest on grey leaf spot in maize and mosaic virus and bacterial spot in tomato. More local photos will help most.</p></Panel>}
        <Panel title="What is real and what is simulated"><ul className="space-y-2 text-[15px]"><li><b>Real:</b> the weather and forecast, the water and pump sums, and the leaf checker running on this phone.</li><li><b>Simulated:</b> the neighbours on the village feeder and the season comparison.</li><li><b>Sample:</b> Ramesh, his fields and the storage prices.</li><li><b>Not tested yet:</b> on a working farm.</li></ul></Panel>
      </div>
    </div>
  );
}
