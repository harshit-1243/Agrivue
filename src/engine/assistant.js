// Question answering grounded in the live farm plan. Works offline; understands English, Hindi, Marathi and Hinglish.
import { CROPS } from './crops.js';
import { say, cropName, stageName, dur, num, weekdayName } from './say.js';
import { fmt } from './pump.js';
import { cropLength } from './water.js';
import { sprayWindow } from './weather.js';
import { sowingOptions } from './suit.js';
const WORDS = {
  sow: ['sow', 'plant ', 'बुवाई', 'बोऊं', 'बोना', 'लगाएं', 'लगाऊं', 'पेरणी', 'पेरू', 'लागवड', 'लाव', 'पेरा', 'buwai', 'bona', 'lagau', 'perni', 'lagwad'],
  yellow: ['yellow', 'peel', 'pila', 'pile', 'pili', 'पील', 'पिवळ', 'pivl', 'pival'],
  spray: ['spray', 'छिड़क', 'छिडक', 'फवार', 'chhidk', 'chidk', 'favar', 'dawa', 'दवा', 'औषध', 'pesticide'],
  disease: ['disease', 'rust', 'blight', 'spot', 'fungus', 'pest', 'insect', 'रोग', 'कीड', 'कीट', 'बीमार', 'दाग', 'डाग', 'rog', 'bimar', 'keeda', 'kida'],
  price: ['price', 'mandi', 'rate', 'sell', 'market', 'भाव', 'मंडी', 'बेच', 'विक', 'बाजार', 'bhav', 'bech', 'daam', 'store', 'storage', 'भंडार', 'साठव'],
  fert: ['fertil', 'urea', 'dap', 'npk', 'nitrogen', 'खाद', 'यूरिया', 'खत', 'युरिया', 'khad', 'khaad'],
  power: ['electric', 'unit', 'power', 'bijli', 'बिजली', 'वीज', 'kwh', 'current', 'light bill'],
  rain: ['rain', 'weather', 'temperature', 'hot', 'cold', 'तापमान', 'ठंड', 'गर्मी', 'थंडी', 'forecast', 'बारिश', 'मौसम', 'पाऊस', 'पावस', 'हवामान', 'barish', 'baarish', 'mausam', 'paus'],
  stage: ['harvest', 'stage', 'ready', 'कटाई', 'काढणी', 'काढाय', 'काढू', 'अवस्था', 'katai', 'how old', 'kadhani'],
  water: ['water', 'irrigat', 'pump', 'motor', 'moisture', 'पानी', 'पाणी', 'सिंच', 'पंप', 'मोटर', 'pani', 'paani', 'sinch', 'wet', 'dry'],
};
const ALIAS = { wheat: ['wheat', 'gehu', 'gahu', 'गेह', 'गहू', 'गव्ह'], mustard: ['mustard', 'sarso', 'mohari', 'सरस', 'मोहर'], maize: ['maize', 'corn', 'makka', 'maka', 'मक्', 'मका'], onion: ['onion', 'pyaz', 'pyaaz', 'kanda', 'प्याज', 'कांद'], tomato: ['tomato', 'tamatar', 'टमाटर', 'टोमॅ'], cotton: ['cotton', 'kapas', 'कपास', 'कापूस', 'कापस'], soybean: ['soy', 'सोया'] };
// Latin keywords must start a word (so "nitrogen" does not match "rog"); Devanagari ones may sit inside one.
const has = (t, list) => list.some((w) => (/^[a-z]/.test(w) ? new RegExp(`(^|[^a-z])${w}`).test(t) : t.includes(w)));
export function detectLang(text, fallback) {
  if (/[\u0900-\u097F]/.test(text)) return /(आहे|पाणी|काय|कधी|माझ|पाऊस|गहू|कांद|नाही|पिवळ|फवार)/.test(text) ? 'mr' : fallback === 'mr' && !/(है|क्या|कब|मेर|पानी|में)/.test(text) ? 'mr' : 'hi';
  return /\b(kya|kab|kyun|kyu|hai|hain|mera|meri|mere|ko|ho|me|mein|gaye|gaya|hogi|hoga|laga|lagegi|kitna|kitni|chahiye|karu|karna|ke liye)\b/i.test(text) ? 'hi' : fallback;
}
export function answer(text, { plan, weather, today, nowT, lang }) {
  const t = text.toLowerCase(), l = detectLang(text, lang);
  const cropId = Object.keys(ALIAS).find((c) => has(t, ALIAS[c]));
  const f = plan.fields.find((x) => x.field.crop === cropId) || (cropId ? null : plan.run || (plan.offTurn && plan.queue[0]) || plan.fields[0]);
  const intent = Object.keys(WORDS).find((k) => has(t, WORDS[k])) || (cropId && f ? 'water' : 'unknown');
  const name = cropName(cropId || f?.field.crop || 'wheat', l);
  const waterLine = (x) => say('water', l, { crop: cropName(x.field.crop, l), pct: Math.round(x.wetness * 100), due: x.action === 'irrigate' ? 0 : x.dueIn });
  let out;
  const date = (d) => new Date(`${d}T00:00Z`).toLocaleDateString({ en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }[l], { day: 'numeric', month: 'long', timeZone: 'UTC' });
  if (intent === 'sow') {
    const all = sowingOptions(today, { litresPerDay: plan.perDay, areaHa: 0.4 }), o = cropId ? all.find((x) => x.id === cropId) : all[0];
    out = say('sow', l, { crop: cropName(o.id, l), now: o.verdict === 'now', date: date(o.start) });
  } else if (intent === 'water') {
    const r = plan.run;
    if (cropId && !f) out = { en: `You have no ${name} field in your farm yet. Add it in the Fields tab and I can plan its water.`, hi: `आपके खेत में अभी ${name} नहीं है। खेत टैब में जोड़ें, फिर मैं पानी की योजना बना सकता हूं।`, mr: `तुमच्या शेतात अजून ${name} नाही. शेत टॅबमध्ये जोडा, मग मी पाण्याचे नियोजन करू शकतो.` }[l];
    else if (r && (!cropId || r.field.id === f.field.id)) out = `${say('run', l, { crop: cropName(r.field.crop, l), time: dur(r.slot.minutes, l), from: r.slot.from, to: r.slot.to, tomorrow: r.tomorrow })} ${waterLine(r)}`;
    else if (plan.offTurn && f.action === 'irrigate') out = `${say('offTurn', l, { crop: cropName(f.field.crop, l), day: weekdayName(plan.offTurn.date, l), from: fmt(plan.offTurn.start) })}`;
    else out = waterLine(f);
  } else if (intent === 'yellow') out = say('yellow', l, { crop: name, wet: f?.wetness > 0.85 });
  else if (intent === 'rain') {
    const fc = weather.daily.filter((d) => d.date >= today).slice(0, 7), mm = fc.reduce((a, d) => a + d.rain, 0), top = fc.reduce((a, d) => (d.rain > a.rain ? d : a), fc[0]);
    out = say('rain', l, { mm: Math.round(mm), hi: Math.round(Math.max(...fc.map((d) => d.tmax))), lo: Math.round(Math.min(...fc.map((d) => d.tmin))), day: new Date(top.date).toLocaleDateString({ en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }[l], { weekday: 'long', timeZone: 'UTC' }) });
  } else if (intent === 'spray') { const w = sprayWindow(weather.hourly, nowT.slice(0, 13) + ':59'); out = say('spray', l, { w: w ? `${w.date.slice(8)}/${w.date.slice(5, 7)}, ${w.from}:00-${w.to}:00` : null }); }
  else if (intent === 'power') out = say('power', l, { kwh: num(plan.run?.kwh ?? 0, 1), lpm: num(plan.flow / 60) });
  else if (intent === 'stage' && f) out = say('stage', l, { crop: name, das: f.das, stage: stageName(f.stage, l), left: Math.max(0, cropLength(f.field.crop) - f.das) });
  else out = say(intent === 'stage' ? 'unknown' : intent, l);
  return { text: out, lang: l, intent, crop: cropId || null, known: !!CROPS[cropId] };
}
