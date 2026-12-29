// Live weather from Open-Meteo (free, no key, CC BY 4.0), with a saved copy and an offline climate fallback.
import { climateDays } from './climate.js';
import { addDays } from './water.js';
export const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const get = async (url) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await r.json(); } finally { clearTimeout(t); } };
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

export function parseForecast(j, fetchedAt = Date.now()) {
  const d = j.daily, h = j.hourly;
  return {
    source: 'live', fetchedAt,
    daily: d.time.map((date, i) => ({ date, et0: d.et0_fao_evapotranspiration[i] ?? 3.5, rain: d.precipitation_sum[i] ?? 0, prob: d.precipitation_probability_max?.[i] ?? null, tmax: d.temperature_2m_max[i], tmin: d.temperature_2m_min[i] })),
    hourly: h.time.map((t, i) => ({ t, date: t.slice(0, 10), h: +t.slice(11, 13), temp: h.temperature_2m[i], rh: h.relative_humidity_2m[i], wind: h.wind_speed_10m[i], et0: h.et0_fao_evapotranspiration[i] ?? 0, sun: h.shortwave_radiation[i] ?? 0, prob: h.precipitation_probability?.[i] ?? 0, rain: h.precipitation?.[i] ?? 0 })),
    now: j.current ? { temp: j.current.temperature_2m, rh: j.current.relative_humidity_2m, wind: j.current.wind_speed_10m, rain: j.current.precipitation } : null,
  };
}
export function offlineWeather(today) {
  const daily = climateDays(addDays(today, -120), 128), hourly = [];
  for (let k = -2; k < 7; k++) {
    const date = addDays(today, k), d = daily.find((x) => x.date === date);
    for (let h = 0; h < 24; h++) {
      const sun = Math.max(0, Math.sin((Math.PI * (h - 6.5)) / 11.5)), warm = Math.max(0, Math.sin((Math.PI * (h - 7)) / 15));
      hourly.push({ t: `${date}T${String(h).padStart(2, '0')}:00`, date, h, temp: d.tmin + (d.tmax - d.tmin) * warm, rh: 85 - 45 * warm, wind: 3 + 6 * warm, et0: (d.et0 * sun) / 7.3, sun: 780 * sun, prob: 0, rain: 0 });
    }
  }
  return { source: 'climate', fetchedAt: null, daily, hourly, now: null };
}
export async function loadWeather({ lat, lon }) {
  const key = `agrivue.wx.${(+lat).toFixed(2)},${(+lon).toFixed(2)}`;
  try {
    const j = await get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=Asia%2FKolkata&past_days=92&forecast_days=7`
      + '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation'
      + '&daily=et0_fao_evapotranspiration,precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min'
      + '&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,et0_fao_evapotranspiration,shortwave_radiation,precipitation_probability,precipitation');
    const w = parseForecast(j); const cut = addDays(todayIso(), -3);
    w.hourly = w.hourly.filter((x) => x.date >= cut); save(key, w); return w;
  } catch {
    const old = read(key);
    if (old && Date.now() - old.fetchedAt < 6 * 86400000) return { ...old, source: 'saved' };
    return offlineWeather(todayIso());
  }
}
// Five past winters of recorded weather (ERA5 through Open-Meteo) for the season replay.
export async function loadPastSeasons({ lat, lon }, sow, length, lastYear, n = 5) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const y = lastYear - k, start = `${y}-${sow}`;
    const j = await get(`https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${start}&end_date=${addDays(start, length + 3)}&daily=et0_fao_evapotranspiration,precipitation_sum&timezone=Asia%2FKolkata`);
    out.push({ year: y, days: j.daily.time.map((date, i) => ({ date, et0: j.daily.et0_fao_evapotranspiration[i] ?? 3.5, rain: j.daily.precipitation_sum[i] ?? 0 })) });
  }
  return out;
}
export async function findPlace(q) {
  const j = await get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&countryCode=IN`);
  return (j.results || []).map((r) => ({ name: [r.name, r.admin2 !== r.name ? r.admin2 : null, r.admin1].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }));
}
// Best two-hour spraying window in the next 36 h: light wind, no rain close behind, not hot.
export function sprayWindow(hourly, fromT) {
  const xs = hourly.filter((x) => x.t >= fromT).slice(0, 36);
  for (let i = 0; i + 1 < xs.length; i++) {
    const pair = xs.slice(i, i + 2), after = xs.slice(i, i + 6);
    if (pair.every((x) => x.wind <= 12 && x.temp <= 32 && x.h >= 6 && x.h < 18) && after.every((x) => x.prob < 40 && x.rain < 0.2)) return { date: xs[i].date, from: xs[i].h, to: xs[i].h + 2 };
  }
  return null;
}
// Leaf-wetness style warning: many humid, mild hours favour rusts and blights.
export function diseaseWeather(hourly) {
  const wet = hourly.filter((x) => x.rh >= 90 && x.temp >= 10 && x.temp <= 28).length, days = new Set(hourly.map((x) => x.date)).size || 1;
  const perDay = wet / days; return { hoursPerDay: perDay, level: perDay >= 10 ? 'high' : perDay >= 6 ? 'medium' : 'low' };
}
