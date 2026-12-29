// Ground covers that lie on the ground as it is baked. World metres; used by the grounds of IKEA and of TCS.
import type { Mesher } from '../../core/mesh'
type P = readonly [number, number]
type H = (x: number, z: number) => number
/** Simple polygon to triangles (ears). */
export function ears(p: readonly P[]): P[][] {
  let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]
  const l = a > 0 ? [...p] : [...p].reverse(), o: P[][] = [], cr = (s: P, t: P, u: P) => (t[0] - s[0]) * (u[1] - s[1]) - (t[1] - s[1]) * (u[0] - s[0]); let g = 99
  while (l.length > 3 && g--) for (let i = 0; i < l.length; i++) { const A = l[(i + l.length - 1) % l.length], B = l[i], D = l[(i + 1) % l.length]; if (cr(A, B, D) <= 0 || l.some(k => k !== A && k !== B && k !== D && cr(A, B, k) >= 0 && cr(B, D, k) >= 0 && cr(D, A, k) >= 0)) continue; o.push([A, B, D]); l.splice(i, 1); break }
  return [...o, l]
}
/** Polygon `lift` metres over the ground, cut along the 4 m squares of the height field and both their diagonals, so that it follows its folds. uv turned by `turn` degrees. */
export function pave(m: Mesher, h: H, poly: readonly P[], lift = 0.02, turn = 0) {
  const S = 4, c = Math.cos(turn * Math.PI / 180), s0 = Math.sin(turn * Math.PI / 180), at = (p: P, k: number) => k === 2 ? p[0] + p[1] : k === 3 ? p[0] - p[1] : p[k]
  const clip = (r: P[], k: number, v: number, s: number) => { const o: P[] = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], da = (at(a, k) - v) * s, db = (at(b, k) - v) * s; if (da >= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } return o }
  for (const t of ears(poly)) { const xs = t.map(p => p[0]), zs = t.map(p => p[1])
    for (let x = Math.floor(Math.min(...xs) / S) * S; x < Math.max(...xs); x += S) for (let z = Math.floor(Math.min(...zs) / S) * S; z < Math.max(...zs); z += S) {
      const cell = clip(clip(clip(clip([...t], 0, x, 1), 0, x + S, -1), 1, z, 1), 1, z + S, -1); if (cell.length < 3) continue
      for (const e of [1, -1]) for (const f of [1, -1]) { const r = clip(clip(cell, 2, x + z + S, e), 3, x - z, f); if (r.length < 3) continue; let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1] } if (Math.abs(a) < 0.02) continue
        const v = (a > 0 ? r.reverse() : r).map(p => m.v(p[0], h(p[0], p[1]) + lift, p[1], 0, 1, 0, p[0] * c + p[1] * s0, p[1] * c - p[0] * s0)); for (let i = 1; i + 1 < v.length; i++) m.tri(v[0], v[i], v[i + 1]) }
    } }
}
/** Points along a line, at most `step` apart. */
export const steps = (p: readonly P[], step: number): P[] => { const o: P[] = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) } return o }
/** Offsets to the left and right of a line, mitred at its bends. */
const side = (p: readonly P[], e: number): P[] => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / L * e, q[1] + (b[0] - a[0]) / L * e] })
/** Low wall or kerb of one section along a line; `paint` is called for every piece. The frame of the caller, h gives the ground in it. */
export function curb(m: Mesher, h: H, line: readonly P[], w: number, top: number, step: number, paint: (i: number) => void) {
  const p = steps(line, step), A = side(p, w / 2), B = side(p, -w / 2); let u = 0
  for (let i = 1; i < p.length; i++) { paint(i); const a = p[i - 1], b = p[i], ya = h(...a), yb = h(...b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (r: P[], k: number, y: number) => [r[k][0], y, r[k][1]] as const, d = 0.3
    m.quad(q(A, i - 1, ya - d), q(A, i, yb - d), q(A, i, yb + top), q(A, i - 1, ya + top), u, 0, u + L, top + d).quad(q(B, i, yb - d), q(B, i - 1, ya - d), q(B, i - 1, ya + top), q(B, i, yb + top), u, 0, u + L, top + d).quad(q(A, i - 1, ya + top), q(A, i, yb + top), q(B, i, yb + top), q(B, i - 1, ya + top), u, 0, u + L, w)
    if (i === 1) m.quad(q(B, 0, ya - d), q(A, 0, ya - d), q(A, 0, ya + top), q(B, 0, ya + top), 0, 0, w, top + d); if (i === p.length - 1) m.quad(q(A, i, yb - d), q(B, i, yb - d), q(B, i, yb + top), q(A, i, yb + top), 0, 0, w, top + d); u += L }
}
/** Painted line on the ground, w wide. */
export function stripe(m: Mesher, h: H, a: P, b: P, w: number, lift = 0.032) {
  const p = steps([a, b], 2), A = side(p, w / 2), B = side(p, -w / 2), y = (q: P) => h(...q) + lift; for (let i = 1; i < p.length; i++) m.quad([A[i - 1][0], y(A[i - 1]), A[i - 1][1]], [A[i][0], y(A[i]), A[i][1]], [B[i][0], y(B[i]), B[i][1]], [B[i - 1][0], y(B[i - 1]), B[i - 1][1]])
}
