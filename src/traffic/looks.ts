// Colours of vehicles and of the people on them. Palette bytes hold the square root of linear light, as the vertex colours do. Pure.
// Shares: docs/research/street/traffic.md (paint, liveries, helmets) and people.md. Lines marked guess have no source.
import { TAG } from './sim.ts'
import type { VType } from './types.ts'
import { PAL } from './pal.ts'

const lin = (v: number) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
/** #rrggbb to three palette bytes */
export const ink = (h: string): [number, number, number] => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(Math.sqrt(lin(v / 255)) * 255)) as [number, number, number] }
type Pick = readonly (readonly [number, string])[]; type Pick2 = readonly (readonly [number, number])[]
const table = (p: Pick) => { const sum = p.reduce((s, q) => s + q[0], 0), c = p.map(q => ink(q[1])); return (u: number) => { let r = u * sum; for (let i = 0; i < p.length; i++) { r -= p[i][0]; if (r <= 0) return c[i] } return c[c.length - 1] } }
const CAR = table([[42, '#e9e9e6'], [13, '#b9bcbe'], [12, '#7d8285'], [5, '#1b3a6b'], [4, '#2f5f93'], [9, '#8a1518'], [7, '#101113'], [3, '#5b2a22'], [2, '#a8481c'], [2, '#c8b99a'], [1, '#2c4a34']])
const CABS = table([[80, '#ecece9'], [14, '#b9bcbe'], [6, '#7d8285']]) // guess: cabs are nearly all white or silver
const TWO = table([[45, '#0f1012'], [15, '#6f7377'], [13, '#7d0f12'], [12, '#16407c'], [10, '#e4e4e0'], [2, '#c04a10'], [2, '#c9b48e'], [1, '#2a4a34']])
const AUTO = table([[70, '#f4ad09'], [20, '#e9a80f'], [10, '#edb21c']]), AUTO_E = ink('#1daa6f')
const LCV = table([[55, '#e9e7e0'], [15, '#8f9396'], [15, '#1d5ea8'], [15, '#d9a21b']]), LORRY = table([[40, '#c8641b'], [25, '#d9a21b'], [20, '#1d5ea8'], [15, '#8a1f1a']])
const SHIRT = table([[16, '#e8e8e4'], [13, '#8fb0d4'], [12, '#23324d'], [9, '#1b1c1f'], [8, '#7c868c'], [7, '#6b2430'], [6, '#c9bfa4'], [6, '#3f6b4c'], [5, '#b9473a'], [5, '#d9a83a'], [4, '#5a7fb0'], [4, '#d98f9f'], [3, '#e06a2b'], [2, '#6a4f8a']]), KURTA = table([[14, '#b23a5a'], [13, '#d9a83a'], [12, '#2f6f7a'], [11, '#7a2f6a'], [10, '#e8dcc8'], [10, '#c94f33'], [9, '#2f5a3a'], [8, '#3b4a8a'], [7, '#1f1f24'], [6, '#e59ab0']])
const LEGS = table([[30, '#23293a'], [22, '#1c1d20'], [16, '#4b5258'], [14, '#3b5377'], [10, '#8a7a5c'], [8, '#5a4a3c']]), SKIN = table([[22, '#8a5a3c'], [30, '#7a4c31'], [26, '#694028'], [14, '#583420'], [8, '#a06c4a']])
const HELMET = table([[52, '#121315'], [14, '#4a4e52'], [10, '#e6e6e2'], [9, '#8a1518'], [8, '#1b3a6b'], [4, '#c9a01c'], [3, '#c2501a']]), HAIR = table([[80, '#141010'], [12, '#241a15'], [8, '#77736e']]), SHOE = table([[50, '#1a1816'], [25, '#4a3424'], [15, '#8a8a88'], [10, '#2f3a4a']]), BAG = table([[50, '#17191c'], [20, '#2a3550'], [15, '#4a4e52'], [15, '#5a1f22']]), KHAKI = ink('#8a7347')
const h = (s: number, k: number) => { const v = Math.sin(s * 977.13 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
const put = (P: Uint8Array, o: number, c: readonly number[], w = 0) => { P[o] = c[0]; P[o + 1] = c[1]; P[o + 2] = c[2]; P[o + 3] = w }
/** Skirt colour up to a, band colour between b and c (metres above the road). */
const bands = (P: Uint8Array, o: number, skirt: string, a: number, band: string, b: number, c: number) => { put(P, o + 8, ink(skirt)); put(P, o + 12, ink(band)); P[o + 16] = Math.round(a * 64); P[o + 17] = Math.round(b * 64); P[o + 18] = Math.min(255, Math.round(c * 64)); P[o + 19] = 255 }
const lot = (u: number, k: number) => { const v = Math.sin(u * 613.7 + k * 41.17) * 24634.63; return v - Math.floor(v) }
/** Food riders in a hundred scooters and motorbikes, from this hour on. guess: the street dossiers have no share of the traffic. The course over the day and the numbers are those of people.md for delivery men among people on foot. */
const FOOD: Pick2 = [[5, 3], [7, 2], [8.5, 3], [11, 8], [13, 6], [17, 5], [20, 11], [23, 8]]
export function foodShare(hour: number) { let p = 8; for (const [h, n] of FOOD) if (hour >= h) p = n; return p / 100 }
/** Box and shirt of the two food companies, people.md. */ export const FOOD_PAINT = ['#d4232f', '#f2701d'] as const
export const foodPaint = (seed: number) => lot(seed, 14) < 0.5 ? 0 : 1
/** Who rides on a vehicle with a rider in the open. `two`: it has a second seat, `box`: a delivery box fits on it. pillion: 0 nobody, 1 man, 2 woman astride, 3 woman side-saddle. */
export function crewOf(t: VType, seed: number, hour: number, two: boolean, box: boolean) {
  const r = (k: number) => lot(seed, k), food = box && t.two && t.key !== 'cycle' && r(13) < foodShare(hour)
  // guess: about one scooter in six and one motorbike in fifty is ridden by a woman; no women among the food riders yet, and nobody behind them: the box is there.
  const woman = !food && r(2) < (t.key === 'scooter' ? 0.17 : t.key === 'bike' ? 0.02 : 0), pillion = food || !t.two || t.key === 'cycle' || !two || r(3) >= 0.3 ? 0 : r(4) >= 0.5 ? 1 : r(5) < 0.45 ? 3 : 2; return { food, woman, pillion }
}
/** The crowd's delivery man has several shirts and takes the one that bits 13 and up of his seed name (people/riders.ts). Gives him the one nearest to the boxes. */
export function foodSeed(seed: number, shirts: readonly number[]) {
  if (!shirts.length) return seed; const far = (c: number) => { let s = 0; for (const p of FOOD_PAINT) { const q = parseInt(p.slice(1), 16); for (const k of [16, 8, 0]) s += ((c >> k & 255) - (q >> k & 255)) ** 2 } return s }; let best = 0; for (let k = 1; k < shirts.length; k++) if (far(shirts[k]) < far(shirts[best])) best = k
  const q = seed >>> 13; return (q - q % shirts.length + best) * 8192 + (seed & 8191)
}
/** The two boxes, a row of the palette each. */
export function dressBox(P: Uint8Array, r: number, k: number) { const o = r * PAL * 4; P.fill(0, o, o + PAL * 4); put(P, o, ink(FOOD_PAINT[k]), 150); P[o + 7] = 40 }
/** How smooth the paint is, 0 mirror to 1 chalk. guess: lacquer of cars and two-wheelers, duller with the years; buses, lorries and rickshaws are painted plainly. */
const gloss = (t: VType, u: number) => t.car ? 0.09 + 0.13 * u * u : t.two ? 0.13 + 0.15 * u * u : t.key === 'bus' || t.key === 'van' ? 0.24 : 0.3
/** Paint, dust and livery of one vehicle into row `r` of the palette. */
export function dressVehicle(P: Uint8Array, r: number, t: VType, seed: number, tag: number) {
  const o = r * PAL * 4, u = h(seed, 1), e = !!(tag & TAG.ELECTRIC); P.fill(0, o, o + PAL * 4); let c = CAR(u)
  if (t.two) c = TWO(u); else if (tag & TAG.CAB) c = CABS(u); else if (t.key === 'auto') c = e ? AUTO_E : AUTO(u); else if (t.key === 'lcv') c = LCV(u); else if (t.key === 'truck') c = LORRY(u); else if (t.key === 'van') c = ink('#e9e7e0'); put(P, o, c)
  if (t.key === 'bus') {
    if (e) { if (u < 0.6) { put(P, o, ink('#2f8f4a')); bands(P, o, '#a8201d', 0.62, '#eeece4', 1.32, 3.9) } else { put(P, o, ink('#f0f0ec')); bands(P, o, '#35b04a', 1.05, '#35b04a', 2.62, 3.9) } } // City Ordinary electric; Green Metro
    else if (u < 0.65) { put(P, o, ink('#e8e2d0')); bands(P, o, '#1c2c55', 0.66, '#e8e2d0', 3.9, 3.95) /* photo wc_Hitec_City__Hyderabad__82499_: only the bumper is navy */ } else { put(P, o, ink('#e8e2d0')); bands(P, o, '#1f5fa8', 1.05, '#1f5fa8', 2.7, 3.9) }
  } else if (t.key === 'van' && u < 0.5) bands(P, o, u < 0.25 ? '#1f4f86' : '#7a1f24', 0.9, '#e9e7e0', 3.9, 3.95) // guess: company buses, invented colours
  // Eight in ten carry a film of dust.
  P[o + 7] = Math.round((h(seed, 2) < 0.8 ? 0.25 + 0.55 * h(seed, 3) : 0.06) * (t.key === 'truck' || t.key === 'lcv' ? 1.25 : 1) * 200); P[o + 3] = Math.round(gloss(t, h(seed, 4)) * 255)
}
/** The body colour of row `r`, linear light 0 to 1 (a bus: its main colour without the bands). */
export function paintAt(P: Uint8Array, r: number, out: number[]) { const o = r * PAL * 4; for (let k = 0; k < 3; k++) out[k] = (P[o + k] / 255) ** 2; return true }
/** What a person on a vehicle wears. `job`: 0 rider, 1 pillion, 2 auto driver, 3 auto passenger, 4 food rider. Returns bit flags: 1 helmet, 2 scarf, 4 backpack, 8 delivery. */
export function dressPerson(P: Uint8Array, r: number, seed: number, woman: boolean, job: number, sideRoad: boolean, hot: boolean) {
  const o = r * PAL * 4, u = (k: number) => h(seed, 10 + k); put(P, o, job === 2 && u(0) < 0.8 ? KHAKI : (woman ? KURTA : SHIRT)(u(1))); put(P, o + 4, LEGS(u(2))); put(P, o + 8, SKIN(u(3))); put(P, o + 12, HELMET(u(4))); put(P, o + 16, HAIR(woman ? u(5) * 0.9 : u(5))); put(P, o + 20, SHOE(u(6))); put(P, o + 24, BAG(u(7))); put(P, o + 28, KURTA(u(8))); if (job === 4) { put(P, o, ink(FOOD_PAINT[foodPaint(seed)])); return 1 | 8 }
  // Helmets: 85 to 92 % of riders on main roads, a quarter to a third of pillions, about half in side streets.
  const helmet = job === 0 ? u(9) < (sideRoad ? 0.5 : 0.88) : job === 1 ? u(9) < 0.3 : false, scarf = !helmet && woman && job < 2 && u(10) < (hot ? 0.45 : 0.15), bag = job < 2 && u(11) < (job ? 0.25 : 0.32); return (helmet ? 1 : 0) | (scarf ? 2 : 0) | (bag ? 4 : 0)
}
const CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', WHITE = ink('#e8e8e4'), YELLOW = ink('#efb41c'), GREEN = ink('#0f8a4a'), BLACK = ink('#101010')
/**
 * Where it is registered. Autos, city buses and two-wheelers live here: TG since March 2024, TS before, hardly ever AP. Only cars and goods
 * vehicles come from other states. guess: the shares, after what the lead and the photos say; no count was found.
 */
function homeState(t: VType, tag: number, q: number, w: number) {
  const goods = t.key === 'truck' || t.key === 'lcv' || t.key === 'van', own = t.car && !(tag & TAG.CAB), away = goods ? 0.08 : own ? 0.04 : 0, ap = goods ? 0.1 : own ? 0.08 : 0.03
  if (q < away) return w < 0.4 ? 'KA' : w < 0.75 ? 'MH' : w < 0.9 ? 'TN' : 'OD'; if (q < away + ap) return 'AP'
  return (q - away - ap) / (1 - away - ap) < (tag & TAG.ELECTRIC ? 0.75 : 0.42) ? 'TG' : 'TS'
}
/** Invented number: state, office, series, four figures. Two-wheelers and bus tails carry it in two lines (`two`). Colours by use and drive. */
export function dressPlate(P: Uint8Array, r: number, t: VType, seed: number, tag: number, two: boolean) {
  const o = r * PAL * 4, u = (k: number) => h(seed, 40 + k), hire = !t.two && !(t.car && !(tag & TAG.CAB)), e = !!(tag & TAG.ELECTRIC); P.fill(0, o, o + PAL * 4); put(P, o, e ? GREEN : hire ? YELLOW : WHITE, two ? 255 : 0); put(P, o + 4, e ? (hire ? YELLOW : WHITE) : BLACK)
  const q = u(0), state = homeState(t, tag, q, u(1)), home = state === 'TG' || state === 'TS', off = home ? ['07', '08', '09', '07', '15', '13', '10', '12'][Math.floor(u(2) ** 1.5 * 8)] : String(1 + Math.floor(u(2) * 38)).padStart(2, '0'), A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', a = hire ? 'TUVXZ'[Math.floor(u(3) * 5)] : A[Math.floor(u(3) * 17)], b = A[Math.floor(u(4) * 24)], n = String(1 + Math.floor(u(5) * 9998)).padStart(4, '0')
  const text = two ? `${state}${off}  ${a}${b}${n}` : `${state}${off} ${a}${b} ${n}`; for (let k = 0; k < 12; k++) { const c = CHARS.indexOf(text[k]); P[o + 8 + k] = c < 0 ? 63 : c }
}
