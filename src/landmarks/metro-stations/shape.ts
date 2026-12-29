import { BUCKET, PATTERN, type Look, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
/** Shapes in the station's frame (s along the line, v to the right, h up from the platform). `k` = 1 right-hand side, -1 its mirror image. */
export type P2 = readonly [number, number]
/** Longest piece of a long face; the line is laid under the corners afterwards. */
const LONG = 24
export const LOOK = {
  wall: { tex: TEX.plaster_clean, col: 0xd6cfc3, rough: 0.9, age: 0.5 }, wallOld: { tex: TEX.plaster_stained, col: 0xcfc8bb, rough: 0.9, age: 0.65 }, inner: { tex: TEX.plaster_clean, col: 0xcdc9c0, rough: 0.85, age: 0.15 }, groove: { col: 0x9a948a, rough: 0.95, age: 0.3 },
  grey: { tex: TEX.plaster_clean, col: 0x77726a, rough: 0.9, age: 0.5 }, under: { tex: TEX.plaster_clean, col: 0x726d66, rough: 0.92, age: 0.25 }, concrete: { tex: TEX.concrete, rough: 0.92, age: 0.6 },
  steel: { col: 0x6f7a83, rough: 0.5, metal: 0.25, age: 0.25 }, steelDark: { col: 0x4d5359, rough: 0.55, metal: 0.25, age: 0.3 }, trim: { tex: TEX.galvanised, col: 0xa9b3bb, rough: 0.55, metal: 0.45, age: 0.45 }, rim: { col: 0x3f464c, rough: 0.6, metal: 0.3, age: 0.3 }, rail: { col: 0xb4b9bb, rough: 0.35, metal: 0.8, age: 0.15 },
  sheet: { tex: TEX.corrugated, col: 0x9a9fa1, rough: 0.6, metal: 0.35, age: 0.75 }, lining: { tex: TEX.corrugated, col: 0xb7b3a7, rough: 0.75, metal: 0.05, age: 0.25 }, floor: { tex: TEX.granite_clad, col: 0x59636c, rough: 0.9, age: 0.3 }, edge: { tex: TEX.granite_clad, col: 0x7b858c, rough: 1, age: 0.3 },
  pipeRed: { col: 0x7a3f33, rough: 0.6, age: 0.5 }, pvc: { col: 0xcfd2cf, rough: 0.5, age: 0.5 }, dark: { col: 0x23262a, rough: 0.8, age: 0.2 }, black: { col: 0x14161a, rough: 0.6, age: 0.1 }, louvre: { col: 0xc2beb4, rough: 0.8, age: 0.5 },
} as const
export const p3 = (s: number, v: number, h: number): V3 => [v, h, -s]
/** Four corners as seen from the front on the right-hand side; turned over for the left. */
export const q4 = (m: Mesher, k: number, a: V3, b: V3, c: V3, d: V3, u0?: number, v0?: number, u1?: number, v1?: number) => k > 0 ? m.quad(a, b, c, d, u0, v0, u1, v1) : m.quad([-b[0], b[1], b[2]], [-a[0], a[1], a[2]], [-d[0], d[1], d[2]], [-c[0], c[1], c[2]], u0, v0, u1, v1)
const cuts = (a: number, b: number) => { const n = Math.max(1, Math.ceil((b - a) / LONG - 0.01)), o = [a]; for (let i = 1; i <= n; i++) o.push(a + (b - a) * i / n); return o }
/** Box from s0 to s1, v0 to v1 (towards the outside), h0 to h1. `skip`: o outer, i inner, a first end, z last end, t top, b bottom. */
export function bx(m: Mesher, k: number, s0: number, s1: number, v0: number, v1: number, h0: number, h1: number, skip = '') {
  let e = ''; for (const c of skip) e += c === 'o' ? k > 0 ? 'e' : 'w' : c === 'i' ? k > 0 ? 'w' : 'e' : c === 'a' ? 's' : c === 'z' ? 'n' : c
  const c = cuts(s0, s1); for (let i = 0; i + 1 < c.length; i++) m.box(k * (v0 + v1) / 2, h0, -(c[i] + c[i + 1]) / 2, v1 - v0, h1 - h0, c[i + 1] - c[i], e + (i ? 's' : '') + (i + 2 < c.length ? 'n' : ''))
}
/** Cross-section (v, h) drawn out from s0 to s1. Points run counter-clockwise round the solid, seen looking back from the last end (v to the right). */
export function ex(m: Mesher, k: number, prof: readonly P2[], s0: number, s1: number, closed = false, step = LONG) {
  const c = step < LONG ? Array.from({ length: Math.ceil((s1 - s0) / step - 0.01) + 1 }, (_, i) => Math.min(s1, s0 + (s1 - s0) * i / Math.ceil((s1 - s0) / step - 0.01))) : cuts(s0, s1), n = prof.length
  for (let i = 0; i + 1 < c.length; i++) { let w = 0; for (let j = 0; j < (closed ? n : n - 1); j++) { const p = prof[j], q = prof[(j + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); q4(m, k, p3(c[i], p[0], p[1]), p3(c[i + 1], p[0], p[1]), p3(c[i + 1], q[0], q[1]), p3(c[i], q[0], q[1]), c[i], w, c[i + 1], w + l); w += l } }
}
/** Flat outline in the plane s, a convex polygon of (v, h) counter-clockwise; `dir` -1 faces the first end, 1 the last. */
export function face(m: Mesher, k: number, poly: readonly P2[], s: number, dir: 1 | -1) {
  const z = -s, f = -dir * k > 0 ? poly : [...poly].reverse(), id = f.map(p => m.v(k * p[0], p[1], z, 0, 0, -dir, p[0], p[1])); for (let i = 1; i + 1 < id.length; i++) m.tri(id[0], id[i], id[i + 1])
}
/** Straight beam of w (along s) by d (across) between two points of the plane s; ends stay open. */
export function strut(m: Mesher, k: number, s: number, a: P2, b: P2, w: number, d: number) {
  const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, nx = -y / l * d / 2, ny = x / l * d / 2, r: P2[] = [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]]
  const g = (p: P2, q: P2) => q4(m, k, p3(s - w / 2, p[0], p[1]), p3(s + w / 2, p[0], p[1]), p3(s + w / 2, q[0], q[1]), p3(s - w / 2, q[0], q[1])); g(r[0], r[1]); g(r[2], r[3]); face(m, k, r, s - w / 2, -1); face(m, k, r, s + w / 2, 1)
}
/** Wall face at v looking outwards (`out`) or inwards; streaks start at `top`. */
export function wq(m: Mesher, k: number, s0: number, s1: number, h0: number, h1: number, v: number, top = h1, out = true) {
  if (s1 - s0 < 1e-3 || h1 - h0 < 1e-3) return; const n = (out ? 1 : -1) * k, c = cuts(s0, s1)
  for (let i = 0; i + 1 < c.length; i++) { const a = n > 0 ? c[i] : c[i + 1], b = n > 0 ? c[i + 1] : c[i], x = k * v, A = m.v(x, h0, -a, n, 0, 0, n * a, h0, top - h0), B = m.v(x, h0, -b, n, 0, 0, n * b, h0, top - h0), C = m.v(x, h1, -b, n, 0, 0, n * b, h1, top - h1), D = m.v(x, h1, -a, n, 0, 0, n * a, h1, top - h1); m.tri(A, B, C).tri(A, C, D) }
}
/** Wall across the line at s, from v0 to v1. */
export function wa(m: Mesher, k: number, s: number, dir: 1 | -1, v0: number, v1: number, h0: number, h1: number, top = h1) {
  if (v1 - v0 < 1e-3 || h1 - h0 < 1e-3) return; const lo = dir < 0 ? Math.min(k * v0, k * v1) : Math.max(k * v0, k * v1), hi = k * v0 + k * v1 - lo, z = -s, t = (h: number) => Math.max(0, top - h)
  const A = m.v(lo, h0, z, 0, 0, -dir, -dir * lo, h0, t(h0)), B = m.v(hi, h0, z, 0, 0, -dir, -dir * hi, h0, t(h0)), C = m.v(hi, h1, z, 0, 0, -dir, -dir * hi, h1, t(h1)), D = m.v(lo, h1, z, 0, 0, -dir, -dir * lo, h1, t(h1)); m.tri(A, B, C).tri(A, C, D)
}
/** Four sides of a recess in a wall at v: from the wall inwards by `deep`. */
export function reveal(m: Mesher, k: number, s0: number, s1: number, h0: number, h1: number, v: number, deep: number) {
  const i = v - deep; q4(m, k, p3(s0, v, h0), p3(s1, v, h0), p3(s1, i, h0), p3(s0, i, h0)); q4(m, k, p3(s0, i, h1), p3(s1, i, h1), p3(s1, v, h1), p3(s0, v, h1))
  q4(m, k, p3(s0, v, h0), p3(s0, i, h0), p3(s0, i, h1), p3(s0, v, h1)); q4(m, k, p3(s1, i, h0), p3(s1, v, h0), p3(s1, v, h1), p3(s1, i, h1))
}
/** Railing along a path of (s, v, h): upright bars as a cut sheet, top and bottom rail and posts as steel. */
export function railing(m: Mesher, path: readonly V3[], high = 1.1, post = 2.2, look: 'bars' | 'rails' = 'bars') {
  for (let i = 0; i + 1 < path.length; i++) { const a = path[i], b = path[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u = (q: V3, y: number): V3 => p3(q[0], q[1], q[2] + y); if (L < 0.05) continue
    if (look === 'bars') { m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.2, col: 0xb4b9bb, rough: 0.4, metal: 0.7 }, BUCKET.CUT); m.quad(u(a, 0.12), u(b, 0.12), u(b, high - 0.04), u(a, high - 0.04), 0, 0.12, L, high - 0.04) }
    m.look(LOOK.rail); m.bar(u(a, high), u(b, high), 0.03, 0.03, 5); m.bar(u(a, 0.12), u(b, 0.12), 0.02, 0.02, 4); if (look === 'rails') m.bar(u(a, high * 0.55), u(b, high * 0.55), 0.02, 0.02, 4)
    const n = Math.max(1, Math.round(L / post)); for (let j = i ? 1 : 0; j <= n; j++) { const t = j / n, q: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; m.bar(u(q, -0.02), u(q, high), 0.025, 0.025, 4) } }
}
/** Pipe through points (s, v, h). */
export const pipe = (m: Mesher, k: number, path: readonly V3[], r: number, sides = 6) => { for (let i = 0; i + 1 < path.length; i++) m.bar(p3(path[i][0], k * path[i][1], path[i][2]), p3(path[i + 1][0], k * path[i + 1][1], path[i + 1][2]), r, r, sides) }
/** Barrel of sheet over a course: `at` pairs of (s, level of the springing), centre c, half width w, rise r. Smooth, two-sided. */
export function arcSheet(m: Mesher, k: number, at: readonly P2[], c: number, w: number, r: number, out: Look, inn: Look, n = 10) {
  for (const o of [1, -1]) { m.look(o > 0 ? out : inn); const e = o > 0 ? 0 : -0.04; let len = 0; for (let i = 0; i + 1 < at.length; i++) { const A = at[i], B = at[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), fwd = B[0] > A[0]; let pa = -1, pb = -1, u = 0; for (let j = 0; j <= n; j++) { const t = Math.PI * j / n, x = c + Math.cos(t) * (w + e), y = Math.sin(t) * (r + e), nx = Math.cos(t) / w, ny = Math.sin(t) / r, q = Math.hypot(nx, ny), a = m.v(k * x, A[1] + y, -A[0], o * k * nx / q, o * ny / q, 0, len, u), b = m.v(k * x, B[1] + y, -B[0], o * k * nx / q, o * ny / q, 0, len + l, u); u += Math.PI * (w + r) / 2 / n; if (j) { if ((o * k > 0) === fwd) m.tri(pa, pb, b).tri(pa, b, a); else m.tri(pa, a, b).tri(pa, b, pb) } pa = a; pb = b } len += l } }
}
