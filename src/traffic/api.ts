// What other systems may ask of the traffic. Every call is safe before traffic has started and when it is switched off.
//   import { signalState, walkState } from '../traffic/api'
import type { TrafficSim } from './sim.ts'
import type { Train } from './metro.ts'
import { LIGHT } from './signals.ts'
import { MODE, TAG } from './sim.ts'
import { STATIONS } from './places.ts'

let S: TrafficSim | null = null; const memo = new Map<number, number>()
type Paint = (id: number, out: number[]) => boolean
let paint: Paint | null = null
export const bind = (s: TrafficSim | null, p: Paint | null = null) => { S = s; paint = p; memo.clear() }
/** Colour of the body of the vehicle with this number in ctx.movers, red, green and blue in linear light, 0 to 1. False if it is not one of ours or has gone. */
export const paintOf = (id: number, out: number[]): boolean => !!paint && paint(id, out)
/** Drivers who pass this post have no stop line: they never wait, so it blinks amber. */ const FREE = -2
/** The controlled approach a post at `node` for traffic on `edge` belongs to, FREE, or -1 where there is no crossing with lights. */
function approach(s: TrafficSim, node: number, edge: number): number {
  const key = node * 16384 + edge; let l = memo.get(key); if (l !== undefined) return l; l = -1; const n = s.net, sig = s.sig, e = n.g.edges[edge]
  if (e) {
    const lit = (h: number) => { const k = n.linkOf[h]; return k >= 0 && sig.ofLink[k] >= 0 ? k : -1 }, way = e.b === node ? 0 : 1, leaves = !!way && e.oneway /* only people ask about such an arm */; l = lit(edge * 2 + way); if (l < 0) l = lit(edge * 2 + 1 - way)
    // The post stands some way before or behind the crossing: the crossing near by, and the arm that comes the same way.
    let any = false; if (l < 0) {
      const at = n.g.nodes[node] ?? n.g.nodes[e.b]; let best = 70, c = null as (typeof sig.list)[number] | null; for (const q of sig.list) { const d = Math.hypot(q.x - at[0], q.z - at[2]); if (d < best) { best = d; c = q } }
      if (c) { any = true; const P = e.pts, m = P.length - 1, i = way ? 1 : m - 1, j = way ? 0 : m, hx = P[j][0] - P[i][0], hz = P[j][2] - P[i][2], L = Math.hypot(hx, hz) || 1; let fit = leaves ? 0.5 : 0.94; for (const k of c.links) { const p = n.p0[k] + n.pn[k] - 1, f = (n.tx[p] * hx + n.tz[p] * hz) / L; if (f > fit) { fit = f; l = k } } }
    }
    // None does, as in a slip road: the light its drivers have passed last, up to 45 m back.
    for (let q = [{ h: edge * 2 + way, d: 0 }], k = 0; l < 0 && !leaves && k < q.length && k < 40; k++) { const { h, d } = q[k], E = n.g.edges[h >> 1], from = h & 1 ? E.b : E.a; for (const p of n.g.in[from]) { if (p === h >> 1) continue; const g = p * 2 + (n.g.edges[p].b === from ? 0 : 1), a = lit(g); if (a >= 0) { l = a; break } if (d + n.g.edges[p].len < 45) q.push({ h: g, d: d + n.g.edges[p].len }) } }
    if (l < 0 && any) l = FREE
  }
  memo.set(key, l); return l
}
/** state 0 red, 1 amber, 2 green, and seconds until it changes; null where there is no controlled light. Late at night most show amber, and so do posts whose drivers have no stop line (left = 0: blinking). */
export function signalState(node: number, edge: number): { state: number; left: number } | null {
  if (!S) return null; const l = approach(S, node, edge); if (l === FREE) return { state: LIGHT.AMBER, left: 0 }; if (l < 0) return null; const c = S.sig.list[S.sig.ofLink[l]]; if (S.sig.flashing(c)) return { state: LIGHT.AMBER, left: 0 }; return { state: S.sig.state(l), left: S.sig.left(l) }
}
/** For people who want to cross arm `edge` at `node`: 1 walk, 2 traffic runs, 0 no light there. */
export function walkState(node: number, edge: number): 0 | 1 | 2 { const q = signalState(node, edge); return !q || q.left === 0 ? 0 : q.state === LIGHT.RED && q.left > 7 ? 1 : 2 }
/** What a blow at a vehicle did: how far away, where, on what; `broke`: a pane has just gone; the vehicle's number in ctx.movers, 0 if it is parked. */
export interface Struck { t: number; x: number; y: number; z: number; what: 'metal' | 'glass' | 'lamp'; broke: boolean; blows: number; id: number; key: string; two: boolean; big: boolean; /** a handle that also works for a parked one: `spotOf`, `wreckCar` */ ref?: number; /** a two-wheeler that this blow threw over */ down?: boolean; /** and who sat on it, driver first */ thrown?: Thrown[] }
/** Somebody thrown off a two-wheeler, for src/people: the place of the seat in the world, the machine's heading, pitch and roll and its velocity, how they sat (clip of the pack, phase), and how they looked: body in the pack, its 64 bytes of colours, helmet (THING number, 0 none). */
export interface Thrown { x: number; y: number; z: number; h: number; pitch: number; roll: number; vx: number; vz: number; clip: string; phase: number; fem: boolean; seed: number; mesh: number; look: Uint8Array; lid: number }
/** A vehicle and its driver; `seat`: how far behind the middle the front seat is. */
export interface Car { x: number; y: number; z: number; /** radians */ h: number; hl: number; hw: number; v: number; seat: number; woman: boolean; seed: number; key: string; two: boolean; big: boolean; held: boolean; /** a two-wheeler that lies: on its right side 1, left -1, 0 it stands */ lies: number }
/** Where a vehicle is, parked or not; hh: its height; burnt: it has blown up. */
export interface Place { x: number; y: number; z: number; h: number; hl: number; hw: number; hh: number; two: boolean; big: boolean; key: string; id: number; burnt: boolean }
export interface Blows {
  /** A ray of length `most` in the world, way of length 1: dents or breaks the first vehicle it meets. power 1 = a full swing */ smash(x: number, y: number, z: number, dx: number, dy: number, dz: number, most: number, power: number): Struck | null
  car(id: number): Car | null; /** it stops and stands for so long */ hold(id: number, secs: number): boolean; release(id: number): void; /** nobody at the wheel */ empty(id: number, on: boolean): void; /** picks a two-wheeler up again: 0 as it lies, 1 upright (then it counts as standing) */ lift(id: number, k: number): void
  /** nobody is in it any more, driver and passengers; how many passengers could be seen */ bail(id: number): number
  /** by handle; null when it has gone */ spot(ref: number): Place | null; /** handles of the vehicles within r metres, nearest first */ around(x: number, z: number, r: number): number[]
  /** it blows up: hops, comes down hard, and is a burnt-out shell from then on */ wreck(ref: number): void
}
let blows: Blows | null = null
export const bindBlows = (b: Blows | null) => { blows = b }
export const smash: Blows['smash'] = (...a) => blows?.smash(...a) ?? null
export const carOf = (id: number): Car | null => blows?.car(id) ?? null
export const holdCar = (id: number, secs: number): boolean => !!blows && blows.hold(id, secs)
export const releaseCar = (id: number): void => { blows?.release(id) }
export const bailOut = (id: number): number => blows?.bail(id) ?? 0
export const spotOf = (ref: number): Place | null => blows?.spot(ref) ?? null
export const carsAround = (x: number, z: number, r: number): number[] => blows?.around(x, z, r) ?? []
export const wreckCar = (ref: number): void => { blows?.wreck(ref) }
export const liftBike = (id: number, k: number): void => { blows?.lift(id, k) }
export const emptyCar = (id: number, on: boolean): void => { blows?.empty(id, on) }
/** Metro trains on the line now; `station` is an index into METRO, `doors` says that people get on and off. */
export const trains: Train[] = []
export const METRO = STATIONS
/** Buses standing at a stop within r metres: place of the front door (left side), whether it is open, seconds until it leaves. */
export function busesAt(x: number, z: number, r = 25, out: { x: number; y: number; z: number; left: number; id: number }[] = []) {
  out.length = 0; const s = S; if (!s) return out
  for (let i = 0; i < s.cap; i++) if (s.on[i] && s.mode[i] === MODE.DWELL && s.types[s.type[i]].key === 'bus' && Math.hypot(s.x[i] - x, s.z[i] - z) < r) { const a = s.hl[i] - 1.2, b = s.hw[i] + 0.35; out.push({ x: s.x[i] + s.hx[i] * a + s.hz[i] * b, y: s.y[i], z: s.z[i] + s.hz[i] * a - s.hx[i] * b, left: s.until[i] - s.time, id: i }) }
  return out
}
/** Autos and cabs that wait for passengers at a stand within r metres: place of the rear left door, seconds until it leaves at the earliest (only the front one leaves). */
export function cabsAt(x: number, z: number, r = 25, out: { x: number; y: number; z: number; left: number; id: number; front: boolean; auto: boolean }[] = []) {
  out.length = 0; const s = S; if (!s) return out
  for (let i = 0; i < s.cap; i++) if (s.on[i] && s.mode[i] === MODE.DWELL && s.standOf[i] >= 0 && Math.hypot(s.x[i] - x, s.z[i] - z) < r) { const t = s.types[s.type[i]], auto = t.key === 'auto'; if (!auto && !(s.tag[i] & TAG.CAB)) continue; const a = auto ? -0.35 : -0.55, b = s.hw[i] + 0.35; out.push({ x: s.x[i] + s.hx[i] * a + s.hz[i] * b, y: s.y[i], z: s.z[i] + s.hz[i] * a - s.hx[i] * b, left: Math.max(0, s.until[i] - s.time), id: i, front: s.stands[s.standOf[i]].who[0] === i, auto }) }
  return out
}
/** n people have got into the auto or cab `id` of cabsAt: it shows them (autos) and leaves within 2 to 4 seconds. False if it does not wait there any more. */
export const boarded = (id: number, n = 1): boolean => !!S && id >= 0 && id < S.cap && S.board(id, n)
