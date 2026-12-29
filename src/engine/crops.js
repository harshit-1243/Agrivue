// Crop, soil and irrigation-method parameters used by the water-balance engine.
// Kc, rooting depth and depletion fraction p: FAO Irrigation & Drainage Paper 56, Tables 12 and 22.
// Stage lengths: FAO-56 Table 11 where an Indian/tropical row exists, otherwise shortened to
// match the duration of varieties grown in central India (marked `adapted`).
export const CROPS = {
  wheat:   { name: 'Wheat',   hi: 'गेहूं',   mr: 'गहू',     sprite: 'crops/wheat.png',   season: 'Rabi',   stages: [15, 25, 50, 30], kc: [0.3, 1.15, 0.3],  zr: [0.3, 1.0], p: 0.55, ky: 1.05, sow: '11-10' },
  mustard: { name: 'Mustard', hi: 'सरसों',  mr: 'मोहरी',   sprite: 'crops/mustard.png', season: 'Rabi',   stages: [20, 35, 40, 20], kc: [0.35, 1.15, 0.35], zr: [0.3, 1.0], p: 0.6, ky: 1.0, sow: '10-25', adapted: true },
  maize:   { name: 'Maize',   hi: 'मक्का',  mr: 'मका',     sprite: 'crops/maize.png',   season: 'Rabi',   stages: [20, 35, 40, 30], kc: [0.3, 1.2, 0.35], zr: [0.3, 1.0], p: 0.55, ky: 1.25, sow: '11-01' },
  onion:   { name: 'Onion',   hi: 'प्याज',  mr: 'कांदा',   sprite: null, emoji: '🧅',     season: 'Rabi',   stages: [20, 30, 45, 25], kc: [0.7, 1.05, 0.75], zr: [0.2, 0.4], p: 0.3, ky: 1.1, sow: '12-10', adapted: true },
  tomato:  { name: 'Tomato',  hi: 'टमाटर',  mr: 'टोमॅटो',  sprite: null, emoji: '🍅', season: 'Rabi',   stages: [30, 40, 45, 30], kc: [0.6, 1.15, 0.8], zr: [0.25, 0.7], p: 0.4, ky: 1.05, sow: '11-01' },
  cotton:  { name: 'Cotton',  hi: 'कपास',   mr: 'कापूस',   sprite: 'crops/cotton.png',  season: 'Kharif', stages: [25, 45, 55, 45], kc: [0.35, 1.15, 0.6], zr: [0.3, 1.0], p: 0.65, ky: 0.85, sow: '06-20', adapted: true },
  soybean: { name: 'Soybean', hi: 'सोयाबीन', mr: 'सोयाबीन', sprite: 'crops/soybean.png', season: 'Kharif', stages: [15, 20, 42, 18], kc: [0.4, 1.15, 0.5], zr: [0.2, 0.6], p: 0.5, ky: 0.85, sow: '06-25', adapted: true },
};
export const STAGE_NAMES = {
  en: ['Germination', 'Growing leaves', 'Flowering and filling', 'Ripening', 'Ready to harvest'],
  hi: ['अंकुरण', 'पत्ती बढ़वार', 'फूल और दाना भराव', 'पकाव', 'कटाई के लिए तैयार'],
  mr: ['उगवण', 'पानांची वाढ', 'फुलोरा व दाणे भरणे', 'पक्वता', 'काढणीस तयार'],
};
// Available water (field capacity minus wilting point), mm per metre: midpoints of FAO-56 Table 19 ranges.
export const SOILS = {
  clay:      { name: 'Black cotton soil (clay)', hi: 'काली मिट्टी', mr: 'काळी माती', taw: 160 },
  loam:      { name: 'Loam', hi: 'दोमट', mr: 'पोयटा', taw: 155 },
  sandyloam: { name: 'Sandy loam', hi: 'बलुई दोमट', mr: 'वालुकामय पोयटा', taw: 130 },
  sandy:     { name: 'Light sandy soil', hi: 'रेतीली मिट्टी', mr: 'हलकी वालुकामय माती', taw: 90 },
};
// Share of pumped water that ends up in the root zone (FAO Irrigation Water Management Training Manual 4, field application efficiency).
// pressureM: extra pumping head the sprinklers or drip lines need, in metres.
export const METHODS = {
  flood:     { name: 'Flood / furrow', hi: 'बाढ़ सिंचाई', mr: 'पाटपाणी', eff: 0.6, pressureM: 0 },
  sprinkler: { name: 'Sprinkler', hi: 'फव्वारा', mr: 'तुषार', eff: 0.75, pressureM: 25 },
  drip:      { name: 'Drip', hi: 'ड्रिप', mr: 'ठिबक', eff: 0.9, pressureM: 12 },
};
