import React, { useRef, useState } from 'react';
import { Camera, Image as ImageIcon } from 'lucide-react';
import { diagnose, canopyCover, expectedCover, DISEASES } from '../engine/leaf.js';
import { CROPS } from '../engine/crops.js';
import { kcOn, daysBetween } from '../engine/water.js';
import { Panel, Btn, Seg } from './ui.jsx';
const SAMPLES = { maize: [['rust', 'Sample 1'], ['blight', 'Sample 2'], ['healthy', 'Sample 3']], tomato: [['late', 'Sample 1'], ['curl', 'Sample 2'], ['healthy', 'Sample 3']] };
const pct = (x) => `${Math.min(99, Math.round(x * 100))}%`;
const bitmap = async (src) => { const b = src instanceof Blob ? src : await (await fetch(src)).blob(); return createImageBitmap(b, { imageOrientation: 'from-image' }); };
function Pick({ onFile, children, camera }) {
  const ref = useRef(); return <><input ref={ref} type="file" accept="image/*" {...(camera ? { capture: 'environment' } : {})} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) onFile(f); }} /><Btn kind={camera ? 'gold' : 'line'} onClick={() => ref.current.click()}>{children}</Btn></>;
}
export default function Leaf({ s }) {
  const { farm, today, update } = s, [crop, setCrop] = useState('maize'), [busy, setBusy] = useState(false), [res, setRes] = useState(null), [pic, setPic] = useState(null), [err, setErr] = useState(''), [last, setLast] = useState(null);
  const [fid, setFid] = useState(farm.fields[0].id), [cover, setCover] = useState(null), field = farm.fields.find((f) => f.id === fid) || farm.fields[0];
  const run = async (src, as = crop) => {
    setBusy(true); setErr(''); setRes(null); setLast(src); setPic(src instanceof Blob ? URL.createObjectURL(src) : src);
    try { let img; try { img = await bitmap(src); } catch { setErr('This photo could not be opened. Use a JPG or PNG, or take a new photo.'); setBusy(false); return; }
      const r = await diagnose(img, as); setRes(r); if (r.status === 'ok' && src instanceof Blob) update((f) => ({ scans: [...f.scans, { date: today, crop: as, id: r.top[0].id, p: r.top[0].p }].slice(-20) })); }
    catch (e) { console.error(e); setErr('The leaf checker could not start. Reload the page once while you are online, then it works without internet.'); }
    setBusy(false);
  };
  const field2 = async (f) => { try { setCover({ v: canopyCover(await bitmap(f)), url: URL.createObjectURL(f) }); update((x) => ({ scans: [...x.scans, { date: today, crop: field.crop, cover: true }].slice(-20) })); } catch { setCover(null); } };
  const exp = expectedCover(kcOn(field.crop, daysBetween(field.sown, today)), CROPS[field.crop].kc[1]), top = res?.top[0];
  return (
    <div className="space-y-4">
      <div><h2 className="font-black text-2xl sm:text-3xl">Weekly crop photos</h2><p className="text-[#dfe6d8]">Two photos a week: one leaf up close, one of the whole field. Photos stay on your phone.</p></div>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <Panel title="1. Check a leaf">
          <Seg label="Crop" value={crop} onChange={(c) => { setCrop(c); setRes(null); setPic(null); }} options={[['maize', 'Maize'], ['tomato', 'Tomato']]} />
          <p className="text-sm text-[#dfe6d8] my-3">Fill the frame with one leaf, in daylight, on a plain background such as your palm or a cloth.</p>
          <div className="flex flex-wrap gap-2"><Pick camera onFile={run}><Camera className="inline w-4 h-4 mr-1.5 -mt-0.5" />Take photo</Pick><Pick onFile={run}><ImageIcon className="inline w-4 h-4 mr-1.5 -mt-0.5" />Choose photo</Pick></div>
          <p className="text-sm font-bold mt-4 mb-2">No leaf at hand? Try one of these</p>
          <div className="flex gap-2">{SAMPLES[crop].map(([id, t]) => <button key={id} type="button" onClick={() => run(`samples/${crop}-${id}.jpg`)} className="cursor-pointer rounded-lg overflow-hidden border-2 border-[#3b6b4b] hover:border-[#fbc33c]"><img src={`samples/${crop}-${id}.jpg`} alt={`${crop} leaf, ${t.toLowerCase()}`} width="84" height="84" /></button>)}</div>
          <div aria-live="polite" className="mt-4">
            {busy && <p>Checking the leaf. The first check takes a little longer.</p>}{err && <p>{err}</p>}
            {res && <div className="flex gap-4 items-start">{pic && <img src={pic} alt="Your leaf" className="w-28 h-28 object-cover rounded-lg shrink-0" />}<div>
              {res.status === 'notLeaf' && <><p className="font-black text-xl">This does not look like a clear {crop} leaf</p><p className="text-sm mt-1">Move closer, use daylight and keep only one leaf in the frame.</p></>}
              {res.status === 'wrongCrop' && <><p className="font-black text-xl">This looks like a {res.other} leaf</p><Btn className="mt-2" onClick={() => { setCrop(res.other); run(last, res.other); }}>Check it as {res.other}</Btn></>}
              {res.status === 'unsure' && <><p className="font-black text-xl">Not sure enough to say</p><p className="text-sm mt-1">Closest matches: {res.top.slice(0, 2).map((t) => `${t.name} (${pct(t.p)})`).join(', ')}. Take another photo, or show the plant to your KVK.</p></>}
              {res.status === 'ok' && <><p className="font-black text-xl">{top.ok ? top.name : `Probably ${top.name.toLowerCase()}`}</p><p className="text-sm text-[#dfe6d8]">{pct(top.p)} sure{res.top[1].p > 0.05 ? `. Next closest: ${res.top[1].name}, ${pct(res.top[1].p)}` : ''}</p>{top.urgent && <p className="font-bold text-[#ffb4a2] mt-1">Act on this today.</p>}</>}
            </div></div>}
            {res?.status === 'ok' && <ol className="list-decimal pl-5 mt-3 space-y-1.5 text-[15px]">{DISEASES[top.id].do.map((d) => <li key={d}>{d}</li>)}</ol>}
          </div>
        </Panel>
        <Panel title="2. Check field cover">
          <label className="block text-sm font-bold mb-2" htmlFor="cover-field">Which field?</label>
          <select id="cover-field" className="w-full min-h-11 rounded-lg border-2 border-[#3b6b4b] bg-[#08120b] px-3 text-base" value={field.id} onChange={(e) => { setFid(e.target.value); setCover(null); }}>{farm.fields.map((f) => <option key={f.id} value={f.id}>{f.name} ({CROPS[f.crop].name})</option>)}</select>
          <p className="text-sm text-[#dfe6d8] my-3">Hold the phone above your head, point it down at the crop, and take one photo. We measure how much of the ground is green.</p>
          <div className="flex flex-wrap gap-2"><Pick camera onFile={field2}><Camera className="inline w-4 h-4 mr-1.5 -mt-0.5" />Take photo</Pick><Pick onFile={field2}><ImageIcon className="inline w-4 h-4 mr-1.5 -mt-0.5" />Choose photo</Pick></div>
          {cover && <div className="flex gap-4 mt-4"><img src={cover.url} alt="Your field" className="w-28 h-28 object-cover rounded-lg" /><div><p className="font-black text-xl">{pct(cover.v)} of the ground is green</p><p className="text-sm mt-1">About {pct(exp)} is normal for {CROPS[field.crop].name.toLowerCase()} on day {daysBetween(field.sown, today)}. {cover.v < exp - 0.2 ? 'Your crop is behind. Look for gaps, dry patches or yellow leaves.' : 'Your crop is on track.'}</p></div></div>}
        </Panel>
      </div>
      <p className="text-[13px] text-[#b9c7b6] max-w-3xl">The leaf checker knows 3 maize and 9 tomato problems. In our tests it was right on 95 of 100 clean photos but only 62 of 100 real field photos, so treat it as a first opinion and confirm with a KVK before buying a chemical. Sample leaves: PlantVillage dataset, CC BY-SA 3.0.</p>
    </div>
  );
}
