// On-device leaf diagnosis (EfficientNet-Lite0, ONNX Runtime Web) and canopy cover from a field photo.
export const DISEASES = {
  'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot': { crop: 'maize', name: 'Grey leaf spot', do: ['Look for long, narrow grey-brown patches between the leaf veins.', 'Avoid wetting leaves; water in the morning.', 'After harvest, bury or remove infected stalks and change the crop next season.'] },
  'Corn_(maize)___Common_rust_': { crop: 'maize', name: 'Common rust', do: ['Rub a spot: rust leaves a brown powder on your finger.', 'Check 20 plants across the field. If most have rust before flowering, ask your KVK about spraying.', 'Next season choose a rust-tolerant hybrid.'] },
  'Corn_(maize)___Northern_Leaf_Blight': { crop: 'maize', name: 'Northern leaf blight', do: ['Look for long, cigar-shaped grey-green patches.', 'Remove badly infected lower leaves and keep them out of the field.', 'If it reaches the leaves near the cob, ask your KVK about spraying the same week.'] },
  'Corn_(maize)___healthy': { crop: 'maize', name: 'Healthy maize leaf', ok: true, do: ['Nothing to treat. Take another photo next week.'] },
  Tomato___Bacterial_spot: { crop: 'tomato', name: 'Bacterial spot', do: ['Do not work in the field while leaves are wet; it spreads by touch.', 'Remove and destroy badly spotted plants.', 'Fungicides alone will not cure it. Ask your KVK about copper sprays.'] },
  Tomato___Early_blight: { crop: 'tomato', name: 'Early blight', do: ['Look for brown rings, like a target, on older leaves.', 'Remove the lowest infected leaves and mulch the soil.', 'If new leaves are affected, ask your KVK about a protective spray.'] },
  Tomato___Late_blight: { crop: 'tomato', name: 'Late blight', urgent: true, do: ['Act today. This can destroy a field within days in cool, wet weather.', 'Pull out infected plants, bag them and take them away.', 'Call your KVK or the Kisan Call Centre (1800-180-1551) for a spray recommendation.'] },
  Tomato___Leaf_Mold: { crop: 'tomato', name: 'Leaf mould', do: ['Look for olive-brown fuzz under the leaf.', 'Improve air flow: stake plants and remove crowded lower leaves.', 'Water at the base, in the morning.'] },
  Tomato___Septoria_leaf_spot: { crop: 'tomato', name: 'Septoria leaf spot', do: ['Look for many small round spots with grey centres.', 'Remove infected lower leaves and avoid splashing soil onto plants.', 'If it climbs the plant, ask your KVK about a protective spray.'] },
  'Tomato___Spider_mites Two-spotted_spider_mite': { crop: 'tomato', name: 'Spider mites', do: ['Check under the leaf for tiny moving dots and fine webbing.', 'Spray plain water under the leaves; mites hate moisture.', 'Avoid broad insecticides, which kill the insects that eat mites.'] },
  Tomato___Target_Spot: { crop: 'tomato', name: 'Target spot', do: ['Look for brown spots with pale centres and rings.', 'Remove infected leaves and open up the canopy.', 'Ask your KVK before spraying; it is often confused with other spots.'] },
  Tomato___Tomato_Yellow_Leaf_Curl_Virus: { crop: 'tomato', name: 'Yellow leaf curl virus', urgent: true, do: ['There is no cure. Pull out curled, stunted plants early.', 'It is carried by whitefly: hang yellow sticky traps now.', 'Next season use tolerant varieties and net-covered nurseries.'] },
  Tomato___Tomato_mosaic_virus: { crop: 'tomato', name: 'Tomato mosaic virus', do: ['There is no cure. Remove infected plants.', 'Wash hands and tools with soap; it spreads by touch and tobacco.', 'Do not save seed from this field.'] },
  Tomato___healthy: { crop: 'tomato', name: 'Healthy tomato leaf', ok: true, do: ['Nothing to treat. Take another photo next week.'] },
};
let session, meta, ort;
export async function loadLeafModel() {
  if (session) return meta;
  ort = await import('onnxruntime-web/wasm');
  ort.env.wasm.numThreads = 1;
  meta = await (await fetch('model/leaf.json?v=2')).json();
  session = await ort.InferenceSession.create('model/leaf.onnx?v=2', { executionProviders: ['wasm'] });
  return meta;
}
function pixels(img, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; const s = Math.min(img.width, img.height); x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }
export async function diagnose(img, crop) {
  const m = await loadLeafModel(), d = pixels(img, 224, 224), n = 224 * 224, a = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) a[k * n + i] = (d[i * 4 + k] - 127) / 128;
  const t0 = performance.now(), r = await session.run({ image: new ort.Tensor('float32', a, [1, 3, 224, 224]) });
  const logits = [...r.logits.data], ms = performance.now() - t0;
  const soft = (idx) => { const mx = Math.max(...idx.map((i) => logits[i])), e = idx.map((i) => Math.exp((logits[i] - mx) / m.temperature)), t = e.reduce((x, y) => x + y, 0); return e.map((v) => v / t); };
  const all = soft(m.classes.map((_, i) => i)), of = (c) => m.classes.reduce((t, id, i) => t + (DISEASES[id]?.crop === c ? all[i] : 0), 0);
  const idx = m.classes.map((_, i) => i).filter((i) => DISEASES[m.classes[i]]?.crop === crop), p = soft(idx);
  const top = idx.map((i, k) => ({ id: m.classes[i], p: p[k], ...DISEASES[m.classes[i]] })).sort((x, y) => y.p - x.p);
  const best = Math.max(...all), other = crop === 'maize' ? 'tomato' : 'maize';
  const status = all[m.classes.indexOf('other')] === best || best < m.minAny ? 'notLeaf' : of(other) > 0.6 ? 'wrongCrop' : top[0].p < m.minConfidence ? 'unsure' : 'ok';
  return { status, other, top: top.slice(0, 3), ms };
}
// Share of the picture that is green crop: Excess Green index (Woebbecke et al., 1995) above 0.1.
export function canopyCover(img) {
  const d = pixels(img, 256, 256); let g = 0;
  for (let i = 0; i < d.length; i += 4) { const s = d[i] + d[i + 1] + d[i + 2] || 1; if ((2 * d[i + 1] - d[i] - d[i + 2]) / s > 0.1) g++; }
  return g / (256 * 256);
}
// Expected ground cover from the crop coefficient curve (FAO-56 eq. 97 style, linear between bare soil and full cover).
export const expectedCover = (kc, cmax) => Math.max(0.05, Math.min(0.95, (kc - 0.15) / (cmax - 0.15)));
