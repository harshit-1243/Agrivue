import React, { useState } from 'react';
export const asset = (p) => p; // public files are served from the site root
export function Panel({ title, right, children, className = '', tone = 'dark' }) {
  const t = tone === 'cream' ? 'bg-[#FCF2DF] text-stone-900 border-[#121c15]' : 'bg-[#0d1c11] text-[#FCF2DF] border-[#23472f]';
  return (
    <section className={`rounded-xl border-2 ${t} p-4 sm:p-5 ${className}`}>
      {(title || right) && <div className="flex items-start justify-between gap-3 mb-3"><h3 className="font-black text-lg leading-tight">{title}</h3>{right}</div>}
      {children}
    </section>
  );
}
export function Btn({ children, kind = 'gold', className = '', ...p }) {
  const k = { gold: 'bg-[#fbc33c] text-stone-950 border-[#fbc33c] hover:bg-[#ffd368]', line: 'bg-transparent text-[#FCF2DF] border-[#3b6b4b] hover:border-[#fbc33c]', dark: 'bg-[#121c15] text-[#FCF2DF] border-[#121c15] hover:bg-[#1d3426]' }[kind];
  return <button type="button" {...p} className={`min-h-11 px-4 py-2 rounded-lg border-2 font-bold text-sm cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#fbc33c] ${k} ${className}`}>{children}</button>;
}
export function Field({ label, hint, children }) {
  return <label className="block text-sm"><span className="font-bold block mb-1">{label}</span>{children}{hint && <span className="block text-[13px] text-[#b9c7b6] mt-1">{hint}</span>}</label>;
}
export const inputCls = 'w-full min-h-11 rounded-lg border-2 border-[#3b6b4b] bg-[#08120b] text-[#FCF2DF] px-3 py-2 text-base focus-visible:outline-3 focus-visible:outline-[#fbc33c]';
export function Seg({ value, onChange, options, label }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">{options.map(([v, t]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`min-h-11 px-3.5 rounded-lg border-2 text-sm font-bold cursor-pointer ${value === v ? 'bg-[#fbc33c] border-[#fbc33c] text-stone-950' : 'border-[#3b6b4b] text-[#FCF2DF] hover:border-[#fbc33c]'}`}>{t}</button>)}</div>;
}
export function Sprite({ crop, size = 40 }) {
  if (!crop.sprite) return <span style={{ fontSize: size * 0.75, lineHeight: 1 }} aria-hidden="true">{crop.emoji}</span>;
  return <img src={asset(crop.sprite)} alt="" width={size} height={size} style={{ imageRendering: 'pixelated', width: size, height: size, objectFit: 'contain' }} />;
}
// Horizontal bars: categories on the left, value at the tip, details on hover or focus.
export function Bars({ rows, max, unit = '', fmt = (x) => Math.round(x).toLocaleString('en-IN') }) {
  const [tip, setTip] = useState(null), m = max || Math.max(...rows.map((r) => r.value)) * 1.0;
  return (
    <div className="space-y-2.5">
      {rows.map((r, i) => (
        <div key={r.label} tabIndex={0} onMouseEnter={() => setTip(i)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(i)} onBlur={() => setTip(null)} className="outline-none focus-visible:ring-2 ring-[#fbc33c] rounded">
          <div className="text-sm text-[#dfe6d8] mb-1">{r.label}</div>
          <div className="flex items-center gap-2"><div className="h-5 rounded-r" style={{ width: `${Math.max(1, (r.value / m) * 74)}%`, background: r.color }} /><span className="text-sm font-bold whitespace-nowrap">{fmt(r.value)}{unit}</span></div>
          {tip === i && r.note && <div className="text-[13px] text-[#b9c7b6] mt-1">{r.note}</div>}
        </div>
      ))}
    </div>
  );
}
export const USUAL_C = '#c98500', AGRI_C = '#3987e5';
export function Legend({ items }) { return <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">{items.map(([c, t]) => <span key={t} className="inline-flex items-center gap-2"><i className="inline-block w-3 h-3 rounded-sm" style={{ background: c }} />{t}</span>)}</div>; }
