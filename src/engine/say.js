// All farmer-facing sentences in English, Hindi and Marathi.
import { CROPS, STAGE_NAMES } from './crops.js';
export const LANGS = { en: { label: 'English', voice: 'en-IN' }, hi: { label: 'हिंदी', voice: 'hi-IN' }, mr: { label: 'मराठी', voice: 'mr-IN' } };
export const cropName = (id, l) => (l === 'en' ? CROPS[id].name.toLowerCase() : CROPS[id][l]);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const stageName = (i, l) => STAGE_NAMES[l][i];
export const num = (n, d = 0) => Number(n).toLocaleString('en-IN', { maximumFractionDigits: d });
export function dur(min, l) {
  const all = Math.round(min), h = Math.floor(all / 60), m = all % 60;
  const u = { en: [' h', ' min'], hi: [' घंटे', ' मिनट'], mr: [' तास', ' मिनिटे'] }[l];
  return [h ? `${h}${u[0]}` : '', m ? `${m}${u[1]}` : ''].filter(Boolean).join(' ') || `0${u[1]}`;
}
const P = {
  run: {
    en: (o) => `${o.tomorrow ? 'Tomorrow, run' : 'Run'} the pump on your ${o.crop} for ${o.time}, from ${o.from} to ${o.to}.`,
    hi: (o) => `${o.tomorrow ? 'कल ' : ''}${o.crop} के खेत में ${o.from} से ${o.to} तक, ${o.time} पंप चलाएं।`,
    mr: (o) => `${o.tomorrow ? 'उद्या ' : ''}${o.crop} पिकाला ${o.from} ते ${o.to} पर्यंत, ${o.time} पंप चालवा.`,
  },
  section: {
    en: (o) => `This waters part ${o.a} of ${o.b} of the field. Do the next part ${o.next ? `on ${o.next}, your next turn` : o.tomorrow ? 'the day after' : 'tomorrow'}.`,
    hi: (o) => `इससे खेत के ${o.b} में से भाग ${o.a} को पानी मिलेगा। अगला भाग ${o.next ? `${o.next} को अपनी अगली बारी में` : o.tomorrow ? 'उसके अगले दिन' : 'कल'} करें।`,
    mr: (o) => `यामुळे शेताच्या ${o.b} पैकी भाग ${o.a} ला पाणी मिळेल. पुढचा भाग ${o.next ? `${o.next} रोजी पुढच्या पाळीत` : o.tomorrow ? 'त्यानंतरच्या दिवशी' : 'उद्या'} करा.`,
  },
  none: {
    en: (o) => (o.days == null ? 'Keep the pump off today. No field needs water this week.' : `Keep the pump off today. The next watering is due in about ${o.days} day${o.days === 1 ? '' : 's'}, for your ${o.crop}.`),
    hi: (o) => (o.days == null ? 'आज पंप बंद रखें। इस हफ्ते किसी खेत को पानी नहीं चाहिए।' : `आज पंप बंद रखें। अगली सिंचाई लगभग ${o.days} दिन बाद ${o.crop} के लिए है।`),
    mr: (o) => (o.days == null ? 'आज पंप बंद ठेवा. या आठवड्यात कोणत्याही शेताला पाणी नको.' : `आज पंप बंद ठेवा. पुढचे पाणी सुमारे ${o.days} दिवसांनी ${o.crop} पिकाला द्यायचे आहे.`),
  },
  offTurn: {
    en: (o) => `Your pump's next turn is on ${o.day} from ${o.from}. Water your ${o.crop} then.`,
    hi: (o) => `आपके पंप की अगली बारी ${o.day} को ${o.from} से है। तब ${o.crop} को पानी दें।`,
    mr: (o) => `तुमच्या पंपाची पुढची पाळी ${o.day} रोजी ${o.from} पासून आहे. तेव्हा ${o.crop} पिकाला पाणी द्या.`,
  },
  rainHold: {
    en: (o) => `Wait before watering your ${o.crop}. About ${o.mm} mm of rain is likely in the next 3 days.`,
    hi: (o) => `${o.crop} में अभी पानी न दें। अगले 3 दिनों में लगभग ${o.mm} मिमी बारिश की संभावना है।`,
    mr: (o) => `${o.crop} पिकाला सध्या पाणी देऊ नका. पुढील 3 दिवसांत सुमारे ${o.mm} मिमी पावसाची शक्यता आहे.`,
  },
  water: {
    en: (o) => `${cap(o.crop)}: the soil holds ${o.pct}% of the water it can store. ${o.due == null ? 'No watering is needed this week.' : o.due === 0 ? 'It needs water now.' : `Water is due in about ${o.due} days.`}`,
    hi: (o) => `${o.crop}: मिट्टी में ${o.pct}% पानी है। ${o.due == null ? 'इस हफ्ते सिंचाई की जरूरत नहीं।' : o.due === 0 ? 'अभी पानी चाहिए।' : `लगभग ${o.due} दिन में पानी देना होगा।`}`,
    mr: (o) => `${o.crop}: मातीत ${o.pct}% पाणी आहे. ${o.due == null ? 'या आठवड्यात पाण्याची गरज नाही.' : o.due === 0 ? 'आता पाणी हवे आहे.' : `सुमारे ${o.due} दिवसांत पाणी द्यावे लागेल.`}`,
  },
  rain: {
    en: (o) => (o.mm < 1 ? 'No useful rain is expected in the next 7 days.' : `About ${o.mm} mm of rain is forecast over the next 7 days, most of it on ${o.day}.`) + ` Days up to ${o.hi}°C, nights down to ${o.lo}°C.`,
    hi: (o) => (o.mm < 1 ? 'अगले 7 दिनों में काम की बारिश की उम्मीद नहीं है।' : `अगले 7 दिनों में लगभग ${o.mm} मिमी बारिश का अनुमान है, सबसे ज्यादा ${o.day} को।`) + ` दिन में ${o.hi}°C तक, रात में ${o.lo}°C तक।`,
    mr: (o) => (o.mm < 1 ? 'पुढील 7 दिवसांत उपयुक्त पावसाची शक्यता नाही.' : `पुढील 7 दिवसांत सुमारे ${o.mm} मिमी पावसाचा अंदाज आहे, सर्वाधिक ${o.day} रोजी.`) + ` दिवसा ${o.hi}°C पर्यंत, रात्री ${o.lo}°C पर्यंत.`,
  },
  sow: {
    en: (o) => (o.now ? `You can sow ${o.crop} now.` : `The usual time to sow ${o.crop} here is around ${o.date}.`) + ' The Fields tab shows how much pumping it will need.',
    hi: (o) => (o.now ? `${o.crop} की बुवाई अभी कर सकते हैं।` : `यहां ${o.crop} की बुवाई का सही समय ${o.date} के आसपास है।`) + ' खेत टैब में देखें कि कितना पानी लगेगा।',
    mr: (o) => (o.now ? `${o.crop} ची लागवड आता करू शकता.` : `इथे ${o.crop} पेरणीची योग्य वेळ ${o.date} च्या आसपास आहे.`) + ' किती पाणी लागेल ते शेत टॅबमध्ये पहा.',
  },
  yellow: {
    en: (o) => `Yellow leaves on ${o.crop} usually mean too much water, too little nitrogen, or disease. ${o.wet ? 'Your soil is already wet, so stop watering first and let it drain.' : 'Your soil is not over-wet, so check older leaves: if they yellow first, nitrogen is the likely cause.'} Take a close leaf photo in the Leaf tab, and show a plant to your KVK before buying anything.`,
    hi: (o) => `${o.crop} के पत्ते पीले होने के आम कारण हैं: ज्यादा पानी, नाइट्रोजन की कमी, या रोग। ${o.wet ? 'आपकी मिट्टी में पहले से काफी पानी है, इसलिए पहले सिंचाई रोकें।' : 'मिट्टी ज्यादा गीली नहीं है। अगर पुराने पत्ते पहले पीले हुए हैं तो नाइट्रोजन की कमी हो सकती है।'} पत्ती टैब में पास से फोटो लें, और कुछ खरीदने से पहले पौधा KVK को दिखाएं।`,
    mr: (o) => `${o.crop} ची पाने पिवळी पडण्याची नेहमीची कारणे: जास्त पाणी, नत्राची कमतरता किंवा रोग. ${o.wet ? 'तुमच्या मातीत आधीच भरपूर पाणी आहे, म्हणून आधी पाणी थांबवा.' : 'माती जास्त ओली नाही. जुनी पाने आधी पिवळी झाली असतील तर नत्र कमी असू शकते.'} पान टॅबमध्ये जवळून फोटो घ्या, आणि काही विकत घेण्यापूर्वी रोप KVK ला दाखवा.`,
  },
  spray: {
    en: (o) => (o.w ? `The best time to spray is ${o.w}: light wind and no rain close behind.` : 'There is no safe spraying time in the next day and a half. Wind, heat or rain would waste it.'),
    hi: (o) => (o.w ? `छिड़काव का सबसे अच्छा समय ${o.w} है: हवा कम है और बारिश पास नहीं है।` : 'अगले डेढ़ दिन में छिड़काव का सुरक्षित समय नहीं है। हवा, गर्मी या बारिश से दवा बेकार जाएगी।'),
    mr: (o) => (o.w ? `फवारणीसाठी सर्वात चांगली वेळ ${o.w} आहे: वारा कमी आणि लगेच पाऊस नाही.` : 'पुढील दीड दिवसात फवारणीसाठी सुरक्षित वेळ नाही. वारा, उष्णता किंवा पावसामुळे औषध वाया जाईल.'),
  },
  power: {
    en: (o) => `Today's run uses about ${o.kwh} units. Your pump gives about ${o.lpm} litres a minute.`,
    hi: (o) => `आज पंप में लगभग ${o.kwh} यूनिट बिजली लगेगी। आपका पंप लगभग ${o.lpm} लीटर प्रति मिनट देता है।`,
    mr: (o) => `आज पंपाला सुमारे ${o.kwh} युनिट वीज लागेल. तुमचा पंप मिनिटाला सुमारे ${o.lpm} लिटर पाणी देतो.`,
  },
  stage: {
    en: (o) => `${cap(o.crop)} is on day ${o.das}: ${o.stage.toLowerCase()}. Harvest is about ${o.left} days away.`,
    hi: (o) => `${o.crop} का ${o.das}वां दिन है: ${o.stage}। कटाई में लगभग ${o.left} दिन बाकी हैं।`,
    mr: (o) => `${o.crop} चा ${o.das} वा दिवस आहे: ${o.stage}. काढणीला सुमारे ${o.left} दिवस बाकी आहेत.`,
  },
  price: {
    en: () => 'I do not have live mandi prices. Check today\'s rate on eNAM or Agmarknet, then use the Store tab to see if holding your crop pays.',
    hi: () => 'मेरे पास मंडी के ताजा भाव नहीं हैं। eNAM या Agmarknet पर आज का भाव देखें, फिर भंडार टैब में देखें कि रोकने से फायदा है या नहीं।',
    mr: () => 'माझ्याकडे बाजारभाव थेट नाहीत. eNAM किंवा Agmarknet वर आजचा भाव पहा, मग साठवण टॅबमध्ये थांबणे फायद्याचे आहे का ते तपासा.',
  },
  disease: {
    en: () => 'Open the Leaf tab and take one close photo of the sick leaf in daylight. It checks maize and tomato leaves on your phone. For other crops, show the plant to your KVK.',
    hi: () => 'पत्ती टैब खोलें और दिन की रोशनी में बीमार पत्ती की पास से फोटो लें। यह मक्का और टमाटर की पत्तियां जांचता है। दूसरी फसल के लिए पौधा KVK को दिखाएं।',
    mr: () => 'पान टॅब उघडा आणि दिवसाच्या उजेडात आजारी पानाचा जवळून फोटो घ्या. हे मका आणि टोमॅटोची पाने तपासते. इतर पिकांसाठी रोप KVK ला दाखवा.',
  },
  fert: {
    en: () => 'I cannot give a dose without a soil test. Use the amounts on your Soil Health Card, and apply before a light watering, never just before heavy rain.',
    hi: () => 'मिट्टी की जांच के बिना मैं मात्रा नहीं बता सकता। अपने मृदा स्वास्थ्य कार्ड की मात्रा लें, और हल्की सिंचाई से पहले डालें, तेज बारिश से पहले कभी नहीं।',
    mr: () => 'माती परीक्षणाशिवाय मी मात्रा सांगू शकत नाही. तुमच्या मृदा आरोग्य पत्रिकेतील मात्रा वापरा, आणि हलक्या पाण्याआधी द्या, जोरदार पावसाआधी कधीही नको.',
  },
  unknown: {
    en: () => 'I can answer about watering, pump time, rain, spraying, crop stage, yellow leaves, power use and storage. For anything else call the Kisan Call Centre on 1800-180-1551.',
    hi: () => 'मैं सिंचाई, पंप का समय, बारिश, छिड़काव, फसल की अवस्था, पीले पत्ते, बिजली और भंडारण के बारे में बता सकता हूं। बाकी सवालों के लिए किसान कॉल सेंटर 1800-180-1551 पर फोन करें।',
    mr: () => 'मी पाणी, पंपाची वेळ, पाऊस, फवारणी, पिकाची अवस्था, पिवळी पाने, वीज आणि साठवण याबद्दल सांगू शकतो. इतर प्रश्नांसाठी किसान कॉल सेंटर 1800-180-1551 वर फोन करा.',
  },
};
export const say = (key, l, o = {}) => P[key][l](o);

// Short labels: [Hindi, Marathi]
const UI = {
  Today: ['आज', 'आज'], Fields: ['खेत', 'शेत'], Leaf: ['पत्ती', 'पान'], Ask: ['पूछें', 'विचारा'], 'Village power': ['गांव की बिजली', 'गावाची वीज'], Store: ['भंडार', 'साठवण'], Results: ['नतीजे', 'निकाल'], More: ['और', 'आणखी'],
  Undo: ['वापस लें', 'मागे घ्या'], Save: ['सहेजें', 'जतन करा'], Cancel: ['रद्द करें', 'रद्द करा'], 'How long did it run?': ['पंप कितनी देर चला?', 'पंप किती वेळ चालला?'],
  Listen: ['सुनें', 'ऐका'], 'I ran the pump': ['मैंने पंप चलाया', 'मी पंप चालवला'], 'I already ran it today': ['आज चला चुका हूं', 'आज चालवून झाला'], 'To do today': ['आज के काम', 'आजची कामे'], 'Your fields': ['आपके खेत', 'तुमची शेते'],
  'Watering today': ['आज सिंचाई', 'आज पाणी'], 'Next in the queue for the pump': ['पंप के लिए अगला नंबर', 'पंपासाठी पुढचा क्रमांक'], 'Waiting for its turn': ['बारी का इंतजार', 'पाळीची वाट'], 'No water needed this week': ['इस हफ्ते पानी नहीं चाहिए', 'या आठवड्यात पाणी नको'],
};
export const ui = (t, l) => (l === 'en' ? t : UI[t]?.[l === 'hi' ? 0 : 1] || t);
export const amount = (litres, units, l) => ({ en: `That is ${litres} litres and ${units} units of electricity.`, hi: `यानी ${litres} लीटर पानी और ${units} यूनिट बिजली।`, mr: `म्हणजे ${litres} लिटर पाणी आणि ${units} युनिट वीज.` })[l];
export const weekdayName = (date, l) => new Date(`${date}T00:00Z`).toLocaleDateString({ en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }[l], { weekday: 'long', timeZone: 'UTC' });
export const dayDone = (more, l, next) => ({ en: `Watering is done for today. ${more ? (next ? `Do the next part on ${next}, your next turn.` : 'Do the next part tomorrow.') : 'The field is covered.'}`, hi: `आज की सिंचाई पूरी हुई। ${more ? (next ? `अगला भाग ${next} को अपनी अगली बारी में करें।` : 'अगला भाग कल करें।') : 'पूरे खेत को पानी मिल गया।'}`, mr: `आजचे पाणी देऊन झाले. ${more ? (next ? `पुढचा भाग ${next} रोजी पुढच्या पाळीत करा.` : 'पुढचा भाग उद्या करा.') : 'पूर्ण शेताला पाणी मिळाले.'}` })[l];
export const dueIn = (d, l) => ({ en: `Water due in ${d} day${d === 1 ? '' : 's'}`, hi: `${d} दिन में पानी देना है`, mr: `${d} दिवसांत पाणी द्यायचे आहे` })[l];
