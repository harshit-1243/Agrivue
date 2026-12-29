import React, { useEffect, useRef, useState } from 'react';
import { Mic, Send, Volume2 } from 'lucide-react';
import { answer } from '../engine/assistant.js';
import { LANGS } from '../engine/say.js';
import { speak } from './Today.jsx';
import { Btn, inputCls } from './ui.jsx';
const CHIPS = { en: ['Should I run the pump today?', 'Will it rain this week?', 'When can I spray?', 'Why are my wheat leaves yellow?', 'How much electricity will I use?'], hi: ['आज पंप चलाऊं क्या?', 'इस हफ्ते बारिश होगी?', 'छिड़काव कब करूं?', 'गेहूं के पत्ते पीले क्यों हैं?'], mr: ['आज पंप चालवू का?', 'या आठवड्यात पाऊस येईल का?', 'फवारणी कधी करू?', 'गव्हाची पाने पिवळी का आहेत?'] };
const HELLO = { en: 'Ask me about watering, rain, spraying or your crop. I answer from your own farm plan.', hi: 'सिंचाई, बारिश, छिड़काव या फसल के बारे में पूछें। मैं आपके खेत की योजना देखकर जवाब देता हूं।', mr: 'पाणी, पाऊस, फवारणी किंवा पिकाबद्दल विचारा. मी तुमच्या शेताचे नियोजन पाहून उत्तर देतो.' };
export default function Ask({ s }) {
  const { farm, plan, weather, today, hhmm } = s, l = farm.lang, [msgs, setMsgs] = useState([]), [q, setQ] = useState(''), [hearing, setHearing] = useState(false), [note, setNote] = useState(''), end = useRef();
  useEffect(() => { if (msgs.length) end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [msgs]);
  const send = (text, voice) => { if (!text.trim()) return; const a = answer(text, { plan, weather, today, nowT: `${today}T${hhmm}`, lang: l }); setMsgs((m) => [...m, { me: true, text }, { text: a.text, lang: a.lang }]); setQ(''); if (voice) speak(a.text, a.lang); };
  const listen = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) { setNote('This browser cannot listen. Use Chrome on Android, or type your question.'); return; }
    const r = new R(); r.lang = LANGS[l].voice; r.interimResults = false; setNote(''); setHearing(true);
    r.onresult = (e) => send(e.results[0][0].transcript, true); r.onerror = (e) => setNote(e.error === 'not-allowed' ? 'Allow the microphone to ask by voice.' : 'I did not hear that. Try again.'); r.onend = () => setHearing(false); r.start();
  };
  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4">
      <h2 className="font-black text-2xl sm:text-3xl">Ask AgriVue</h2>
      <div className="rounded-xl border-2 border-[#23472f] bg-[#0d1c11] p-4 min-h-72 max-h-[52vh] overflow-y-auto space-y-3" aria-live="polite">
        <p lang={l} className="text-[#dfe6d8]">{HELLO[l]}</p>
        {msgs.map((m, i) => <div key={i} className={m.me ? 'flex justify-end' : ''}><div lang={m.lang || l} className={`max-w-[88%] rounded-lg px-4 py-3 text-base leading-relaxed ${m.me ? 'bg-[#fbc33c] text-stone-950' : 'bg-[#FCF2DF] text-stone-900'}`}>{m.text}{!m.me && <button type="button" aria-label="Listen to this answer" className="ml-2 align-middle cursor-pointer inline-grid place-items-center w-9 h-9 rounded border border-stone-400" onClick={() => speak(m.text, m.lang)}><Volume2 className="w-4 h-4" /></button>}</div></div>)}<div ref={end} />
      </div>
      <div className="flex flex-wrap gap-2">{CHIPS[l].map((c) => <button key={c} type="button" lang={l} onClick={() => send(c)} className="min-h-11 px-3.5 rounded-lg border-2 border-[#3b6b4b] hover:border-[#fbc33c] text-sm cursor-pointer text-left">{c}</button>)}</div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(q); }}>
        <input aria-label="Your question" className={inputCls} value={q} placeholder={{ en: 'Type your question', hi: 'अपना सवाल लिखें', mr: 'तुमचा प्रश्न लिहा' }[l]} onChange={(e) => setQ(e.target.value)} />
        <Btn type="submit" aria-label="Send"><Send className="w-5 h-5" /></Btn><Btn kind="line" aria-label="Ask by voice" onClick={listen}><Mic className={`w-5 h-5 ${hearing ? 'text-[#fbc33c]' : ''}`} /></Btn>
      </form>
      {(note || hearing) && <p className="text-sm">{hearing ? 'Listening. Speak now.' : note}</p>}
    </div>
  );
}
