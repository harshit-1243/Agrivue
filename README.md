# AgriVue

AgriVue tells a small farmer when to run the pump, for how long, and when to leave it off. It needs a phone and no sensors.

Team K18 (Lakshya Santani, Harshit Modi, Mohammed Zamee, Kritika Singh), Yuva Yodha Energy Tech Hackathon 2026, Challenge 01: Sustainable Agriculture.

## Run it

```bash
npm install       # Node 20.19 or newer
npm run dev       # http://localhost:5173, the app is at /#dashboard
npm test          # 17 tests of the calculations
npm run results   # prints the season and feeder simulation numbers
npm run build     # static site in dist/, works on Vercel, Netlify or GitHub Pages
```

## What it does

| Screen | What happens | Code |
| --- | --- | --- |
| Today | One instruction: which field, how many hours, from when to when | `src/engine/water.js`, `pump.js`, `plan.js` |
| Fields | Fields, pump, supply hours, and what to sow next | `src/engine/suit.js` |
| Leaf | Names 12 maize and tomato problems from a photo, on the phone; measures green cover | `src/engine/leaf.js` |
| Ask | Answers from the farm's own plan in English, Hindi and Marathi, typed or spoken | `src/engine/assistant.js`, `say.js` |
| Village power | Simulates a feeder when every pump starts together, and when starts are staggered | `src/engine/feeder.js` |
| Store | Sell now or store, with spoilage and cost | `src/engine/store.js` |
| Results | The tests below, run live in the browser | `src/engine/season.js` |

## How the pump plan is worked out

1. Reference evapotranspiration and rain for the last 92 days and next 7 come from Open-Meteo.
2. A daily FAO-56 root-zone water balance runs from sowing to today, with the crop coefficient, root depth and soil of that field, and the waterings the farmer has logged.
3. Watering is due when the easily available water is used up, unless enough rain is likely within 3 days.
4. Pump flow comes from HP, water depth and 40% wire-to-water efficiency, or from the farmer's own bucket test.
5. The run is fitted into the 3-phase supply hours, avoiding wind, heat, darkness and the evening peak. Large fields are split into daily parts.

## Results

| Test | Result | Kind |
| --- | --- | --- |
| Wheat, black soil, flood, against six 10 cm floodings | 36% less water (25% to 49% in 8 of 10 seasons), yield kept | Simulated, 300 seasons |
| Same, against five 7.5 cm floodings | About no saving; 32% with drip | Simulated |
| Feeder of 60 pumps, all joining, 30% shorter runs | Peak 228 to 174 kW (24% lower); 60 to 5 motors starting together | Simulated |
| Same, 30% of farmers joining | Peak about 12% lower | Simulated |
| Leaf model on 326 unseen field photos | 62% right; right answer in the top three 90% | Tested |
| Same, when it is at least 60% sure (56% of photos) | 76% right | Tested |
| Leaf model on 1,110 unseen lab photos | 95% right | Tested |

**Not done yet:** a trial on a working farm. The first version of the leaf model was trained on lab photos only and scored about 25% on field photos, so we retrained it with PlantDoc field photos and an "other plant" class. Photos of the same leaf, and near-duplicate field photos, were kept on one side of the training/test split. Season results use generated weather that matches IMD monthly averages for Nagpur; the Results screen can repeat the test on five recorded winters.

Farm power up to 7.5 HP is free in Maharashtra, so the electricity saved is a saving for the state and the grid, not for the farmer's bill.

## Real, simulated and sample data

- **Real:** weather and forecast (Open-Meteo), climate averages (IMD, *Climate of Nagpur*, 1969 to 2010), leaf photos (PlantVillage and PlantDoc)
- **Simulated:** neighbours on the feeder, season comparison
- **Sample:** Ramesh and his fields, storage prices

## Limits

- Paddy and sugarcane are not in the pump plan yet: standing water needs a different model.
- No server or accounts. Each farm is stored on its own phone.
- Hindi and Marathi text should be checked by native speakers before field use.
- Voice questions need a browser with speech recognition, such as Chrome on Android.
- The Watch Video button stays hidden until a link is set in `src/links.js`.

## Sources and licences

- Allen et al., *FAO Irrigation and Drainage Paper 56* (crop coefficients, water balance, Penman-Monteith)
- Open-Meteo weather, CC BY 4.0
- PlantVillage dataset, Mohanty et al. 2016, CC BY-SA 3.0; the six sample leaves in `public/samples` come from its held-out part
- PlantDoc dataset, Singh et al. 2020, CC BY 4.0 (field photos)
- EfficientNet-Lite0 pretrained on ImageNet; training code in `ml/`
- Usual wheat watering: Field Crops Research 2017 (4 to 5 irrigations of 7.5 cm); Int. J. Agriculture Sciences 2020 (up to 10 cm each, up to 8 times)
- Application efficiency of flood irrigation: 62.6% measured on Haryana farms (PeerJ 14815, 2023); we use 60%

AI coding assistance (Claude) was used to build this prototype.
