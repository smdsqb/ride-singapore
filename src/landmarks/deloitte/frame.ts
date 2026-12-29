import type { Mesher, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * World metres and world heights; index.ts moves everything to the landmark's origin. How every number was found: docs/research/landmarks/deloitte.md.
 * Each building has a frame of its own: x across, z along, seen from above like the world (x to the right, z down the page).
 */
export type P = readonly [number, number]
export type Piece = (m: Mesher, ctx: Ctx) => void
export const AT: [number, number] = [-1500, -290]
const RAD = Math.PI / 180
export interface Frame { at: P; h: number }
/** Both towers are one design, turned by half a turn: z runs from the face of the dark box to the round end, +x is the side towards the court. */
const along = (o: P, u: P, e: P, s: number, t: number): P => [o[0] + u[0] * s + e[0] * t, o[1] + u[1] * s + e[1] * t]
export const T1: Frame = { at: along([-1454.4, -499], [-0.527, 0.85], [0.853, 0.522], -11.8, 15.5), h: 31.8 }
export const T2: Frame = { at: along([-1445.9, -320.6], [0.527, -0.85], [0.852, 0.524], -6.5, 16.3), h: 211.8 }
/** The court between the towers: origin half-way between the axes, z as in tower 1. */
export const toWorld = (f: Frame, x: number, z: number): P => { const c = Math.cos(f.h * RAD), s = Math.sin(f.h * RAD); return [f.at[0] + x * c - z * s, f.at[1] + x * s + z * c] }
export const toLocal = (f: Frame, x: number, z: number): P => { const c = Math.cos(f.h * RAD), s = Math.sin(f.h * RAD), a = x - f.at[0], b = z - f.at[1]; return [a * c + b * s, b * c - a * s] }
export const inFrame = (m: Mesher, f: Frame, draw: () => void) => { m.push().move(f.at[0], 0, f.at[1]).turn(f.h); draw(); m.pop() }
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) / RAD); f(Math.hypot(B[0] - A[0], B[1] - A[1])); m.pop() }
/** White block (Deloitte tower 3): a slanted plan, a along the road front to the east, d along its sides to the south. */
export const C3: P = [-1534.8, -218.4], A3: P = [0.941, 0.339], D3: P = [-0.515, 0.857]
export const w3 = (a: number, d: number): P => [C3[0] + a * A3[0] + d * D3[0], C3[1] + a * A3[1] + d * D3[1]]
export const HA3 = 59, HD3 = 35.5
/** Phenom's block: the mapped ring way/1496345304, from the corner nearest to the road. */
export const PH: readonly P[] = [[-1627.7, -303.1], [-1599.5, -282.4], [-1670.1, -198.3], [-1692.3, -217.3]]
/** Bare concrete frame: origin its south-east corner, x to the east, z to the south. */
export const FR: Frame = { at: [-1368, -91], h: 27.4 }

/** World heights. Laser: terrace 111.7, flat roof on top 117.4; the storeys follow from 16 glazed ones of 3.9 m over a foot of two (G + 17). */
export const FH = 3.9, Y1 = 45.4, Y2 = 49.3, YT = 111.7, YR = 117.4, DECK = 40.9
/** Tower 3: G + 14, same storeys, the deck is the same one. */
export const Y3 = 99.6, YC = 102.6, G3 = 45

let fine = true
export const detail = (b: boolean) => { fine = b }
export const near = () => fine
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Lowest ground along a line of local points. */
export function low(ctx: Ctx, f: Frame | null, pts: readonly P[]) {
  let y = Infinity; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6) || 1; for (let k = 0; k < n; k++) { const x = p[0] + (q[0] - p[0]) * k / n, z = p[1] + (q[1] - p[1]) * k / n, w = f ? toWorld(f, x, z) : [x, z]; y = Math.min(y, ctx.ground.base(w[0], w[1])) } }
  return y
}
export const gnd = (ctx: Ctx, f: Frame | null, x: number, z: number) => { const w = f ? toWorld(f, x, z) : [x, z]; return ctx.ground.base(w[0], w[1]) }
/** Upright quad in a wall frame (see on()). */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Level bar in a wall frame: front, soffit and, if wanted, its top. */
export function ledge(m: Mesher, x0: number, x1: number, y: number, h: number, z0: number, z1: number, top = false) {
  face(m, x0, x1, y, y + h, z1); m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]); if (top) m.quad([x0, y + h, z1], [x1, y + h, z1], [x1, y + h, z0], [x0, y + h, z0])
}
/** Ledge along a path; `out` holds the same points pushed out. The front is to the right of travel seen from above. */
export function ledgeOn(m: Mesher, inn: readonly P[], out: readonly P[], y: number, h: number, top = false) {
  m.wall(out, y, y + h)
  for (let i = 0; i + 1 < inn.length; i++) { const a = inn[i], b = inn[i + 1], c = out[i + 1], d = out[i]; m.quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]]); if (top) m.quad([d[0], y + h, d[1]], [c[0], y + h, c[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]) }
}
/** Pushes a path outwards by d (left of travel is inside when walls face out). */
export function push(path: readonly P[], d: number, closed = false): P[] {
  const n = path.length; return path.map((p, i) => {
    const a = closed ? path[(i + n - 1) % n] : path[Math.max(0, i - 1)], b = closed ? path[(i + 1) % n] : path[Math.min(n - 1, i + 1)], nx = (u: P, v: P): P => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l] }
    const e = a === p ? nx(p, b) : nx(a, p), f = b === p ? e : nx(p, b), k = Math.max(0.4, 1 + e[0] * f[0] + e[1] * f[1]); return [p[0] + (e[0] + f[0]) / k * d, p[1] + (e[1] + f[1]) / k * d]
  })
}
/** Quarter round from a to b about c. */
export const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * RAD; return [cx + r * Math.cos(a), cz + r * Math.sin(a)] as P })
/**
 * Paving, lawn, water: a flat convex shape laid on the ground, `lift` above it, so that nobody sinks in. Cut along a net of `step` metres because the ground is not level.
 */
export function sheet(m: Mesher, ctx: Ctx, f: Frame | null, poly: readonly P[], step = 6, lift = 0.02) {
  const cut = (q: P[], ax: 0 | 1, v: number, keep: 1 | -1): P[] => { const o: P[] = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], da = (a[ax] - v) * keep, db = (b[ax] - v) * keep; if (da >= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } return o }
  let area = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) area += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]; const src = area > 0 ? [...poly].reverse() : [...poly]
  const X = src.map(p => p[0]), Z = src.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z)
  for (let i = Math.floor(x0 / step); i * step < x1; i++) { const col = cut(cut(src, 0, i * step, 1), 0, (i + 1) * step, -1); if (col.length < 3) continue
    for (let j = Math.floor(z0 / step); j * step < z1; j++) { const c = cut(cut(col, 1, j * step, 1), 1, (j + 1) * step, -1); if (c.length < 3) continue
      const ids = c.map(p => { const w = f ? toWorld(f, p[0], p[1]) : p; return m.v(p[0], ctx.ground.base(w[0], w[1]) + lift, p[1], 0, 1, 0, p[0], p[1]) }); for (let k = 1; k + 1 < ids.length; k++) m.tri(ids[0], ids[k], ids[k + 1]) } }
}
export const post = (m: Mesher, x: number, z: number, y0: number, y1: number, w: number, d = w) => m.box(x, y0, z, w, y1 - y0, d, 'bt')
export type { V3 }
