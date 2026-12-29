import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { dist, drape, fine, ground, low, type P, TERRA, WHITE } from './frame'
import { FAN } from './hall'
/** Forecourt: red and white paving in squares round squares, planters, hedge wall, tree beds of the car park, white yard, terrace with three round seats. Laid on the ground of the game, which slopes where the place has terraces and short stairs. */
/** Paving over the ground: the yard 1.5 cm, what lies on it 2.8 cm, so that feet and wheels, which stand on the ground, do not sink in. */
const TOP = 0.028
const U = 1.07, X0 = -1.15, Z0 = 13.6
/** Main court, second and third court (outlines read off view 27). */
export const COURTS: readonly (readonly P[])[] = [
  [[-13.5, 7.6], [-20, 9.5], [-20.3, 20], [-17.6, 22.6], [-20.6, 27.4], [-16, 32.4], [-12.6, 30], [-10.2, 26.3], [1, 26], [5.5, 28], [10.6, 28.3], [16.6, 22.4], [14.2, 20.2], [23.2, 11], [17, 5.6]],
  [[12.6, 30.6], [18.2, 25.2], [20.8, 26.8], [27, 33.8], [20, 39], [17.2, 36.6]], [[45.3, 60.5], [50.2, 60.5], [52.4, 63], [57, 63.4], [57.6, 69], [59.6, 69.6], [56.6, 72.8], [52.6, 74.2], [46, 68]]]
const inside = (r: readonly P[], x: number, z: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c }
const edge = (r: readonly P[], x: number, z: number) => { let d = 1e9; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[j], b = r[i], L = dist(a, b), t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / L / L)); d = Math.min(d, Math.hypot(x - a[0] - (b[0] - a[0]) * t, z - a[1] - (b[1] - a[1]) * t)) } return d }
/** Little squares: middle and whether the middle stone is white inside a red ring. */
const SQUARES: readonly (readonly [number, number, 0 | 1])[] = [[-14, 26.4, 1], [11, 24.8, 1], [-1.15, 20.55, 0], [17.5, 31.2, 1], [20.8, 28.5, 0], [20.8, 31.9, 0], [23.6, 33.2, 0], [19, 35.4, 0], [47.6, 62.8, 1], [53, 66.8, 1], [55.6, 70.2, 1], [49.6, 67.4, 0]]
/** 0 white, 1 red. The nested squares open towards the steps, as in the picture. */
function colour(k: number, x: number, z: number): 0 | 1 {
  for (const [a, b, r] of SQUARES) { const d = Math.max(Math.abs(x - a), Math.abs(z - b)) / U; if (r ? d > 0.5 && d < 1.5 : d < 0.55) return 1 }
  if (!k) { const a = (x - X0) / U, b = (z - Z0) / U, A = Math.abs(a), d = Math.max(A, Math.abs(b)); if (d < 1) return 1; if (A < 1 && b > 8.6 && b < 10.6) return 1
    for (const [r, top, gap] of [[2.5, -4, 0], [4.5, -1, 1], [6.5, 2, 2], [8.5, 5, 5]]) if (Math.abs(A - r) < 0.4 && b > top && b < r + 0.4 || Math.abs(b - r) < 0.4 && A > gap && A < r + 0.4) return 1; if (Math.abs(A - 9.5) < 0.4 && b > (a < 0 ? -3 : -5) && b < (a < 0 ? 1 : -0.5)) return 1 }
  return edge(COURTS[k], x, z) < 0.95 || !k && Math.hypot(x - FAN.c[0], z - FAN.c[1]) < 19.5 ? 1 : 0
}
export function maze(m: Mesher, ctx: Ctx) {
  for (const [k, r] of COURTS.entries()) { const xs = r.map(p => p[0]), zs = r.map(p => p[1]), a0 = Math.floor((Math.min(...xs) - X0) / U), a1 = Math.ceil((Math.max(...xs) - X0) / U), b0 = Math.floor((Math.min(...zs) - Z0) / U), b1 = Math.ceil((Math.max(...zs) - Z0) / U)
    for (let b = b0; b < b1; b++) { let s = a0, was = -1; for (let a = a0; a <= a1; a++) { const x = X0 + (a + 0.5) * U, z = Z0 + (b + 0.5) * U, c = a < a1 && inside(r, x, z) && (k || Math.hypot(x - FAN.c[0], z - FAN.c[1]) > 17.6) ? colour(k, x, z) : -1; if (c === was) continue
      if (was >= 0) { m.look({ tex: 6, col: was ? 0xb06a52 : 0xe2d5ca, rough: 0.85, age: 0.55 }); const u = X0 + s * U, v = X0 + a * U, w = Z0 + b * U; drape(m, ctx, [[u, w], [v, w], [v, w + U], [u, w + U]], TOP) } s = a; was = c } } }
}
/** Short stairs of the place, laid flat: light and dark treads. */
function treads(m: Mesher, ctx: Ctx, A: P, B: P, w: number) { const L = dist(A, B), n = Math.round(L / 0.42), e: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], p = (s: number, o: number): P => [A[0] + e[0] * s - e[1] * o, A[1] + e[1] * s + e[0] * o]
  for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, c = a + (b - a) * 0.72; m.look({ tex: 22, col: 0xd3cbc0, rough: 0.85, age: 0.6 }); drape(m, ctx, [p(a, -w / 2), p(c, -w / 2), p(c, w / 2), p(a, w / 2)], TOP); m.look({ tex: 22, col: 0x8d857b, rough: 0.9, age: 0.7 }); drape(m, ctx, [p(c, -w / 2), p(b, -w / 2), p(b, w / 2), p(c, w / 2)], TOP) } }
/** Grey paved car park from the compound wall to the court, one surface as in view 27, the service lane in it included. guess: concrete rather than asphalt. */
export const YARD: readonly P[] = [[-67, 6.5], [-59, 14.4], [-49, 24.4], [-39, 34.4], [-29, 44.4], [-19, 54.2], [-9, 64.4], [-1.5, 72], [5.3, 78.4], [11, 82.8], [16.8, 86.2], [23.2, 88.2], [30, 88.5], [37, 88.6], [47.8, 87.6], [55, 85], [58.5, 78], [58.5, 58], [40, 40], [20, 24], [-21, 24], [-27.5, 16], [-32.5, 11], [-37, 8.5], [-41.5, 2], [-56, 3]]
export function apron(m: Mesher, ctx: Ctx) { m.look({ tex: 20, col: 0x8f8a82, rough: 0.95, age: 0.85 }); drape(m, ctx, YARD, 0.015) }
export function paths(m: Mesher, ctx: Ctx) {
  treads(m, ctx, [11.6, 25.9], [14.8, 28.4], 6.6); treads(m, ctx, [-18.6, 30.2], [-20.9, 32.6], 5.2); treads(m, ctx, [24, 37.2], [25.8, 39.4], 5.4); treads(m, ctx, [38.2, 54.6], [40.4, 57.2], 5)
  m.look({ tex: 5, col: 0xcdbfb0, rough: 0.9, age: 0.65 }); drape(m, ctx, [[23.2, 40.3], [28.6, 36.4], [40.8, 51.6], [35.6, 56]], TOP); m.look({ tex: 6, col: 0xb06a52, rough: 0.9, age: 0.6 }); drape(m, ctx, [[45.6, 52.6], [51.2, 51.6], [57.6, 53.4], [58.4, 62.6], [52.8, 62.4], [50.6, 60.2], [46, 59.6]], TOP)
  m.look({ tex: 20, col: 0xe6e3dc, rough: 0.9, age: 0.65 }); drape(m, ctx, [[19.8, 5.2], [29, 0.6], [33.4, 4.4], [36.4, 10.4], [36, 13.4], [24, 13]], TOP); drape(m, ctx, [[24, 13], [36, 13.4], [32, 14], [31.6, 20.4], [26.6, 20.6]], TOP)
}
export interface Bed { r: readonly P[]; h: number; hedge?: number }
/** Planters and tree beds: outline, height of the terracotta edge, clipped hedge on top. Those of the car park end where the mapped service road runs (in the picture they reach further). */
export const BEDS: readonly Bed[] = [
  { r: [[-25.6, 27.6], [-23.1, 24.9], [-20.6, 27.4], [-23, 30.3]], h: 0.8, hedge: 0.5 }, { r: [[-18.1, 34.9], [-15.7, 32.6], [-13.3, 34.6], [-15.6, 37.2]], h: 0.8, hedge: 0.5 }, { r: [[-22, 42], [-17, 37.1], [-14.8, 38.3], [-19.4, 43.8]], h: 0.55 },
  { r: [[14.6, 20.2], [20.4, 14], [23.4, 11.6], [24, 21.6], [19.4, 25.6]], h: 0.6 }, { r: [[10.4, 29.8], [12, 30.6], [17.2, 37.4], [15.6, 39.2]], h: 0.55, hedge: 0.45 },
  { r: [[-6, 54.8], [13.6, 38.6], [15.8, 40.6], [-3.6, 57.3]], h: 0.3 }, { r: [[5.4, 67.6], [24.6, 51], [27, 53.2], [7.8, 70.2]], h: 0.3 }, { r: [[20.6, 77.2], [38.6, 60.6], [41, 63], [24, 79.4]], h: 0.3 },
  { r: [[33.6, 79.1], [35.6, 78.2], [38.4, 79.4], [36, 80]], h: 0.45 }, { r: [[43.2, 76.4], [49.6, 69.6], [51, 71.4], [45.8, 76.8]], h: 0.55, hedge: 0.45 },
  // guess: clipped beds at the foot of the wall on both sides of the gate
  { r: [[24.5, 90.3], [30, 90.5], [36.4, 90], [36.5, 91.2], [30, 91.8], [24.5, 91.6]], h: 0.4, hedge: 0.45 }, { r: [[38.4, 89.8], [45.8, 88.8], [46, 90], [38.6, 91]], h: 0.4, hedge: 0.45 }, { r: [[63.5, 82.5], [67.2, 79.2], [68.1, 80.2], [64.4, 83.5]], h: 0.4, hedge: 0.45 }]
export const HEDGEWALL: readonly P[] = [[-12.8, 31], [-10.2, 27.6], [1, 27.2], [5.2, 29.2]]
export const GARDEN: readonly (readonly P[])[] = [[[-41, 1], [-37.4, 7], [-33.2, 9.6], [-27.8, 14.4]], [[-33.4, 17], [-29.4, 12.6]], [[-29.4, 12.6], [-21.4, 23.6]], [[-32.6, 3], [-36.6, 6.4]]]
/** Walls with stepped tops round the small yard in front of the north wing, and along the court's north edge. */
export const ZIGZAG: readonly (readonly P[])[] = [[[27.6, 3.2], [29, 5.4], [30.6, 5.2], [31.4, 7], [33, 6.4], [33.8, 4.6]], [[27.6, 3.2], [30.6, -3], [35.4, -4.6], [38.6, 1.2]], [[17.4, 6.2], [23.4, 11.4]]]
export const SEATS: readonly P[] = [[48.9, 56.6], [53.3, 60.2], [58.6, 66]]
export const RONDEL: P = [89.3, 36.6]
export function planters(m: Mesher, ctx: Ctx) {
  const flat = !fine(); for (const { r, h, hedge } of BEDS) { low(m, ctx, [...r, r[0]], h, 0.26, TERRA, 0xa65f45, 4); m.look({ tex: hedge ? 13 : 10, col: hedge ? 0x55803a : 0xa9785a, rough: 1 }); if (!hedge || flat) { drape(m, ctx, r, h - 0.1); continue }
    const c = r.reduce<P>((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]), i = r.map(p => [c[0] + (p[0] - c[0]) * 0.86, c[1] + (p[1] - c[1]) * 0.86] as P), y = Math.max(...r.map(p => ground(ctx, p[0], p[1]))) + h - 0.1; m.look({ tex: 14, col: 0x47702f, rough: 1 }).prism(i, y - 0.6, y + hedge, false); m.look({ tex: 13, col: 0x5f8c40, rough: 1 }).cap(i, y + hedge) }
  if (flat) return; low(m, ctx, HEDGEWALL, 1.05, 0.5, TERRA, 0xa65f45, 4); for (const g of GARDEN) low(m, ctx, g, 0.6, 0.3, TERRA, 0xa65f45, 4); for (const g of ZIGZAG.slice(0, 2)) low(m, ctx, g, 1.35, 0.3, 0xcdb7a4, 0xa65f45, 2.4); low(m, ctx, ZIGZAG[2], 0.55, 0.3, TERRA, 0xa65f45, 3)
  for (const [i, [x, z]] of ([[-23.1, 27.6], [-15.7, 34.9]] as P[]).entries()) { const y = ground(ctx, x, z) + 1.25 + i * 0; m.look({ tex: 17, col: WHITE, rough: 0.8 }).lathe(x, y, z, [[0.3, 0], [0.3, 0.12], [0.12, 0.2], [0.12, 0.6], [0.34, 0.7], [0.3, 1], [0.42, 1.06], [0.08, 1.4], [0.01, 1.5]], 8) } // guess: little stone lamps, a white dot each in the picture
}
/** Three round seats of broken tile with a plant in the middle, the small round bed of the north car park, lamp posts. */
// guess: number and places of those in the car park (between its tree beds), at the court and at the gate
export const POSTS: readonly P[] = [[-5, 38], [8.4, 35.6], [20, 47], [36, 43], [-20.4, 21], [15.6, 28.6], [-34, 33], [-10.4, 47.6], [4.6, 57.6], [33, 58], [29.4, 80.6], [-44.66, 18.87], [44.43, 78.36], [-24.2, 39.6], [16.6, 58.4], [50.6, 57.4], [59.4, 64.6], [20.4, 9.4], [70, 47.6]]
export function seats(m: Mesher, ctx: Ctx) {
  for (const [x, z] of SEATS) { const y = ground(ctx, x, z); m.look({ tex: 24, col: 0xe3d3a6, rough: 0.7, age: 0.5 }).lathe(x, y - 0.3, z, [[1.85, 0], [1.85, 0.72], [1.75, 0.78], [1.15, 0.78], [1.1, 0.7]], 20); m.look({ tex: 24, col: 0xb8643f, rough: 0.7 }).lathe(x, y - 0.3, z, [[1.87, 0.34], [1.9, 0.36], [1.9, 0.5], [1.87, 0.52]], 20); m.look({ tex: 10, col: 0x8f6a4f, rough: 1 }).lathe(x, y + 0.36, z, [[1.14, 0], [0.01, 0.06]], 14) }
  { const [x, z] = RONDEL, y = ground(ctx, x, z); m.look({ tex: 18, col: TERRA, rough: 0.9, age: 0.7 }).lathe(x, y - 0.3, z, [[1.75, 0], [1.75, 0.55], [1.5, 0.55], [1.5, 0.45]], 16); m.look({ tex: 10, col: 0x9b8069, rough: 1 }).lathe(x, y + 0.14, z, [[1.52, 0], [0.01, 0.08]], 12) }
  for (const [x, z] of POSTS) { const y = ground(ctx, x, z); m.look({ col: 0x23272a, rough: 0.5, metal: 0.5 }).lathe(x, y, z, [[0.13, 0], [0.13, 0.5], [0.055, 0.6], [0.05, 4.1], [0.12, 4.14]], 7); m.look({ col: 0xfff1d6, rough: 0.4, glow: 0.55 }).lathe(x, y + 4.14, z, [[0.1, 0], [0.2, 0.14], [0.21, 0.3], [0.13, 0.45], [0.01, 0.5]], 9) } // guess: ball lamps; the picture shows thin posts
}
