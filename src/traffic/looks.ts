// Colours of vehicles and of the people on them, on Singapore's roads. Palette bytes hold the square root of linear light, as the vertex colours do. Pure.
// Shares follow the street's own mix: white and silver cars, the taxi fleet of several operators, buses in the public livery, and a crowd drawn from
// all of Singapore's communities. Lines marked guess are estimates, not counts.
import { TAG } from './sim.ts'
import type { VType } from './types.ts'
import { PAL } from './pal.ts'

const lin = (v: number) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
/** #rrggbb to three palette bytes */
export const ink = (h: string): [number, number, number] => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(Math.sqrt(lin(v / 255)) * 255)) as [number, number, number] }
type Pick = readonly (readonly [number, string])[]; type Pick2 = readonly (readonly [number, number])[]
const table = (p: Pick) => { const sum = p.reduce((s, q) => s + q[0], 0), c = p.map(q => ink(q[1])); return (u: number) => { let r = u * sum; for (let i = 0; i < p.length; i++) { r -= p[i][0]; if (r <= 0) return c[i] } return c[c.length - 1] } }
// guess: white and silver carry about three fifths of the cars here; the rest in the colours the HDB carparks show.
const CAR = table([[46, '#f2f1ec'], [15, '#c3c6c8'], [11, '#7f8487'], [8, '#101114'], [6, '#8a1518'], [5, '#1b3a6b'], [3, '#c8b99a'], [2, '#2f5f93'], [2, '#4a4e52'], [1, '#2c4a34'], [1, '#a8481c']])
// guess: the taxi fleet by operator — the blue of the biggest, the yellow of the city cab, the teal and red of the others, the rest silver.
const CABS = table([[30, '#1d5ea8'], [22, '#e8b71c'], [16, '#2a8a7a'], [12, '#a01d24'], [20, '#c9cbcc']])
const TWO = table([[38, '#0f1012'], [16, '#6f7377'], [12, '#16407c'], [10, '#e4e4e0'], [8, '#7d0f12'], [6, '#c04a10'], [4, '#2a8a7a'], [3, '#c9b48e'], [3, '#2a4a34']])
const LCV = table([[50, '#f2f0ea'], [16, '#8f9396'], [14, '#1d5ea8'], [12, '#2a8a7a'], [8, '#c8641b']]), LORRY = table([[38, '#c8641b'], [22, '#e9e7e0'], [18, '#1d5ea8'], [12, '#8a1f1a'], [10, '#4a4e52']])
const SHIRT = table([[16, '#e8e8e4'], [13, '#8fb0d4'], [12, '#23324d'], [9, '#1b1c1f'], [8, '#7c868c'], [7, '#6b2430'], [6, '#c9bfa4'], [6, '#3f6b4c'], [5, '#b9473a'], [5, '#d9a83a'], [4, '#5a7fb0'], [4, '#d98f9f'], [3, '#e06a2b'], [3, '#6a4f8a'], [2, '#2a8a7a']])
const DRESS = table([[14, '#d9a83a'], [12, '#b23a5a'], [11, '#e8dcc8'], [10, '#2f6f7a'], [9, '#c94f33'], [8, '#7a2f6a'], [7, '#2f5a3a'], [6, '#3b4a8a'], [6, '#1f1f24'], [5, '#e59ab0'], [4, '#8a7347'], [4, '#e0e0dc'], [4, '#5a5d60']])
// guess: a crowd of all of Singapore — Chinese, Malay, Indian, Eurasian and expatriate skin tones together.
const SKIN = table([[26, '#f0d2b4'], [22, '#e8bd93'], [18, '#c98d5f'], [16, '#a86a3f'], [10, '#8a5232'], [8, '#6e3f24']])
const LEGS = table([[30, '#23293a'], [22, '#1c1d20'], [16, '#4b5258'], [14, '#3b5377'], [10, '#8a7a5c'], [8, '#5a4a3c']])
// Helmets on every rider: the law here, and it shows. Colours: plain dark, then the designs of the delivery riders and enthusiasts.
const HELMET = table([[46, '#121315'], [12, '#4a4e52'], [10, '#e6e6e2'], [8, '#d4232f'], [8, '#00a84f'], [6, '#1b3a6b'], [5, '#f2701d'], [5, '#00ccbc']]), HAIR = table([[55, '#141010'], [16, '#241a15'], [12, '#0c0c0e'], [9, '#77736e'], [8, '#4a2c1a']]), SHOE = table([[50, '#1a1816'], [25, '#4a3424'], [15, '#8a8a88'], [10, '#2f3a4a']]), BAG = table([[48, '#17191c'], [20, '#2a3550'], [16, '#4a4e52'], [16, '#5a1f22']]), KHAKI = ink('#5a6a7a')
const h = (s: number, k: number) => { const v = Math.sin(s * 977.13 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
const put = (P: Uint8Array, o: number, c: readonly number[], w = 0) => { P[o] = c[0]; P[o + 1] = c[1]; P[o + 2] = c[2]; P[o + 3] = w }
/** Skirt colour up to a, band colour between b and c (metres above the road). */
const bands = (P: Uint8Array, o: number, skirt: string, a: number, band: string, b: number, c: number) => { put(P, o + 8, ink(skirt)); put(P, o + 12, ink(band)); P[o + 16] = Math.round(a * 64); P[o + 17] = Math.round(b * 64); P[o + 18] = Math.min(255, Math.round(c * 64)); P[o + 19] = 255 }
const lot = (u: number, k: number) => { const v = Math.sin(u * 613.7 + k * 41.17) * 24634.63; return v - Math.floor(v) }
/** Food riders among scooters and motorbikes, from this hour on. Delivery is everywhere here at the meal hours. guess: no count was found. */
const FOOD: Pick2 = [[5, 4], [7, 3], [8.5, 4], [11, 10], [13, 8], [17, 7], [20, 13], [23, 9]]
export function foodShare(hour: number) { let p = 9; for (const [h, n] of FOOD) if (hour >= h) p = n; return p / 100 }
/** The three delivery fleets on the road. */ export const FOOD_PAINT = ['#d6106e', '#00b14f', '#00ccbc'] as const
export const foodPaint = (seed: number) => Math.floor(lot(seed, 14) * 3) % 3
/** Who rides on a vehicle with a rider in the open. `two`: it has a second seat, `box`: a delivery box fits on it. pillion: 0 nobody, 1 man, 2 woman astride, 3 woman side-saddle. */
export function crewOf(t: VType, seed: number, hour: number, two: boolean, box: boolean) {
  const r = (k: number) => lot(seed, k), food = box && t.two && t.key !== 'cycle' && r(13) < foodShare(hour)
  // guess: a quarter of scooters and under a tenth of larger bikes are ridden by women; food riders ride alone, the box is behind them.
  const woman = !food && r(2) < (t.key === 'scooter' ? 0.25 : t.key === 'bike' ? 0.08 : 0), pillion = food || !t.two || t.key === 'cycle' || !two || r(3) >= 0.3 ? 0 : r(4) >= 0.5 ? 1 : r(5) < 0.45 ? 3 : 2; return { food, woman, pillion }
}
/** The crowd's delivery rider has several shirts and takes the one that bits 13 and up of his seed name (people/riders.ts). Gives him the one nearest to the boxes. */
export function foodSeed(seed: number, shirts: readonly number[]) {
  if (!shirts.length) return seed; const far = (c: number) => { let s = 0; for (const p of FOOD_PAINT) { const q = parseInt(p.slice(1), 16); for (const k of [16, 8, 0]) s += ((c >> k & 255) - (q >> k & 255)) ** 2 } return s }; let best = 0; for (let k = 1; k < shirts.length; k++) if (far(shirts[k]) < far(shirts[best])) best = k
  const q = seed >>> 13; return (q - q % shirts.length + best) * 8192 + (seed & 8191)
}
/** The delivery boxes, a row of the palette each. */
export function dressBox(P: Uint8Array, r: number, k: number) { const o = r * PAL * 4; P.fill(0, o, o + PAL * 4); put(P, o, ink(FOOD_PAINT[k]), 150); P[o + 7] = 40 }
/** How smooth the paint is, 0 mirror to 1 chalk. guess: lacquer of cars and two-wheelers, duller with the years; buses and lorries are painted plainly. */
const gloss = (t: VType, u: number) => t.car ? 0.09 + 0.13 * u * u : t.two ? 0.13 + 0.15 * u * u : t.key === 'bus' || t.key === 'van' ? 0.24 : 0.3
/** Paint, dust and livery of one vehicle into row `r` of the palette. */
export function dressVehicle(P: Uint8Array, r: number, t: VType, seed: number, tag: number) {
  const o = r * PAL * 4, u = h(seed, 1), e = !!(tag & TAG.ELECTRIC); P.fill(0, o, o + PAL * 4); let c = CAR(u)
  if (t.two) c = TWO(u); else if (tag & TAG.CAB) c = CABS(u); else if (t.key === 'lcv') c = LCV(u); else if (t.key === 'truck') c = LORRY(u); else if (t.key === 'van') c = ink('#f2f0ea'); put(P, o, c)
  if (t.key === 'bus') {
    // guess: the public fleet's pale grey with a green band, and the older operators' green and red.
    if (u < 0.6) { put(P, o, ink('#eef0ec')); bands(P, o, '#f4f4f0', 0.66, '#00854a', 1.55, 2.35) }
    else if (u < 0.8) { put(P, o, ink('#eef0ec')); bands(P, o, '#f4f4f0', 1.05, '#00854a', 1.05, 2.6) }
    else { put(P, o, ink('#f0f0ec')); bands(P, o, '#8a1518', 0.95, '#8a1518', 2.6, 3.2) }
  } else if (t.key === 'van' && u < 0.5) bands(P, o, u < 0.25 ? '#1d5ea8' : '#d6106e', 0.9, '#f2f0ea', 3.9, 3.95) // guess: company vans, invented colours
  else if (tag & TAG.POLICE) { put(P, o, ink('#f4f4f0')); bands(P, o, '#16357a', 0.52, '#16357a', 0.55, 0.8) }
  else if (tag & TAG.AMBULANCE) { put(P, o, ink('#f8f8f4')); bands(P, o, '#c2501a', 0.55, '#c2501a', 0.6, 0.85) }
  // A film of dust only on the goods vehicles and the older cars: the streets are washed nightly.
  P[o + 7] = Math.round((h(seed, 2) < 0.35 ? 0.18 + 0.4 * h(seed, 3) : 0.04) * (t.key === 'truck' || t.key === 'lcv' ? 1.4 : 1) * 200); P[o + 3] = Math.round(gloss(t, h(seed, 4)) * 255)
}
/** The body colour of row `r`, linear light 0 to 1 (a bus: its main colour without the bands). */
export function paintAt(P: Uint8Array, r: number, out: number[]) { const o = r * PAL * 4; for (let k = 0; k < 3; k++) out[k] = (P[o + k] / 255) ** 2; return true }
/** What a person on a vehicle wears. `job`: 0 rider, 1 pillion, 2 driver of a three-wheeler, 3 its passenger, 4 food rider. Returns bit flags: 1 helmet, 2 scarf, 4 backpack, 8 delivery. */
export function dressPerson(P: Uint8Array, r: number, seed: number, woman: boolean, job: number, sideRoad: boolean, hot: boolean) {
  const o = r * PAL * 4, u = (k: number) => h(seed, 10 + k); put(P, o, woman ? DRESS(u(1)) : SHIRT(u(1))); put(P, o + 4, LEGS(u(2))); put(P, o + 8, SKIN(u(3))); put(P, o + 12, HELMET(u(4))); put(P, o + 16, HAIR(woman ? u(5) * 0.9 : u(5))); put(P, o + 20, SHOE(u(6))); put(P, o + 24, BAG(u(7))); put(P, o + 28, DRESS(u(8))); if (job === 4) { put(P, o, ink(FOOD_PAINT[foodPaint(seed)])); return 1 | 8 }
  // Helmets: the law for every rider and every pillion. Scarves in the rain and the afternoon heat; bags on the pillions.
  const helmet = job <= 1 || job === 4 ? true : false, scarf = !helmet && woman && job < 2 && u(10) < (hot ? 0.35 : 0.12), bag = job < 2 && u(11) < (job ? 0.25 : 0.32); return (helmet ? 1 : 0) | (scarf ? 2 : 0) | (bag ? 4 : 0)
}
const CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', WHITE = ink('#e8e8e4'), YELLOW = ink('#efb41c'), BLACK = ink('#101010')
const A24 = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
/**
 * An invented registration in the island's format: S, two letters, up to four figures, one letter. Taxis keep the yellow plate at the back; goods
 * vehicles too. Two-wheelers carry it in two lines (their plates are small). guess: the series letters are not checked against real registrations.
 */
export function dressPlate(P: Uint8Array, r: number, t: VType, seed: number, tag: number, two: boolean) {
  const o = r * PAL * 4, u = (k: number) => h(seed, 40 + k), hire = !t.two && !(t.car && !(tag & TAG.CAB)), goods = t.key === 'truck' || t.key === 'lcv'; P.fill(0, o, o + PAL * 4)
  put(P, o, hire || goods ? YELLOW : WHITE, two ? 255 : 0); put(P, o + 4, BLACK)
  const a = A24[Math.floor(u(3) * 24)], b = A24[Math.floor(u(4) * 24)], n = String(1 + Math.floor(u(5) * 9998)).padStart(4, '0'), c = A24[Math.floor(u(6) * 24)]
  const text = `S${a}${b} ${n} ${c}`; for (let k = 0; k < 12; k++) { const ch = text[k]; P[o + 8 + k] = ch && CHARS.indexOf(ch) >= 0 ? CHARS.indexOf(ch) : 63 }
}
