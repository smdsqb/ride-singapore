import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
/** Everything in this folder is modelled in world metres and world heights; index.ts moves it to the origin AT. Numbers: docs/research/landmarks/cr-rao.md. */
export type P = readonly [number, number]
export type Draw = (m: Mesher, ctx: Ctx) => void
export const AT: [number, number] = [-692, 1285]
let near = true
/** far() draws the same pieces with their small parts left out. */
export const detail = (b: boolean) => { near = b }
export const fine = () => near
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Point s metres from A towards B and `out` metres in front of the wall AB (front = right of travel). */
export const along = (A: P, B: P, s: number, out = 0): P => { const L = dist(A, B), x = (B[0] - A[0]) / L, z = (B[1] - A[1]) / L; return [A[0] + x * s - z * out, A[1] + z * s + x * out] }
/** Draws on the wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(dist(A, B)); m.pop() }
/** Upright quad facing out of the wall. */
export const q = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Glass: u in bays, v in storeys counted from `base`. */
export const pane = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, bay: number, base: number, storey: number) => q(m, x0, x1, y0, y1, z, x0 / bay + 20, (y0 - base) / storey + 1, x1 / bay + 20, (y1 - base) / storey + 1)
/** Box on a wall: x0..x1, y0..y1, z0..z1 (out). Its back is left out. */
export const slab = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'n') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
/** Side of a recess at x, from z0 (deep) to z1, facing right (1) or left (-1). */
export const cheek = (m: Mesher, x: number, y0: number, y1: number, z0: number, z1: number, face: 1 | -1) => face > 0 ? m.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]) : m.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0])
/** Ring moved in by d metres. Rings here run so that the front of every wall is on the right of travel. */
export const inset = (r: readonly P[], d: number): P[] => r.map((p, i) => {
  const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], n = (s: P, t: P): P => { const L = dist(s, t); return [(t[1] - s[1]) / L, -(t[0] - s[0]) / L] }, u = n(a, p), v = n(p, b), k = d / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]
})
/** Rectangle whose front runs from A to B (left to right for somebody before it), `depth` deep: front left, front right, back right, back left. */
export const plot = (A: P, B: P, depth: number): P[] => [A, B, along(A, B, dist(A, B), -depth), along(A, B, 0, -depth)]
/** Every wall of a ring. */
export const walls = (m: Mesher, r: readonly P[], f: (i: number, L: number) => void) => r.forEach((p, i) => on(m, p, r[(i + 1) % r.length], L => f(i, L)))
/** Parapet with inner face, coping and roof floor. */
export function parapet(m: Mesher, ring: readonly P[], floor: number, top: number, t: number, wall: number, deck: number) {
  const i = inset(ring, t); m.look({ tex: TEX.plaster_clean, col: wall, rough: 0.85, age: 0.5 }); if (near) m.wall([...i].reverse(), floor, top, true)
  if (near) for (let k = 0; k < ring.length; k++) { const n = (k + 1) % ring.length; m.quad([ring[k][0], top, ring[k][1]], [ring[n][0], top, ring[n][1]], [i[n][0], top, i[n][1]], [i[k][0], top, i[k][1]]) }
  m.look({ tex: TEX.plaster_stained, col: deck, rough: 0.9, age: 0.7 }).cap(near ? i : ring, near ? floor : top)
}
export const ground = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
export const low = (ctx: Ctx, r: readonly P[]) => Math.min(...r.map(p => ground(ctx, p))) - 0.6
/** A box anywhere: middle, size, turn in degrees. */
export const lump = (m: Mesher, x: number, y: number, z: number, w: number, h: number, d: number, turn: number, skip = 'b') => { m.push().move(x, y, z).turn(turn); m.box(0, 0, 0, w, h, d, skip); m.pop() }
