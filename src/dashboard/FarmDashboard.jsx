import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowLeft, CalendarCheck, Sprout, ScanLine, MessageCircle, Zap, Warehouse, FlaskConical, Menu, X } from 'lucide-react';
import { useFarm } from './store.js';
import { LANGS, ui } from '../engine/say.js';
import Today from './Today.jsx';
const Fields = lazy(() => import('./Fields.jsx')), Feeder = lazy(() => import('./Feeder.jsx')), Leaf = lazy(() => import('./Leaf.jsx')), Ask = lazy(() => import('./Ask.jsx')), Store = lazy(() => import('./Store.jsx')), Proof = lazy(() => import('./Proof.jsx'));
const TABS = [['today', 'Today', CalendarCheck, Today], ['fields', 'Fields', Sprout, Fields], ['leaf', 'Leaf', ScanLine, Leaf], ['ask', 'Ask', MessageCircle, Ask], ['feeder', 'Village power', Zap, Feeder], ['store', 'Store', Warehouse, Store], ['proof', 'Results', FlaskConical, Proof]];
export default function FarmDashboard({ onBackToHome }) {
  const s = useFarm(), [tab, setTab] = useState('today'), [more, setMore] = useState(false), Tab = TABS.find((t) => t[0] === tab)[3], now = s.weather.now;
  const go = (t) => { setTab(t); setMore(false); window.scrollTo(0, 0); };
  useEffect(() => { document.documentElement.lang = s.farm.lang; return () => { document.documentElement.lang = 'en'; }; }, [s.farm.lang]);
  const item = ([id, label, Icon], mob) => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)} className={mob ? `flex-1 min-h-14 grid place-items-center content-center gap-0.5 text-[13px] font-bold cursor-pointer ${tab === id ? 'text-[#fbc33c]' : 'text-[#dfe6d8]'}` : `min-h-11 px-3 rounded-lg font-bold text-sm cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${tab === id ? 'bg-[#fbc33c] text-stone-950' : 'text-[#FCF2DF] hover:bg-[#1a3422]'}`}><Icon className={mob ? 'w-5 h-5' : 'w-4 h-4'} aria-hidden="true" />{ui(label, s.farm.lang)}</button>;
  return (
    <div style={{ colorScheme: 'dark' }} className="min-h-screen bg-[#08120b] text-[#FCF2DF] font-neris pb-24 lg:pb-10">
      <header className="sticky top-0 z-30 bg-[#08120b] border-b-2 border-[#23472f]">
        <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-3">
          <button type="button" onClick={onBackToHome} aria-label="Back to the home page" className="w-11 h-11 grid place-items-center rounded-lg cursor-pointer hover:bg-[#1a3422]"><ArrowLeft className="w-5 h-5" /></button>
          <img src="logo.png" alt="AgriVue" className="h-9 w-auto bg-[#FCF2DF] rounded px-1.5" />
          <nav aria-label="Main" className="hidden lg:flex gap-1 mx-auto">{TABS.map((t) => item(t))}</nav>
          <div className="ml-auto lg:ml-0 flex items-center gap-3 text-sm"><span className="hidden sm:inline whitespace-nowrap">{now ? `${Math.round(now.temp)}°C now` : s.hhmm}</span>
            <select aria-label="Language" value={s.farm.lang} onChange={(e) => s.update({ lang: e.target.value })} className="min-h-11 rounded-lg border-2 border-[#3b6b4b] bg-[#08120b] px-2 text-base">{Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-4 sm:py-6"><Suspense fallback={<p>Loading</p>}><Tab s={s} go={go} /></Suspense></main>
      {more && <div className="lg:hidden fixed bottom-14 inset-x-0 z-40 bg-[#0d1c11] border-t-2 border-[#23472f] p-2 grid gap-1">{TABS.slice(4).map((t) => item(t))}</div>}
      <nav aria-label="Main" className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0d1c11] border-t-2 border-[#23472f] flex">{TABS.slice(0, 4).map((t) => item(t, true))}<button type="button" aria-expanded={more} onClick={() => setMore(!more)} className={`flex-1 min-h-14 grid place-items-center content-center gap-0.5 text-[13px] font-bold cursor-pointer ${more || TABS.slice(4).some((t) => t[0] === tab) ? 'text-[#fbc33c]' : 'text-[#dfe6d8]'}`}>{more ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}{ui('More', s.farm.lang)}</button></nav>
    </div>
  );
}
