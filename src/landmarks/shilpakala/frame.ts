import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Everything here is modelled in the hall's own frame: x along the entrance front from south to north, z out of the front towards the main road (east), 0 = middle of the front,
 * y = world height. index.ts moves it to the origin AT. Measured in the owner's aerial view 27 and the front photo, cameras solved: docs/research/landmarks/shilpakala.md.
 */
export type P = readonly [number, number]
export const C: P = [-350.95, -1483.8], AX: P = [0.1776, -0.9841], TURN = Math.atan2(AX[1], AX[0]) * 180 / Math.PI
/** Hall frame to world. */
export const W = (x: number, z: number): [number, number] => [C[0] + AX[0] * x - AX[1] * z, C[1] + AX[1] * x + AX[0] * z]
export const AT = W(8, 8), SILL = 28.2
/** Height over the door sill to world height. */
export const Y = (h: number) => SILL + h
let near = true
/** far() draws the same pieces with their small parts left out. */
export const detail = (b: boolean) => { near = b }
export const fine = () => near
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Point s metres from A towards B and `out` metres in front of the wall AB. */
export const along = (A: P, B: P, s: number, out = 0): P => { const L = dist(A, B), x = (B[0] - A[0]) / L, z = (B[1] - A[1]) / L; return [A[0] + x * s - z * out, A[1] + z * s + x * out] }
/** Draws on the wall from A (left end, seen from outside) to B: x runs along it, z comes out of it. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(dist(A, B)); m.pop() }
export const q = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Box on a wall: x0..x1, y0..y1, z0..z1 (out). Its back is left out. */
export const slab = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'n') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
/** The ring so that wall() faces outwards. */
export const outward = (r: readonly P[]) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a < 0 ? r : [...r].reverse() }
export const inset = (ring: readonly P[], d: number): P[] => { const r = outward(ring); return r.map((p, i) => {
  const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], n = (s: P, t: P): P => { const L = dist(s, t); return [(t[1] - s[1]) / L, -(t[0] - s[0]) / L] }, u = n(a, p), v = n(p, b), k = d / Math.max(0.25, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]
}) }
/** Flat-roofed block with a parapet: walls, inner faces, white coping, deck. */
export function block(m: Mesher, ring: readonly P[], y0: number, top: number, col: number, o: { up?: number; t?: number; deck?: number; cop?: number; tex?: number } = {}) {
  const r = outward(ring), t = o.t ?? 0.3, up = o.up ?? 0.9, floor = top - up; m.look({ tex: o.tex ?? 18, col, rough: 0.88, age: 0.6 }).wall(r, y0, top, true)
  if (!near) { m.look({ tex: 20, col: o.deck ?? 0xa9a39a, rough: 0.95, age: 0.7 }).cap(r, top - 0.02); return }
  const i = inset(r, t); m.wall([...i].reverse(), floor, top, true); m.look({ tex: 17, col: o.cop ?? 0xe9e6df, rough: 0.8, age: 0.5 })
  for (let k = 0; k < r.length; k++) { const n = (k + 1) % r.length; m.quad([r[k][0], top, r[k][1]], [r[n][0], top, r[n][1]], [i[n][0], top, i[n][1]], [i[k][0], top, i[k][1]]) }
  m.look({ tex: 20, col: o.deck ?? 0xa9a39a, rough: 0.95, age: 0.75 }).cap(i, floor)
}
/** Flat round spot on the plane facing +z. */
export function dot(m: Mesher, x: number, y: number, z: number, r: number, n = 9) { const v = Array.from({ length: n }, (_, i) => m.v(x + r * Math.cos(i * 2 * Math.PI / n), y + r * Math.sin(i * 2 * Math.PI / n), z, 0, 0, 1, r * Math.cos(i * 2 * Math.PI / n), r * Math.sin(i * 2 * Math.PI / n))); for (let i = 1; i + 1 < n; i++) m.tri(v[0], v[i], v[i + 1]) }
export const ground = (ctx: Ctx, x: number, z: number) => { const p = W(x, z); return ctx.ground.base(p[0], p[1]) }
/** World to hall frame. */
export const H = (x: number, z: number): P => { const a = x - C[0], b = z - C[1]; return [AX[0] * a + AX[1] * b, AX[0] * b - AX[1] * a] }
/** Lays a polygon on the ground, `lift` above it, cut along the 4 m squares of the height field and both their diagonals, so that no fold of the ground comes through. */
export function drape(m: Mesher, ctx: Ctx, poly: readonly P[], lift = 0.02) {
  const S = 4, up: P[] = [...outward(poly)].reverse().map(p => W(p[0], p[1])), xs = up.map(p => p[0]), zs = up.map(p => p[1])
  const cut = (r: P[], a: number, b: number, c: number) => { const o: P[] = []; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length], d = a * p[0] + b * p[1] - c, e = a * n[0] + b * n[1] - c; if (d >= 0) o.push(p); if (d > 0 && e < 0 || d < 0 && e > 0) { const t = d / (d - e); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]) } } return o }
  for (let x = Math.floor(Math.min(...xs) / S) * S; x < Math.max(...xs); x += S) for (let z = Math.floor(Math.min(...zs) / S) * S; z < Math.max(...zs); z += S) {
    const c = cut(cut(cut(cut(up, 1, 0, x), -1, 0, -x - S), 0, 1, z), 0, -1, -z - S); if (c.length < 3) continue
    for (const s of [1, -1]) for (const t of [1, -1]) { const r = cut(cut(c, s, s, s * (x + z + S)), t, -t, t * (x - z)); if (r.length < 3) continue
      const v = r.map(p => { const h = H(p[0], p[1]); return m.v(h[0], ctx.ground.base(p[0], p[1]) + lift, h[1], 0, 1, 0, h[0], h[1]) }); for (let k = 1; k + 1 < v.length; k++) m.tri(v[0], v[k + 1], v[k]) }
  }
}
/** Wall that follows the ground in level pieces: thickness t, h over the ground, foot 0.5 m below it, with a coping. */
export function low(m: Mesher, ctx: Ctx, line: readonly P[], h: number, t: number, col: number, cop?: number, step = 5) {
  for (let s = 0; s + 1 < line.length; s++) { const A = line[s], B = line[s + 1], L = dist(A, B), n = near ? Math.max(1, Math.round(L / step)) : 1; on(m, A, B, () => { for (let i = 0; i < n; i++) {
    const x0 = L * i / n, x1 = L * (i + 1) / n, a = along(A, B, x0), b = along(A, B, x1), g = ground(ctx, a[0], a[1]), e = ground(ctx, b[0], b[1]), y = Math.max(g, e) + h, lo = Math.min(g, e) - 0.5
    m.look({ tex: 18, col, rough: 0.92, age: 0.6 }).box((x0 + x1) / 2, lo, 0, x1 - x0, y - lo, t, 'b'); if (cop !== undefined && near) m.look({ tex: 17, col: cop, rough: 0.85, age: 0.6 }).box((x0 + x1) / 2, y, 0, x1 - x0, 0.09, t + 0.14, 'b')
  } }) }
}
/** Colours as the pictures show them. */
export const PINK = 0xe5c3b3, WHITE = 0xebe8e1, BRICK = 0x6e3a2d, TILE = 0x8f4c3d, TERRA = 0xa0684a, COPE = 0x9c4f38, CREAM = 0xc9bd9f, WALL = 0xd3c1b0
