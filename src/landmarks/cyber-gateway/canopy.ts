import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { sheet, type P, type V } from './frame'
/**
 * Two folded concrete canopies like paper birds stand where the roads north and south of the compound meet the main road, each on two ribbed blades. The southern one was measured
 * from two photos (2008 and 2024, cameras solved, about 1 m); the northern one is its mirror twin (2010). World metres.
 * Both are moved 3 to 4 m away from their road, because the baked road runs where the blades really stand.
 */
interface Bird { /** outer top corner of the big blade: the fold */ M: V; /** corners of the raised wing over the road */ L2: V; L1: V; /** tip of the low wing, and its back corner */ R: V; B: V; /** middle of the small blade */ S: V; /** +1 the blades' thickness goes north, -1 south */ n: 1 | -1 }
const by = (p: V, dx: number, dz: number, dy = 0): V => [p[0] + dx, p[1] + dy, p[2] + dz], U: P = [0.30826, -0.9513], E: P = [0.9513, 0.30826]
export const SOUTH: Bird = ((dx: number, dz: number) => ({ M: by([-631.6, 43.3, -887.3], dx, dz), L2: by([-639, 46.19, -874.3], dx, dz), L1: by([-650.8, 47.27, -883.3], dx, dz), R: by([-627.5, 42.14, -898.7], dx, dz), B: by([-632.3, 42.3, -900.5], dx, dz), S: by([-634.5, 41.7, -883.4], dx, dz), n: 1 as const }))(2.6, -1.4)
/** The same in the mirror: across the line of the compound's middle, 4.34 m on, 2 m further east, 0.6 m lower. */
const mirror = (p: V, dx: number, dz: number): V => { const a = p[0] + 647.6, c = p[2] + 905.1, u = 94.84 - (a * U[0] + c * U[1]), v = a * E[0] + c * E[1] + 1.99; return [-647.6 + U[0] * u + E[0] * v + dx, p[1] - 0.59, -905.1 + U[1] * u + E[1] * v + dz] }
const bare = (b: Bird, dx: number, dz: number, k: (p: V) => V): Bird => ({ M: k(by(b.M, dx, dz)), L2: k(by(b.L2, dx, dz)), L1: k(by(b.L1, dx, dz)), R: k(by(b.R, dx, dz)), B: k(by(b.B, dx, dz)), S: k(by(b.S, dx, dz)), n: -1 })
export const NORTH: Bird = bare(SOUTH, -2.6, 1.4, p => mirror(p, -1.3, 4.2))
/** Outline of the blades: the big one 3.5 by 1 m, the small one 2 by 0.55 m, both across the road. */
export const blades = (b: Bird): P[][] => { const r = (x: number, z: number, L: number, t: number): P[] => [[x, z], [x - E[0] * L, z - E[1] * L], [x - E[0] * L + U[0] * t * b.n, z - E[1] * L + U[1] * t * b.n], [x + U[0] * t * b.n, z + U[1] * t * b.n]]; return [r(b.M[0], b.M[2], 3.5, 1), r(b.S[0] + E[0], b.S[2] + E[1], 2, 0.55)] }
const ribs = (m: Mesher) => m.look({ tex: TEX.corrugated, col: 0xb8b09d, rough: 0.95, metal: 0, age: 0.75 })
export function bird(m: Mesher, ctx: Ctx, b: Bird) {
  const dn = (p: V, d: number): V => [p[0], p[1] - d, p[2]], K: V = [b.M[0] - E[0] * 3.6 + U[0] * 3 * b.n, b.M[1] - 0.2, b.M[2] - E[1] * 3.6 + U[1] * 3 * b.n], F = dn(b.M, 2.1), k = dn(K, 1.7), l1 = dn(b.L1, 0.32), l2 = dn(b.L2, 0.32), r = dn(b.R, 0.25), q = dn(b.B, 0.25)
  const uv = (a: V, c: V) => (p: V): P => [p[1] * 1.0, ((p[0] - a[0]) * (c[0] - a[0]) + (p[2] - a[2]) * (c[2] - a[2])) / Math.hypot(c[0] - a[0], c[2] - a[2])]
  // middle of the whole, so that every side looks away from it
  const c = [b.M, b.L1, b.L2, b.R, b.B].reduce((s, p) => [s[0] + p[0] / 5, s[1] + p[2] / 5], [0, 0]), face = (p: V, s: V, s1: V, p1: V, mid: P = c as unknown as P) => { const x = -(s[2] - p[2]), z = s[0] - p[0], e = x * ((p[0] + s[0]) / 2 - mid[0]) + z * ((p[2] + s[2]) / 2 - mid[1]) < 0 ? -1 : 1; sheet(m, [p1, s1, s, p], [x * e, 0, z * e], uv(p, s), Math.max(p[1], s[1])) }
  const wing: P = [(b.M[0] + b.L1[0] + b.L2[0]) / 3, (b.M[2] + b.L1[2] + b.L2[2]) / 3], low: P = [(b.M[0] + b.R[0] + b.B[0] + K[0]) / 4, (b.M[2] + b.R[2] + b.B[2] + K[2]) / 4]
  ribs(m); face(b.M, b.L2, l2, F, wing); face(b.L1, K, k, l1, wing); face(b.M, b.R, r, F, low); face(K, b.B, q, k, low)
  m.look({ tex: TEX.concrete, col: 0xb1a995, rough: 0.95, age: 0.8 }); face(b.L2, b.L1, l1, l2, wing); face(b.R, b.B, q, r, low)
  for (const t of [[b.M, b.L2, b.L1], [b.M, b.L1, K], [b.M, K, b.B], [b.M, b.B, b.R]]) sheet(m, t, [0, 1, 0], p => [p[0], p[2]])
  m.look({ tex: TEX.plaster_stained, col: 0xa9a18e, rough: 0.95, age: 0.7 }); for (const t of [[F, l2, l1], [F, l1, k], [F, k, q], [F, q, r]]) sheet(m, t, [0, -1, 0], p => [p[0], p[2]])
  // blades, ribbed level all round
  blades(b).forEach((p, i) => { const y0 = Math.min(...p.map(t => ctx.ground.base(t[0], t[1]))) - 0.5, y1 = i ? b.S[1] - (b.n < 0 ? 0 : 0) : b.M[1] + 0.12, X = (p[0][0] + p[2][0]) / 2, Z = (p[0][1] + p[2][1]) / 2; ribs(m)
    p.forEach((a, j) => { const d = p[(j + 1) % 4], L = Math.hypot(d[0] - a[0], d[1] - a[1]); sheet(m, [[a[0], y0, a[1]], [d[0], y0, d[1]], [d[0], y1, d[1]], [a[0], y1, a[1]]], [(a[0] + d[0]) / 2 - X, 0, (a[1] + d[1]) / 2 - Z], t => [t[1], Math.hypot(t[0] - a[0], t[2] - a[1]) / L * L], y1) })
    if (!i) { m.look({ tex: TEX.concrete, col: 0xa9a18e, age: 0.8 }); sheet(m, p.map(t => [t[0], y1, t[1]] as V), [0, 1, 0]) } })
}
/** The silver roller HITEC CITY on a rough block before the southern blades (2024). Its middle in world metres; it looks at the junction. guess: 2 m deep position. */
export const ROLLER = { x: -627.6, z: -885.4, h: 142 }
export function roller(m: Mesher, ctx: Ctx) {
  const { x, z, h } = ROLLER, g = ctx.ground.base(x, z); m.push().move(x, g, z).turn(h - 180)
  m.look({ tex: TEX.stone_rubble, col: 0xb7aa92, rough: 1, age: 0.6 }).box(0.1, -0.4, -0.05, 1.35, 1.75, 0.6)
  m.look({ col: 0xc3c4c2, rough: 0.35, metal: 0.65, age: 0.5 }).bar([-1.65, 1.85, 0], [1.65, 1.85, 0], 0.5, 0.5, 18, true)
  m.look({ col: 0x6f7073, rough: 0.4, metal: 0.5 }); words(m, 'HITEC CITY', 0, 1.65, 0.485, 0.42, { w: 0.14, d: 0.05, mid: true }); m.pop()
}
