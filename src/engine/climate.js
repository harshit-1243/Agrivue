// Offline fallback and simulation climate for Vidarbha.
// Source: India Meteorological Department, "Climate of Nagpur", Tables 1(A) and 1(B), 1969-2010 normals.
// tmax/tmin degC, rain mm/month, rainy days/month, wind km/h, sun = bright sunshine hours/day.
export const NAGPUR = {
  tmax: [28.9, 31.8, 36.5, 40.7, 42.7, 37.8, 31.7, 30.6, 32.2, 33.0, 30.9, 28.8],
  tmin: [13.1, 15.6, 19.7, 24.2, 27.8, 26.4, 24.2, 23.7, 23.1, 20.0, 15.8, 12.6],
  rain: [15.3, 20.8, 18.1, 8.6, 18.2, 163.4, 304.0, 275.0, 170.1, 61.2, 16.8, 11.7],
  days: [1.1, 1.3, 1.5, 1.0, 1.9, 8.7, 13.7, 13.2, 8.3, 3.1, 1.0, 0.8],
  wind: [5.5, 6.6, 6.8, 7.5, 9.9, 10.0, 8.3, 7.8, 6.5, 5.6, 5.6, 5.0],
  sun: [8.45, 9.41, 9.24, 9.53, 9.53, 6.41, 3.84, 3.71, 6.1, 8.26, 8.64, 8.61],
  pan: [3.5, 4.4, 5.9, 7.4, 8.7, 6.3, 3.8, 3.4, 4.1, 4.3, 3.7, 3.3],
};
const ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
// FAO-56 Penman-Monteith from monthly normals. Humidity is not tabulated, so dew point is taken as Tmin - 2 (FAO-56 ch. 3, semi-arid).
export function penmanMonteith({ tmax, tmin, windKmh, sun, doy, lat = 20.75, alt = 250 }) {
  const e0 = (t) => 0.6108 * Math.exp((17.27 * t) / (t + 237.3));
  const t = (tmax + tmin) / 2, es = (e0(tmax) + e0(tmin)) / 2, ea = e0(tmin - 2);
  const delta = (4098 * e0(t)) / (t + 237.3) ** 2, P = 101.3 * ((293 - 0.0065 * alt) / 293) ** 5.26, g = 0.000665 * P;
  const phi = (lat * Math.PI) / 180, dr = 1 + 0.033 * Math.cos((2 * Math.PI * doy) / 365), dec = 0.409 * Math.sin((2 * Math.PI * doy) / 365 - 1.39);
  const ws = Math.acos(-Math.tan(phi) * Math.tan(dec)), N = (24 / Math.PI) * ws;
  const Ra = ((24 * 60) / Math.PI) * 0.082 * dr * (ws * Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.sin(ws));
  const Rs = (0.25 + 0.5 * Math.min(1, sun / N)) * Ra, Rso = (0.75 + 2e-5 * alt) * Ra, Rns = 0.77 * Rs;
  const Rnl = 4.903e-9 * (((tmax + 273.16) ** 4 + (tmin + 273.16) ** 4) / 2) * (0.34 - 0.14 * Math.sqrt(ea)) * (1.35 * Math.min(1, Rs / Rso) - 0.35);
  const u2 = (windKmh / 3.6) * 0.748; // 10 m to 2 m
  return (0.408 * delta * (Rns - Rnl) + g * (900 / (t + 273)) * u2 * (es - ea)) / (delta + g * (1 + 0.34 * u2));
}
export const ET0_NORMAL = NAGPUR.tmax.map((_, m) => +penmanMonteith({ tmax: NAGPUR.tmax[m], tmin: NAGPUR.tmin[m], windKmh: NAGPUR.wind[m], sun: NAGPUR.sun[m], doy: Math.round(30.4 * m + 15) }).toFixed(2));
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Daily weather for `n` days. seed = null gives the plain normal; otherwise a random season with the same averages.
export function climateDays(start, n, seed = null) {
  const r = seed == null ? null : rng(seed), out = []; let noise = 0;
  const g = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  for (let i = 0; i < n; i++) {
    const d = new Date(Date.parse(start) + i * 86400000), m = d.getUTCMonth();
    let et0 = ET0_NORMAL[m], rain = 0;
    if (r) {
      noise = 0.6 * noise + 0.8 * g() * 0.13; et0 *= Math.max(0.5, 1 + noise);
      if (r() < NAGPUR.days[m] / ML[m]) { rain = (-Math.log(1 - r()) * NAGPUR.rain[m]) / NAGPUR.days[m]; et0 *= 0.75; }
    }
    out.push({ date: d.toISOString().slice(0, 10), et0: +et0.toFixed(2), rain: +rain.toFixed(1), prob: r ? null : 0, tmax: NAGPUR.tmax[m], tmin: NAGPUR.tmin[m] });
  }
  return out;
}
