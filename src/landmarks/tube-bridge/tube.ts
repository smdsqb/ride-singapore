// Shapes that repeat on a tube with an oval cross-section: skins, rings, lattice, pipes along it.
import type { Mesher, V3 } from '../../core/mesh'
import { add, blend, type St } from './frame'
export const TAU = Math.PI * 2, rad = (d: number) => d * Math.PI / 180
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Point on a cross-section: q = 0 at the top, growing to the side of `r`; o metres outside the tube. */
export const on = (s: St, q: number, o = 0): V3 => { const c = Math.cos(q), x = (s.leg && c < 0 ? Math.sign(Math.sin(q)) : Math.sin(q)) * (s.w + o), y = c * (s.h + o); return [s.c[0] + s.r[0] * x + s.u[0] * y, s.c[1] + s.r[1] * x + s.u[1] * y, s.c[2] + s.r[2] * x + s.u[2] * y] }
export const normal = (s: St, q: number): V3 => { const x = Math.sin(q) / s.w, y = s.leg ? Math.max(0, Math.cos(q)) / s.h : Math.cos(q) / s.h, l = 1 / Math.hypot(x, y); return [(s.r[0] * x + s.u[0] * y) * l, (s.r[1] * x + s.u[1] * y) * l, (s.r[2] * x + s.u[2] * y) * l] }
/** Four corners in any order round the face; it looks towards `out`. */
export function face(m: Mesher, a: V3, b: V3, c: V3, d: V3, out: V3) { const n = cross(sub(b, a), sub(d, a)); if (dot(n, out) >= 0) m.quad(a, b, c, d); else m.quad(a, d, c, b) }
/** Curved sheet through the stations between two angles (they may differ from station to station). dir 1 looks outwards, -1 inwards. */
export function skin(m: Mesher, S: readonly St[], from: (i: number) => number, to: (i: number) => number, n: number, o: number, dir: 1 | -1, spin = 1) {
  const rows: number[][] = []; let L = 0
  S.forEach((s, i) => { if (i) L += Math.hypot(...sub(s.c, S[i - 1].c)); const q0 = from(i), q1 = to(i), row: number[] = []; for (let j = 0; j <= n; j++) { const q = q0 + (q1 - q0) * j / n, p = on(s, q, o), k = normal(s, q); row.push(m.v(p[0], p[1], p[2], k[0] * dir, k[1] * dir, k[2] * dir, q * (s.w + s.h) / 2, L)) } rows.push(row) })
  // One look at the first cell tells which way round the corners go.
  const s = S[0], t = S[S.length - 1], q = (from(0) + to(0)) / 2, along = sub(t.c, s.c), round = sub(on(s, q + (to(0) < from(0) ? -0.1 : 0.1)), on(s, q)), flip = dot(cross(round, along), normal(s, q)) * dir * spin < 0
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < n; j++) { const A = rows[i][j], B = rows[i][j + 1], C = rows[i + 1][j + 1], D = rows[i + 1][j]; if (flip) m.tri(A, C, B).tri(A, D, C); else m.tri(A, B, C).tri(A, C, D) }
}
/** Flat steel band bent round the tube: `wide` along it, from o0 to o1 metres outside it. */
export function band(m: Mesher, s: St, wide: number, o0: number, o1: number, q0 = 0, q1 = TAU, n = 32, sides = true, inner = true) {
  const ax = cross(s.r, s.u), a: St = { ...s, c: add(s.c, ax, wide / 2) }, b: St = { ...s, c: add(s.c, ax, -wide / 2) }, f = () => q0, t = () => q1
  skin(m, [a, b], f, t, n, o1, 1); if (inner) skin(m, [a, b], f, t, n, o0, -1)
  if (sides) for (const [e, k] of [[a, 1], [b, -1]] as const) { const N: V3 = [ax[0] * k, ax[1] * k, ax[2] * k]; let pa = 0, pb = 0; for (let j = 0; j <= n; j++) { const q = q0 + (q1 - q0) * j / n, i0 = on(e, q, o0), i1 = on(e, q, o1), A = m.v(i0[0], i0[1], i0[2], N[0], N[1], N[2], j * 0.4, 0), B = m.v(i1[0], i1[1], i1[2], N[0], N[1], N[2], j * 0.4, o1 - o0); if (j) { if (k > 0) m.tri(pa, B, pb).tri(pa, A, B); else m.tri(pa, pb, B).tri(pa, B, A) } pa = A; pb = B } }
}
/** Pipe through points. */
export const run = (m: Mesher, p: readonly V3[], r: number, sides = 5, caps = false) => { for (let i = 0; i + 1 < p.length; i++) m.bar(p[i], p[i + 1], r, r, sides, caps) }
/** Hoop round the tube between two angles. */
export const hoop = (m: Mesher, s: St, q0: number, q1: number, n: number, o: number, r: number, sides = 5) => run(m, Array.from({ length: n + 1 }, (_, j) => on(s, q0 + (q1 - q0) * j / n, o)), r, sides)
/** Pipes along the tube at one angle. */
export const line = (m: Mesher, S: readonly St[], q: number, o: number, r: number, sides = 5) => run(m, S.map(s => on(s, q, o)), r, sides)
/** Diamond lattice of straight pipes: `cols` rings of `n` nodes, every second one shifted by half, half a step from either end, so that the last pipes meet the end ring singly. Columns from i0 to i1. Nothing beyond `lim` from the top: there the net turns back in points. */
export function weave(m: Mesher, a: St, b: St, n: number, cols: number, r: number, o: number, sides: number, i0 = 0, i1 = cols, lim = 9) {
  const at = (i: number) => blend(a, b, (i + 0.5) / cols), q = (j: number) => j * TAU / n, away = (x: number) => Math.abs(Math.atan2(Math.sin(x), Math.cos(x))) > lim
  for (let i = i0; i < i1; i++) { const s = at(i), h = (i & 1) / 2, last = i === cols - 1, t = last ? b : at(i + 1), k = last ? 0.25 : 0.5; for (let j = 0; j < n; j++) { if (away(q(j + h))) continue; const p = on(s, q(j + h), o); for (const d of [-k, k]) if (!away(q(j + h + d))) m.bar(p, on(t, q(j + h + d), o), r, r, sides); if (!i) for (const d of [-0.25, 0.25]) m.bar(on(a, q(j + h + d), o), p, r, r, sides) } }
}
/** Box between two points with an upright cross-section w wide, h high, its top on the line. */
export function beam(m: Mesher, a: V3, b: V3, w: number, h: number, ends = true) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, x = -(b[2] - a[2]) / l * w / 2, z = (b[0] - a[0]) / l * w / 2, P = (p: V3, k: number, d: number): V3 => [p[0] + x * k, p[1] - d, p[2] + z * k], S: V3 = [x, 0, z], T: V3 = [-x, 0, -z]
  face(m, P(a, 1, 0), P(b, 1, 0), P(b, -1, 0), P(a, -1, 0), [0, 1, 0]); face(m, P(a, 1, h), P(b, 1, h), P(b, -1, h), P(a, -1, h), [0, -1, 0]); face(m, P(a, 1, h), P(b, 1, h), P(b, 1, 0), P(a, 1, 0), S); face(m, P(a, -1, h), P(b, -1, h), P(b, -1, 0), P(a, -1, 0), T)
  if (ends) { const d = sub(b, a); face(m, P(a, 1, h), P(a, -1, h), P(a, -1, 0), P(a, 1, 0), [-d[0], 0, -d[2]]); face(m, P(b, 1, h), P(b, -1, h), P(b, -1, 0), P(b, 1, 0), [d[0], 0, d[2]]) }
}
