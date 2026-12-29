# AgriVue

AgriVue tells a small farmer when to run the pump, for how long, and when to leave it off. It needs a phone and no sensors.

Team K18 (Lakshya Santani, Harshit Modi, Mohammed Zamee, Kritika Singh), Yuva Yodha Energy Tech Hackathon 2026, Challenge 01: Sustainable Agriculture.

## Run it

```bash
npm install       # Node 20.19 or newer
npm run dev       # http://localhost:5173, the app is at /#dashboard
npm test          # 18 tests of the calculations
npm run results   # prints the generated-weather comparison
npm run build     # static site in dist/, works on Vercel, Netlify or GitHub Pages
```

## What it does

| Screen | What happens | Code |
| --- | --- | --- |
| Today | One instruction: which field, how many hours, from when to when | `src/engine/water.js`, `pump.js`, `plan.js` |
| Fields | Fields, pump, supply hours, and what to sow next | `src/engine/suit.js` |
| Leaf | Names 12 maize and tomato problems from a photo, on the phone; measures green cover | `src/engine/leaf.js` |
| Ask | Answers from the farm's own plan in English, Hindi and Marathi, typed or spoken | `src/engine/assistant.js`, `say.js` |
| Village power | Simulates a feeder when every pump starts together, and when each pump has its own days and start times | `src/engine/feeder.js` |
| Store | Sell now or store, with spoilage and cost | `src/engine/store.js` |
| Results | The tests below, run live in the browser | `src/engine/season.js` |

## How the pump plan is worked out

1. Reference evapotranspiration and rain for the last 92 days and next 7 come from Open-Meteo.
2. A daily FAO-56 root-zone water balance runs from sowing to today, with the crop coefficient, root depth and soil of that field, and the waterings the farmer has logged.
3. Watering is due when the easily available water is used up. Mild drying is allowed before and after flowering. One watering never exceeds 60 mm in the root zone, and near harvest it gives only what keeps the expected yield loss under 2%. It waits if enough rain is likely within 3 days.
4. Pump flow comes from HP, water depth and 40% wire-to-water efficiency, or from the farmer's own bucket test. Sprinkler and drip add 25 m and 12 m of pumping head.
5. The run is fitted into the 3-phase supply hours, avoiding wind, heat, darkness and the evening peak. Large fields are split into daily parts.

## Results

| Test | Result | Kind |
| --- | --- | --- |
| Wheat, black soil, flood, against six 10 cm floodings | 21% less water (18% to 39%); expected yield 98% against 99% | Simulated on 5 recorded winters at Wardha, 2021-26 |
| Same, watering by drip | 47% less water, 89 units less power per hectare | Same |
| Same, by sprinkler | 37% less water, but 377 units **more** power per hectare (18 m well) | Same |
| Flood, against five 7.5 cm floodings | 27% more water; expected yield 98% against 83% | Same |
| Feeder of 60 pumps, all joining the rota, 20% shorter runs | Peak 228 to 167 kW (27% lower); 60 to 8 motors starting together | Simulated |
| Same, 60% / 30% of farmers joining | Peak 19% / 8% lower | Simulated |
| Leaf model on 326 unseen field photos | 62% right; right answer in the top three 90% | Tested |
| Same, when it is at least 60% sure (56% of photos) | 76% right | Tested |
| Leaf model on 1,110 unseen lab photos | 95% right | Tested |

**Not done yet:** a trial on a working farm. The first version of the leaf model was trained on lab photos only and scored about 25% on field photos, so we retrained it with PlantDoc field photos and an "other plant" class. Photos of the same leaf, and near-duplicate field photos, were kept on one side of the training/test split. The watering rule was tuned only on generated weather (IMD monthly averages for Nagpur) and then judged on the five recorded winters, which it had not seen. Those winters were drier than the generated ones, and savings were smaller.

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
