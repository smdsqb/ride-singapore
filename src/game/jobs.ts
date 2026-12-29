// The jobs: who asks, what for, where to. Data only. People and small businesses here are invented; places are real (places.ts).
import { MIYAPUR } from '../districts/active.ts'
import { MIYAPUR_JOBS } from '../districts/legacy.ts'
import type { LineId } from './lines.ts'

export type JobKind = 'tiffin' | 'chai' | 'medicine' | 'metro' | 'photo' | 'escort' | 'flowers' | 'cycles' | 'sunrise' | 'heritage' | 'rain' | 'card'
/** How a stop counts: `drop` = come to rest beside it, `pass` = ride through, `photo` = come to rest and look the right way. */
export interface Stop { at: string; how?: 'drop' | 'pass' | 'photo'; /** compass degrees to look, for photos */ look?: number; /** "Hand over the tiffin" */ task: string }
export interface Job {
  /** Optional special cargo with its own handling and label. */ rules?: Rules
  id: string; kind: JobKind; who: string; from: string; to: Stop[]
  title: string; /** what they ask, one or two short sentences */ ask: string; done: string; fail: string
  say: LineId; thanks: LineId; sorry: LineId
  /** share of the expected riding time that is allowed; 0 = no clock */ slack: number; /** seconds on top */ extra?: number
  /** hour of the day this belongs to: [from, to]; the clock moves there when it is accepted at another time */ hours?: [number, number]; /** hour at the end; the sky moves along with the ride */ until?: number
  /** rain while it lasts, 0..1 */ rain?: number
  /** rupees: fixed part, per kilometre, and the most the tip can be */ pay: [number, number, number]
}
/** Rules by kind: what can go wrong with the load. */
export interface Rules { icon: string; name: string; /** cools or wilts to the limit exactly as time runs out */ heat?: { label: string; from: number; to: number; room: number; unit: string }; /** 0..1, how easily it slops over; the job fails when less than `keep` is left */ spill?: { label: string; ease: number; keep: number }; /** loses petals above this speed, m/s */ wind?: number; /** somebody follows */ follow?: boolean }
export const RULES: Record<JobKind, Rules> = {
  tiffin: { icon: 'tiffin', name: 'Tiffin run', heat: { label: 'Hot', from: 72, to: 50, room: 30, unit: '°C' }, spill: { label: 'Sambar', ease: 0.8, keep: 0.4 } },
  chai: { icon: 'chai', name: 'Chai run', spill: { label: 'Chai', ease: 1.25, keep: 0.4 } },
  medicine: { icon: 'cross', name: 'Medicine run', spill: { label: 'Vials', ease: 0.55, keep: 0.35 } },
  metro: { icon: 'metro', name: 'Last metro' },
  photo: { icon: 'camera', name: 'Photo walk' },
  escort: { icon: 'auto', name: 'Lost auto', follow: true },
  flowers: { icon: 'flower', name: 'Wedding flowers', spill: { label: 'Petals', ease: 0.7, keep: 0.4 }, wind: 13.3 },
  cycles: { icon: 'cycle', name: 'Cycle shuffle' },
  sunrise: { icon: 'sun', name: 'Sunrise ride' },
  heritage: { icon: 'book', name: 'Story trail' },
  rain: { icon: 'rain', name: 'Rain ride', heat: { label: 'Crisp', from: 100, to: 40, room: 0, unit: '%' }, spill: { label: 'Bajjis', ease: 0.6, keep: 0.35 } },
  card: { icon: 'card', name: 'Forgotten card' },
}
const drop = (at: string, task: string): Stop => ({ at, how: 'drop', task }), pass = (at: string, task: string): Stop => ({ at, how: 'pass', task })
const SALMA = 'Salma Aunty', YADI = 'Yadagiri', MARY = 'Sister Mary', PRIYA = 'Priya', FARHAN = 'Farhan', SHANKAR = 'Shankar', LAKSHMI = 'Lakshmi', KIRAN = 'Kiran', NARSI = 'Narsimha Uncle', REHANA = 'Professor Rehana', MALLESH = 'Mallesh', NIKHIL = 'Nikhil'
const ids = new Map(JOBS.map(x => [x.id, x]))
export const job = (id: string) => ids.get(id)
export const payFor = (j: Job, metres: number, quality: number, streak: number) => Math.round((j.pay[0] + j.pay[1] * metres / 1000 + j.pay[2] * quality) * (1 + Math.min(10, streak) * 0.05) / 5) * 5
export const within = (h: number, w: readonly number[]) => { const t = (h % 24 - w[0] % 24 + 24) % 24; return t <= w[1] - w[0] }
export const JOBS: readonly Job[] = [
  { id: 'kaya-merlion', kind: 'tiffin', who: SALMA, from: 'chinatown', to: [drop('merlion-park', 'Take the kaya toast to the Merlion photographers')], title: 'Breakfast at the Merlion', ask: 'The tour groups photograph the Merlion hungry. Kaya toast, soft boiled eggs, and kopi in a carrier. Cross the river before the foam dies.', done: 'They ate facing the lion. Perfect light, perfect toast.', fail: 'The kopi went cold. The lion kept smiling anyway.', say: 'hotFood', thanks: 'thanksHi', sorry: 'okHi', slack: 1.35, hours: [7.5, 10.5], pay: [45, 15, 40] },
  { id: 'laksa-esplanade', kind: 'tiffin', who: YADI, from: 'clarke-quay', to: [drop('esplanade', 'Laksa for the stage crew at the Esplanade')], title: 'Laksa across the bay', ask: 'Two crates of laksa for the evening show crew. Gravy is lava. Take the long way if you must, but never the bumpy way.', done: 'Not a drop spilled. The crew bowed.', fail: 'Half the gravy is on your wheel guards. The crew made do.', say: 'hotKhana', thanks: 'thanksTe', sorry: 'okTe', slack: 1.3, extra: 40, hours: [17, 19.5], pay: [55, 15, 50] },
  { id: 'medicine-gallery', kind: 'medicine', who: MARY, from: 'suntec', to: [drop('national-gallery', 'Pharmacy parcel to the Gallery conservators')], title: 'Parcel for a conservator', ask: 'Gloves, solvents and one very unhappy humidifier part. The conservators restore paintings slower than the rain falls, but their deadline is real.', done: 'The humidifier lives. The paintings breathe easier.', fail: 'The part survived. The conservator did not laugh.', say: 'careful', thanks: 'thanksTe', sorry: 'okTe', slack: 1.25, pay: [60, 15, 55] },
  { id: 'chai-flyer', kind: 'chai', who: FARHAN, from: 'suntec', to: [drop('singapore-flyer', 'Six kopis for the night shift at the Flyer')], title: 'Kopi for the night shift', ask: 'Six cups for the engineers who keep the wheel turning. No lids off, no shortcuts across the lawn, or the security uncle will lecture us both.', done: 'Six cups, zero lectures. A record.', fail: 'One cup spilled. One lecture received. Balanced.', say: 'hotChai', thanks: 'wow', sorry: 'okHi', slack: 1.5, hours: [22, 28.5], pay: [35, 15, 45] },
  { id: 'photo-mbs', kind: 'photo', who: SALMA, from: 'marina-bay-sands', to: [{ at: 'merlion-park', how: 'photo', look: 20, task: 'Stop by the Merlion and face the towers' }, { at: 'helix-bridge', how: 'photo', look: 90, task: 'Now the Helix, lit up' }], title: 'Old bay, new light', ask: 'Everybody photographs the towers at noon. I want them in evening light from across the water, and the Helix glowing after.', done: 'That is the postcard. Send me the RAW.', fail: 'Too dark. You photographed your own handlebars.', say: 'nice', thanks: 'wow', sorry: 'okHi', slack: 0, hours: [17.5, 19], pay: [90, 0, 30] },
  { id: 'flowers-glam', kind: 'flowers', who: MARY, from: 'little-india', to: [drop('masjid-sultan', 'Jasmine garlands to the shops at Kampong Glam')], title: 'Jasmine to Kampong Glam', ask: 'Garlands from the flower stall at Little India to the shophouses by Sultan Mosque. The flowers wilt above a walk, and the uncle prices them by freshness.', done: 'Every garland cool and fragrant.', fail: 'Wilting. The uncle bargained you down without mercy.', say: 'easy', thanks: 'thanksTe', sorry: 'okTe', slack: 1.2, hours: [8, 12], pay: [50, 15, 45] },
]

