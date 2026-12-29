import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * World metres and world heights (y 0 = 560 m above sea); index.ts moves everything to the landmark's origin. Four frames, each with its own x and z:
 *   hub     T-Hub: x = a to the north-east along the 100 m walls, z = b to the south-east. Corners measured with two street cameras (dossier, +-4 m); the map lies 15 to 20 m off.
 *   tower   Image Tower and its site: same directions. Placed with two solved aerial cameras (dossier section 11, +-4 m), the 2023 height raster and one street photo agree.
 *   works   T-Works: x from the west corner along the 74 m front to the south corner, z = towards the garden.
 *   dallas  Dallas Center: x from the north-west corner to the east, z to the south.
 */
export type P = readonly [number, number]
/** One piece of the model: sets its own frame and looks. `near` false: the coarse version for far(). */
export type Piece = (m: Mesher, ctx: Ctx, near: boolean) => void
export const AT: [number, number] = [-400, 370]
export interface Frame { o: P; /** compass angle by which x is turned from east, clockwise */ t: number }
export const HUB: Frame = { o: [-402.4, 426.1], t: -49 }
export const TOWER: Frame = { o: [-319.4, 243.6], t: -49 }
export const WORKS: Frame = { o: [-531.3, 281.3], t: 39.07 }
export const DALLAS: Frame = { o: [-497.9, 539.6], t: -8.46 }
const RAD = Math.PI / 180
/** Frame to world. */
export const wd = (f: Frame, x: number, z: number): P => { const c = Math.cos(f.t * RAD), s = Math.sin(f.t * RAD); return [f.o[0] + x * c - z * s, f.o[1] + x * s + z * c] }
export const within = (m: Mesher, f: Frame, d: () => void) => { m.push().move(f.o[0], 0, f.o[1]).turn(f.t); d(); m.pop() }
export const foot = (ctx: Ctx, f: Frame, x: number, z: number) => { const p = wd(f, x, z); return ctx.ground.base(p[0], p[1]) }
/** Draws on the four walls of a level box seen from outside, left to right: south-east... `side` 0 = +z, 1 = +x, 2 = -z, 3 = -x. In the callback x runs along the wall from 0, z comes out of it. */
export function wall(m: Mesher, x0: number, x1: number, z0: number, z1: number, side: number, d: (len: number) => void) {
  const q = [[x0, z1, 0], [x1, z1, -90], [x1, z0, 180], [x0, z0, 90]][side]; m.push().move(q[0], 0, q[1]).turn(q[2]); d(side % 2 ? z1 - z0 : x1 - x0); m.pop()
}
/** Upright pane on such a wall. */
export const pane = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Level sheet facing up or down. */
export const deck = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, up = true) => up ? m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], x0, -z1, x1, -z0) : m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], x0, z0, x1, z1)
/** The same with a rectangular hole. */
export function holed(m: Mesher, x0: number, x1: number, z0: number, z1: number, h: readonly [number, number, number, number], y: number, up = true) { deck(m, x0, h[0], z0, z1, y, up); deck(m, h[1], x1, z0, z1, y, up); deck(m, h[0], h[1], z0, h[2], y, up); deck(m, h[0], h[1], h[3], z1, y, up) }
/**
 * Paving that follows the ground 2 cm above it. The ground is a grid of 4 m, so the sheet is cut into pieces of about that size: on a slope a larger one would dip under it.
 * `cut` leaves cells out whose middle it says yes to.
 */
export function floor(m: Mesher, ctx: Ctx, f: Frame, x0: number, x1: number, z0: number, z1: number, step = 4, lift = 0.02, cut?: (x: number, z: number) => boolean) {
  const nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step)), X = (i: number) => x0 + (x1 - x0) * i / nx, Z = (j: number) => z0 + (z1 - z0) * j / nz, id: number[][] = []
  for (let i = 0; i <= nx; i++) { id.push([]); for (let j = 0; j <= nz; j++) id[i].push(m.v(X(i), foot(ctx, f, X(i), Z(j)) + lift, Z(j), 0, 1, 0, X(i), -Z(j))) }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (cut?.((X(i) + X(i + 1)) / 2, (Z(j) + Z(j + 1)) / 2)) continue; m.tri(id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]).tri(id[i][j + 1], id[i + 1][j], id[i][j]) }
}
/** Repeatable 0..1 from any number. */
export const rnd = (n: number) => { let h = Math.imul(n * 8191 | 0, 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
/** The same way round as Mesher.prism wants it, so that m.wall() draws walls seen from outside. */
export const turned = (p: readonly P[]): P[] => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a < 0 ? [...p] : [...p].reverse() }
/** Draws on a wall given by two world points, A left and B right seen from its front. */
export const along = (m: Mesher, A: P, B: P, d: (len: number) => void) => { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) / RAD); d(Math.hypot(B[0] - A[0], B[1] - A[1])); m.pop() }
