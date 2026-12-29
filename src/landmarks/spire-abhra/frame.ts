import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/** World metres (x east, z south) and world heights; index.ts moves everything to the landmark's origin. Outlines: way/1273264874 (RMZ Spire, cut into two towers and the strip between them) and way/558351783 (My Home Abhra). */
export type P = readonly [number, number]
export const AT: [number, number] = [100, 550]
/** RMZ Spire. Tower 100 stands at the road, Tower 110 behind it, a strip of car-park decks joins them. Corners are named as one sees them on the map. */
export const T100 = { e: [202.2, 551.2] as P, n: [159.6, 518.4] as P, w: [120.3, 565.3] as P, s: [160.3, 599.8] as P, roof: 122.06, floors: 23 }
export const T110 = { e: [151, 610.5] as P, n: [111.1, 576.1] as P, w: [64.9, 631.2] as P, s: [104.7, 664.2] as P, roof: 137.86, floors: 27 }
/** Storeys of the Spire: 19 rows of 4 m over the gold band in Tower 100 and 23 in Tower 110; three decks for cars below, then the tall ground floor. */
export const PITCH = 4, BAND = 46.06, DECK = 3.43, FOOT = BAND - 3 * DECK
/** My Home Abhra, clockwise on the map from its east corner at the gate: front, long north-west side, south-west end, and the courtyard open to the south-east. */
export const ABHRA: readonly P[] = [[145.3, 486], [90.1, 440.1], [-18.1, 573], [34.2, 615.7], [70.7, 574.3], [35.4, 544.3], [74.1, 498.4], [109.4, 527.3]]
export const ABHRA_ROOF = 89.98
let full = true
/** far() draws the same places with everything small left out. */
export const detail = (v: boolean) => { full = v }, near = () => full
export const len = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: () => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(); m.pop() }
/** The point x along and z out of the wall A to B, in world metres. */
export const pt = (A: P, B: P, x: number, z: number): P => { const l = len(A, B), dx = (B[0] - A[0]) / l, dz = (B[1] - A[1]) / l; return [A[0] + dx * x - dz * z, A[1] + dz * x + dx * z] }
/** Upright rectangle facing out. uv in metres unless given. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Level rectangle seen from above, or from below. */
export const top = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number) => m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
export const under = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number) => m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1])
/** Forecourt of the Spire: u = metres from the east corner along the front, o = metres in front of it towards the road. */
export const uo = (u: number, o: number): P => pt(T100.e, T100.n, u, o)
export const at = (ctx: Ctx, u: number, o: number) => { const p = uo(u, o); return ctx.ground.base(p[0], p[1]) }
/** What feet and wheels stand on at that place (a raised footpath counts), for paving and lawns drawn over it. */
export const stand = (ctx: Ctx, u: number, o: number) => { const p = uo(u, o); return ctx.ground.at(p[0], p[1], ctx.ground.base(p[0], p[1]) + 0.3).y }
export const fore = (m: Mesher, f: () => void) => on(m, T100.e, T100.n, f)
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Gate of My Home Abhra: x = metres along the kerb, seen from the road, o = metres from the middle of the carriageway into the plot is negative. The drive (way of the map) passes at x = 0. */
export const G0: P = [161.4, 455.5], G1: P = [160.597, 454.905]
export const gate = (x: number, o: number): P => pt(G0, G1, x, o)
