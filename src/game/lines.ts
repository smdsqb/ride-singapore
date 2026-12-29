// What people say. Every line has its script, how it sounds, and what it means. Checked word by word; keep them short and kind.
import type { Line } from './store.ts'
const te = (text: string, roman: string, mean: string): Line => ({ text, lang: 'te', roman, mean }), hi = (text: string, roman: string, mean: string): Line => ({ text, lang: 'hi', roman, mean })
export const LINES = {
  careful: te('జాగ్రత్తగా వెళ్ళండి', 'jāgrattagā veḷḷaṇḍi', 'Go carefully'),
  hotFood: te('భోజనం వేడిగా ఉంది', 'bhōjanaṁ vēḍigā undi', 'The food is hot'),
  hotKhana: hi('खाना गरम है', 'khānā garam hai', 'The food is hot'),
  hotChai: hi('चाय गरम है', 'chāy garam hai', 'The tea is hot'),
  coldChai: te('టీ చల్లారిపోతుంది', 'ṭī challāripōtundi', 'The tea will go cold'),
  slowly: te('నెమ్మదిగా, నెమ్మదిగా', 'nemmadigā, nemmadigā', 'Slowly, slowly'),
  easy: hi('आराम से जाइए', 'ārām se jāie', 'Take it easy on the way'),
  slower: hi('थोड़ा धीरे चलाइए', 'thoṛā dhīre chalāie', 'Please ride a little slower'),
  hurry: hi('जल्दी कीजिए', 'jaldī kījie', 'Please hurry'),
  comeFast: te('తొందరగా రండి', 'tondaragā raṇḍi', 'Come quickly'),
  lost: te('దారి తప్పిపోయాను', 'dāri tappipōyānu', 'I have lost my way'),
  flowers: te('పూలు తాజాగా ఉన్నాయి', 'pūlu tājāgā unnāyi', 'The flowers are fresh'),
  morning: te('శుభోదయం', 'shubhōdayaṁ', 'Good morning'),
  rain: te('వర్షం వస్తోంది', 'varṣaṁ vastōndi', 'The rain is coming'),
  lights: te('లైట్లు వెలిగాయి', 'laiṭlu veligāyi', 'The lights have come on'),
  train: te('రైలు వచ్చేస్తోంది', 'railu vachchēstōndi', 'The train is almost here'),
  wheels: te('సైకిళ్ళు కావాలి', 'saikiḷḷu kāvāli', 'We need cycles'),
  stories: hi('हर पत्थर की एक कहानी है', 'har patthar kī ek kahānī hai', 'Every stone has a story'),
  forgot: te('కార్డు మర్చిపోయాను', 'kārḍu marchipōyānu', 'I forgot my card'),
  thanksTe: te('చాలా థాంక్స్!', 'chālā thānks', 'Thanks a lot'),
  thanksHi: hi('बहुत शुक्रिया!', 'bahut shukriyā', 'Many thanks'),
  great: te('శభాష్!', 'shabhāsh', 'Well done'),
  nice: te('చాలా బాగుంది!', 'chālā bāgundi', 'Very nice'),
  wow: hi('क्या बात है!', 'kyā bāt hai', 'Superb'),
  okTe: te('పర్వాలేదు', 'parvālēdu', 'It is all right'),
  okHi: hi('कोई बात नहीं', 'koī bāt nahī̃', 'Never mind'),
  noTension: hi('टेंशन नक्को लो', 'ṭenshan nakko lo', 'Do not worry (Hyderabadi Dakhni)'),
  again: te('మళ్ళీ కలుద్దాం', 'maḷḷī kaluddāṁ', 'See you again'),
} satisfies Record<string, Line>
export type LineId = keyof typeof LINES
