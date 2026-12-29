// Sell now or hold: the arithmetic behind the storage decision.
export const SAFE_MOISTURE = { wheat: 12, maize: 13, soybean: 11, mustard: 8 }; // % at which grain is usually bagged for storage
export function holdOrSell({ quintals, priceNow, priceLater, months, lossPctPerMonth, costPerQtlMonth }) {
  const kept = quintals * (1 - lossPctPerMonth / 100) ** months, now = quintals * priceNow, later = kept * priceLater - quintals * costPerQtlMonth * months;
  return { now, later, gain: later - now, kept, breakEven: (now + quintals * costPerQtlMonth * months) / kept };
}
