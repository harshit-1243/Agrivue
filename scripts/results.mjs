import { monteCarlo, PRACTICE } from '../src/engine/season.js';
import { simulateFeeder } from '../src/engine/feeder.js';
import { ET0_NORMAL, NAGPUR } from '../src/engine/climate.js';
const f = (o) => `${o.median.toFixed(0)} (${o.low.toFixed(0)}..${o.high.toFixed(0)})`;
console.log('ET0', ET0_NORMAL.join(' ')); console.log('pan*0.75', NAGPUR.pan.map((x) => (x * 0.75).toFixed(2)).join(' '));
for (const [pn, usual] of Object.entries(PRACTICE)) for (const crop of ['wheat']) for (const soil of ['clay', 'loam', 'sandyloam']) for (const method of ['flood', 'sprinkler', 'drip']) {
  const m = monteCarlo({ crop, soil, method, usual }); process.stdout.write(pn + ' ');
  console.log(crop, soil, method, '| usual mm', f(m.usualMm), 'agri mm', f(m.agriMm), 'saved%', f(m.savedPct), 'yield', f(m.yieldUsual), f(m.yieldAgri), 'n', f(m.countUsual), f(m.countAgri), 'kWh/ha', f(m.kwhSaved));
}
for (const a of [0, 0.3, 0.6, 1]) { const s = simulateFeeder({ adoption: a }); console.log('adopt', a, 'peak', s.peakBefore.toFixed(0), s.peakAfter.toFixed(0), 'cut%', (100 * (1 - s.peakAfter / s.peakBefore)).toFixed(0), 'starts', s.startsBefore, s.startsAfter); }
for (const a of [0, 1]) for (const ws of [0, 0.3]) { const s = simulateFeeder({ adoption: a, waterSaving: ws, solarKw: 200 }); console.log('solar', a, ws, 'grid kWh', s.gridBefore.toFixed(0), s.gridAfter.toFixed(0), 'gridpeak', s.gridPeakBefore.toFixed(0), s.gridPeakAfter.toFixed(0)); }
