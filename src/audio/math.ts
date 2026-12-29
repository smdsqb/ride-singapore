// Pure sound logic: no Web Audio, no three.js, no allocation. Tested in tests/audio.test.ts.
export const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const dB = (d: number) => Math.pow(10, d / 20)
export const toDb = (g: number) => g > 1e-6 ? 20 * Math.log10(g) : -120
/** m/s at 30 C */ export const C_AIR = 349

/** Loudness against distance: full up to `ref`, then falling with 1/d, faded out completely at `max`. */
export function distGain(d: number, ref: number, max: number) {
  if (d >= max) return 0
  return (d <= ref ? 1 : ref / d) * (1 - smooth(max * 0.7, max, d))
}
/** Cut-off of the low-pass that stands for air absorption (ISO 9613 at 30 C and 60 %: about 0.1 dB/m at 8 kHz, rising with f^1.8). */
export const airCutoff = (d: number) => d < 5 ? 18000 : clamp(8000 * Math.pow(30 / d, 1 / 1.8), 700, 18000)

/** Pitch factor for a moving source and a moving listener. (nx, nz): unit vector listener -> source; velocities in m/s. */
export function doppler(nx: number, nz: number, svx: number, svz: number, lvx: number, lvz: number) {
  const vs = clamp(svx * nx + svz * nz, -60, 60), vl = clamp(lvx * nx + lvz * nz, -60, 60)   // + = source going away, + = listener closing in
  return (C_AIR + vl) / (C_AIR + vs)
}

/** Stereo position -1..1 and a little shadow for what is behind, from the direction in the listener's frame (right, forward). */
export const panOf = (right: number, fwd: number, d: number) => { const l = Math.hypot(right, fwd); return l < 1e-3 ? 0 : clamp(right / l, -1, 1) * 0.92 * smooth(0.3, 3, d) }
export const rearShade = (right: number, fwd: number) => { const l = Math.hypot(right, fwd); return l < 1e-3 ? 1 : 1 - 0.38 * clamp(-fwd / l, 0, 1) }

/** Equal-power crossfade weights for t 0..1. */
export const xfA = (t: number) => Math.cos(clamp(t, 0, 1) * Math.PI / 2)
export const xfB = (t: number) => Math.sin(clamp(t, 0, 1) * Math.PI / 2)

export interface RpmMix { a: number; b: number; ga: number; gb: number; ra: number; rb: number }
export const rpmMix = (): RpmMix => ({ a: 0, b: 0, ga: 1, gb: 0, ra: 1, rb: 1 })
/**
 * Which two steady loops to play for an engine speed, how loud each is, and how far each is bent. `base` is the rpm of each loop, rising.
 * The crossfade runs on log rpm and only over the middle of each gap, so most of the time one loop is heard alone.
 */
export function blendRpm(rpm: number, base: readonly number[], o: RpmMix) {
  const n = base.length; let i = 0; while (i < n - 2 && rpm > base[i + 1]) i++
  if (n === 1) { o.a = o.b = 0; o.ga = 1; o.gb = 0; o.ra = o.rb = clamp(rpm / base[0], 0.1, 2.4); return o } // one loop only (rail rumble): its pitch falls with the wheels until they stop
  const lo = base[i], hi = base[i + 1], t = clamp(Math.log(rpm / lo) / Math.log(hi / lo), 0, 1), f = smooth(0.22, 0.78, t)
  o.a = i; o.b = i + 1; o.ga = xfA(f); o.gb = xfB(f); o.ra = clamp(rpm / lo, 0.45, 2.4); o.rb = clamp(rpm / hi, 0.45, 2.4)
  return o
}

/** Gearbox of a vehicle that only reports its speed. `per` = engine rpm for 1 m/s in each gear. cvt: speeds held by a variator. */
export interface Box { idle: number; per: readonly number[]; up: number; down: number; max: number; cvt?: [number, number] }
export interface BoxState { gear: number; rpm: number; shift: number }
export function stepBox(b: Box, s: BoxState, v: number, load: number, dt: number) {
  v = Math.abs(v); let want: number
  if (b.cvt) want = v < 0.4 ? b.idle + Math.max(0, load) * 900 : Math.max(b.cvt[0] + (b.cvt[1] - b.cvt[0]) * clamp(load, 0, 1), v * b.per[0]) * smooth(0, 3, v) + b.idle * (1 - smooth(0, 3, v))
  else {
    const g = b.per[s.gear] * v
    if (s.shift <= 0) {
      const eager = 0.72 + 0.28 * clamp(load, 0, 1)
      if (g > b.up * eager && s.gear < b.per.length - 1) { s.gear++; s.shift = 0.28 } else if (g < b.down && s.gear > 0) { s.gear--; s.shift = 0.22 }
    } else s.shift -= dt
    want = Math.max(b.idle, b.per[s.gear] * v)
    if (v > 0.2 && v < 3 && load > 0.1 && s.gear === 0) want = Math.max(want, b.idle * 1.45)      // slipping clutch when pulling away
  }
  want = clamp(want, b.idle, b.max); s.rpm += (want - s.rpm) * (1 - Math.exp(-dt / (want > s.rpm ? 0.16 : 0.24)))
  return s.rpm
}

/** Wind in the ears: level goes with speed squared (sound pressure of turbulence), full at 25 m/s. Quiet under a flyover, louder without a helmet. */
export const windGain = (v: number) => { const t = clamp(v / 25, 0, 1.15); return t * t }
export const windCut = (v: number) => 260 + 2100 * clamp(v / 25, 0, 1.2)

/** Clicks per second of a freewheel: wheel turns times ratchet teeth. */
export const freewheelRate = (v: number, wheelR: number, teeth: number) => Math.abs(v) / (2 * Math.PI * wheelR) * teeth

/** How busy the city sounds, 0..1, by the hour: the rush at 9 and 19, quiet at 3. Shape: guess from Indian metro traffic counts. */
const FLOW = [0.22, 0.14, 0.09, 0.07, 0.09, 0.18, 0.36, 0.6, 0.86, 1, 0.93, 0.84, 0.8, 0.8, 0.78, 0.8, 0.85, 0.94, 1, 1, 0.9, 0.72, 0.5, 0.33]
export const cityFlow = (h: number) => { h = ((h % 24) + 24) % 24; const i = Math.floor(h), t = h - i; return FLOW[i] * (1 - t) + FLOW[(i + 1) % 24] * t }
/** A bump around an hour, wrapping at midnight. */
export const around = (h: number, centre: number, half: number) => { let d = Math.abs(((h - centre) % 24 + 24) % 24); if (d > 12) d = 24 - d; return 1 - smooth(half * 0.5, half, d) }
export const birdsong = (h: number) => Math.max(around(h, 6.3, 2.2), 0.75 * around(h, 17.3, 1.8), 0.38 * (h > 7 && h < 18 ? 1 : 0))
export const insects = (h: number) => Math.max(around(h, 21, 3.6), around(h, 1.5, 4.5), 0.6 * around(h, 4.5, 1.6))

/** People by the hour, 0..1. Shops: shutters up from 8, busiest 18-21. Meals at the stalls: tiffin, lunch, evening. Offices: in at 9-10, out at 18-20. */
export const bazaar = (h: number) => smooth(6.5, 10.5, h) * (0.62 + 0.38 * Math.max(around(h, 19.3, 3.4), 0.6 * around(h, 13, 1.6))) * (1 - smooth(21, 23.5, h))
export const meals = (h: number) => Math.max(0.6 * around(h, 8.6, 1.8), around(h, 13, 1.5), 0.9 * around(h, 20, 3), 0.28 * smooth(6.5, 8, h) * (1 - smooth(21.5, 23.5, h)))
export const rush = (h: number) => Math.max(around(h, 9.4, 1.8), 0.95 * around(h, 18.8, 2.4), 0.35 * smooth(6, 7.5, h) * (1 - smooth(21.5, 23, h)))
/** Horns a minute that belong to a place, all sources together (sound.md: junction 30-50, market road 25-40, mall 5-10, bridge deck 3-6, campus gate 5, side road 2-4, lake under 1). */
export function hornsWanted(p: Place, h: number) {
  const up = Math.max(p.deck, 0), still = 2.6 * (1 - 0.75 * p.lake), road = p.major * (13 + 16 * p.market) * (1 - 0.7 * Math.max(p.mall, 0.6 * p.campus))
  return (Math.max(40 * p.junction, road, 7 * p.mall, 5 * p.campus * (1 - p.lake), still) * (1 - up) + 4.5 * up) * cityFlow(h)
}

/** What the ear sits in. 0..1 each. */
export interface Place { /** riding or standing on a bridge deck */ deck: number; major: number; junction: number; lake: number; campus: number; market: number; mall: number; green: number; under: number; height: number }
export const BEDS = ['bed_far', 'bed_road', 'bed_junction', 'bed_campus', 'bed_lake', 'bed_insects', 'bed_market', 'bed_mall', 'bed_rain', 'bed_rain_heavy', 'bed_frogs'] as const
/** Level of the traffic by the hour against 9 h, dB. Main roads: the Gachibowli station measured only about 2 dB less at night than by day; lanes fall by 20 dB (docs/research/street/sound.md). */
const ROAD = [-4, -4, -5, -5, -5, -7, -5, -3, -0.5, 0, 0, -1, -2, -2, -3, -3, -1.5, 0, 0.5, 0.5, -1, -2, -2.5, -3.5], LANE = [-12, -16, -20, -20, -18, -12, -7, -4, -1, 0, 0, -1, -2, -2, -3, -3, -2, 0, 0.5, 0, -1.5, -3, -6, -9]
const byHour = (a: number[], h: number) => { h = ((h % 24) + 24) % 24; const i = Math.floor(h), t = h - i; return a[i] * (1 - t) + a[(i + 1) % 24] * t }
export const roadLevel = (h: number) => dB(byHour(ROAD, h)), laneLevel = (h: number) => dB(byHour(LANE, h))
/** Level (0..1, before each bed's own trim) of every ambience bed. Near beds push the far bed down so that places differ clearly. wet: water on the ground, for frogs. */
export function mixBeds(p: Place, hour: number, rain: number, o: Float32Array, wet = rain) {
  const road = roadLevel(hour), lane = laneLevel(hour), day = smooth(5, 7, hour) * (1 - smooth(20.5, 23, hour)), flow = cityFlow(hour)
  // Up on a flyover or bridge the ear is above the lake, the stalls and the junction; under one, the road above and beside is all around.
  const up = p.height, major = Math.max(p.major * p.major * (1 - up), 0.85 * p.deck * (1 - 0.4 * p.lake), 0.95 * p.under), junction = p.junction * (1 - 0.85 * p.deck), lake = p.lake * (1 - 0.85 * p.deck), calm = 1 - Math.max(major, junction)
  const near = Math.max(major * 0.8, junction, p.market * 0.7)
  o[0] = Math.sqrt(lane) * (1 - 0.6 * near) * (1 - 0.3 * p.campus) * (1 - 0.6 * lake) * (1 + 0.35 * up)
  o[1] = major * (1 - 0.75 * junction) * road
  // The junction recording is full of horns. At night the road bed takes over from it: fewer horns, nearly the same roar.
  const jam = smooth(0.12, 0.7, flow); o[2] = junction * road * jam; o[1] = Math.max(o[1], junction * road * (1 - jam))
  // Campus, park, and lanes between houses: a quiet Indian back lane, birds and far traffic.
  o[3] = Math.max(p.campus, 0.55 * p.green, 0.75 * (1 - p.market)) * calm * (1 - 0.8 * lake) * (1 - 0.85 * p.deck) * (0.2 + 0.8 * day) * (1 - 0.8 * rain)
  o[4] = lake * (1 - 0.45 * near)
  o[5] = insects(hour) * clamp(0.3 + 0.5 * p.green + 0.6 * lake + 0.25 * p.campus - 0.35 * near, 0.08, 1) * (1 - 0.6 * p.deck) * (1 - 0.9 * rain)
  o[6] = p.market * bazaar(hour) * (1 - 0.8 * p.deck)
  o[7] = p.mall * smooth(9.5, 11.5, hour) * (1 - smooth(21.5, 23, hour)) * (0.6 + 0.4 * around(hour, 19.3, 4))
  o[8] = smooth(0.02, 0.4, rain) * (1 - 0.65 * smooth(0.5, 0.95, rain)) * (1 - 0.6 * p.under)
  o[9] = smooth(0.45, 1, rain) * (1 - 0.55 * p.under)
  o[10] = smooth(0.35, 0.8, wet) * Math.max(lake, 0.4 * p.green) * Math.max(around(hour, 21, 4), around(hour, 2, 5)) * (1 - 0.7 * near) * (1 - 0.6 * rain)
  for (let i = 0; i < 11; i++) o[i] = clamp(o[i], 0, 1)
  return o
}

/** Which of the voices plays what. Scores are loudness in dB plus a bonus for importance, so a near horn beats a far engine. */
export class VoiceTable {
  readonly n: number; readonly used: Uint8Array; readonly score: Float32Array; readonly since: Float64Array; readonly locked: Uint8Array; steals = 0; refused = 0
  constructor(n: number) { this.n = n; this.used = new Uint8Array(n); this.score = new Float32Array(n); this.since = new Float64Array(n); this.locked = new Uint8Array(n) }
  /** A free voice, else the weakest one if the newcomer beats it by 3 dB, else -1. */
  take(score: number, now: number) {
    let worst = -1, low = Infinity
    for (let i = 0; i < this.n; i++) {
      if (!this.used[i]) { this.used[i] = 1; this.score[i] = score; this.since[i] = now; return i }
      const s = this.score[i] + (now - this.since[i] < 0.12 ? 6 : 0); if (!this.locked[i] && s < low) { low = s; worst = i }
    }
    if (worst < 0 || score < low + 3) { this.refused++; return -1 }
    this.steals++; this.score[worst] = score; this.since[worst] = now; return worst
  }
  release(i: number) { this.used[i] = 0; this.score[i] = -200; this.locked[i] = 0 }
  get busy() { let c = 0; for (let i = 0; i < this.n; i++) c += this.used[i]; return c }
}
/** Loudness of a voice for ranking: its level at the ear in dB, and up to 30 dB for priority 0..3. */
export const scoreOf = (gain: number, prio: number) => toDb(gain) + prio * 10

/** Keeps the `k` nearest of `n` in `slot`, changing hands only when a newcomer is clearly nearer. Writes voice numbers or -1. */
export function nearestSlots(dist: Float32Array, on: Uint8Array, n: number, slot: Int16Array, k: number) {
  for (let s = 0; s < k; s++) if (slot[s] >= 0 && !on[slot[s]]) slot[s] = -1
  for (let r = 0; r < k; r++) {
    let best = -1, bd = Infinity
    for (let i = 0; i < n; i++) { if (!on[i] || dist[i] >= bd) continue; let has = false; for (let s = 0; s < k; s++) if (slot[s] === i) has = true; if (!has) { best = i; bd = dist[i] } }
    if (best < 0) return
    let free = -1, far = -1, fd = -1
    for (let s = 0; s < k; s++) { if (slot[s] < 0) free = s; else if (dist[slot[s]] > fd) { fd = dist[slot[s]]; far = s } }
    if (free >= 0) slot[free] = best; else if (bd < fd * 0.8 - 0.5) { slot[far] = best; return } else return
  }
}

/** Seconds to the next event of a random process with `rate` events a minute; never two on top of each other. */
export const nextGap = (rate: number, u: number) => rate <= 0 ? 1e9 : Math.max(0.35, -Math.log(1 - Math.min(u, 0.9999)) * 60 / rate)

/** Reflections: how closed the street is. hit[i] = distance to a wall in 8 directions (max = open), under = clearance to a deck above or 0. */
export interface Room { slap: number; slapL: number; slapR: number; hall: number }
export function roomOf(hit: Float32Array, max: number, under: number, o: Room) {
  let closed = 0; for (let i = 0; i < 8; i++) closed += 1 - smooth(6, max, hit[i])
  closed /= 8; const l = Math.min(hit[5], hit[6], hit[7]), r = Math.min(hit[1], hit[2], hit[3])   // sectors clockwise from ahead: 2 = right, 6 = left
  const both = (l < max ? 1 : 0) + (r < max ? 1 : 0)
  o.slapL = clamp(2 * l / C_AIR, 0.012, 0.24); o.slapR = clamp(2 * r / C_AIR, 0.012, 0.24)
  o.slap = clamp(closed * 1.1, 0, 1) * (0.35 + 0.325 * both); o.hall = under > 0 ? clamp(1.3 - under / 16, 0.3, 1) : 0
  return o
}
