import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/** Everything in this folder is modelled in world metres and world heights; index.ts moves each group to its own origin. Numbers: docs/research/landmarks/avance.json. */
export type P = readonly [number, number]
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
/** Box on a wall: x0..x1, y0..y1, z0..z1 (out). Its back is left out. */
export const slab = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'n') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
/** A mapped ring pushed in by d metres; for roofs behind a parapet. Works for rings that run with the inside on their left. */
export const inset = (r: readonly P[], d: number): P[] => r.map((p, i) => {
  const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], n = (s: P, t: P): P => { const L = dist(s, t); return [(t[1] - s[1]) / L, -(t[0] - s[0]) / L] }, u = n(a, p), v = n(p, b), k = d / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]
})
/** Parapet with an inner face, coping and roof floor. */
export function parapet(m: Mesher, ring: readonly P[], floor: number, top: number, t: number, wall: number, deck: number, coping = wall) {
  const i = inset(ring, t); m.look({ col: wall, rough: 0.8, age: 0.5 }).wall([...i].reverse(), floor, top, true)
  m.look({ col: coping, rough: 0.6, age: 0.4 }); for (let k = 0; k < ring.length; k++) { const n = (k + 1) % ring.length; m.quad([ring[k][0], top, ring[k][1]], [ring[n][0], top, ring[n][1]], [i[n][0], top, i[n][1]], [i[k][0], top, i[k][1]]) }
  m.look({ tex: 20, col: deck, rough: 0.9, age: 0.7 }).cap(i, floor)
}
/** Lowest and highest ground along a line, for walls and plinths on a slope. */
export const ground = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
/** Wall that follows the ground in steps of `step` metres: thickness t, h over the ground (or level top `y`), foot run 0.5 m below. `out` = both faces. */
export function fence(m: Mesher, ctx: Ctx, A: P, B: P, h: number, t = 0.2, o: { step?: number; level?: number; col: number; tex?: number; cop?: number; age?: number }) {
  const L = dist(A, B), n = Math.max(1, Math.round(L / (o.step ?? 8)))
  on(m, A, B, () => { for (let i = 0; i < n; i++) {
    const x0 = L * i / n, x1 = L * (i + 1) / n, g = Math.max(ground(ctx, along(A, B, x0)), ground(ctx, along(A, B, x1))), lo = Math.min(ground(ctx, along(A, B, x0)), ground(ctx, along(A, B, x1))) - 0.4, y = o.level ?? g + h
    m.look({ tex: o.tex ?? 18, col: o.col, rough: 0.9, age: o.age ?? 0.6 }).box((x0 + x1) / 2, lo, 0, x1 - x0, y - lo, t, 'b'); if (o.cop !== undefined && near) m.look({ col: o.cop, rough: 0.8 }).box((x0 + x1) / 2, y, 0, x1 - x0, 0.1, t + 0.12, 'b')
  } })
}
/** The ring turned so that the inside lies on the left of travel, as on() and inset() want it. */
export const orient = (r: readonly P[]): readonly P[] => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a += p[0] * n[1] - n[0] * p[1] } return a < 0 ? r : [...r].reverse() }
export const each = (m: Mesher, r: readonly P[], f: (L: number, i: number) => void) => r.forEach((a, i) => on(m, a, r[(i + 1) % r.length], L => f(L, i)))
