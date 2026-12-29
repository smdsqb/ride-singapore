// Drawing on a wall: every helper works in (s along the run, y up, d outwards), follows curves and mitres at corners.
import type { Mesher } from '../core/mesh.ts'
import { at, segAt, type Run } from './poly.ts'
const A = [0, 0, 0, 0], B = [0, 0, 0, 0]
/** Metres below the top of the wall, for rain streaks: the same number for pieces that share a plane, so overlaps look alike. */
const below = (top: number, y: number) => Math.max(0, top - y)
/** Upright face looking out at offset d. uv: u = u0 + (s - a) * ku, v = v0 + (y - y0) * kv. */
export function face(m: Mesher, R: Run, a: number, b: number, y0: number, y1: number, d: number, top = 99, u0 = a, v0 = y0, ku = 1, kv = 1, inward = false) {
  if (b - a < 1e-3 || y1 - y0 < 1e-3) return
  for (const g of R.segs) {
    const s0 = Math.max(a, g.s), s1 = Math.min(b, g.s + g.L); if (s1 - s0 < 1e-3) continue
    end(R, g, s0, d, A); end(R, g, s1, d, B); const f = inward ? -1 : 1, n0 = nor(g, s0), n1 = nor(g, s1), U0 = u0 + (s0 - a) * ku, U1 = u0 + (s1 - a) * ku, V1 = v0 + (y1 - y0) * kv, t0 = top < 98 ? below(top, y0) : 99, t1 = top < 98 ? below(top, y1) : 99
    const p = m.v(A[0], y0, A[1], n0[0] * f, 0, n0[1] * f, U0, v0, t0), q = m.v(B[0], y0, B[1], n1[0] * f, 0, n1[1] * f, U1, v0, t0), r = m.v(B[0], y1, B[1], n1[0] * f, 0, n1[1] * f, U1, V1, t1), s = m.v(A[0], y1, A[1], n0[0] * f, 0, n0[1] * f, U0, V1, t1)
    if (inward) m.tri(p, r, q).tri(p, s, r); else m.tri(p, q, r).tri(p, r, s)
  }
}
const NN: [number, number] = [0, 0]
function nor(g: Run['segs'][0], s: number) { const t = (s - g.s) / g.L; if (t < 1e-3) return g.na; if (t > 0.999) return g.nb; const x = g.na[0] + (g.nb[0] - g.na[0]) * t, z = g.na[1] + (g.nb[1] - g.na[1]) * t, l = Math.hypot(x, z) || 1; NN[0] = x / l; NN[1] = z / l; return [NN[0], NN[1]] as const }
function end(R: Run, g: Run['segs'][0], s: number, d: number, o: number[]) { const t = s - g.s, e = 0.02; void R; if (t <= e) { o[0] = g.ax + g.ma[0] * d; o[1] = g.az + g.ma[1] * d } else if (t >= g.L - e) { o[0] = g.bx + g.mb[0] * d; o[1] = g.bz + g.mb[1] * d } else { o[0] = g.ax + g.dx * t + g.nx * d; o[1] = g.az + g.dz * t + g.nz * d } }
/** Above this height sills and other faces that look up are left out: no road or bridge comes near it. Set by the fine levels of a facade only, never for roofs. */
let lid = Infinity; /** Returns what was set before, to be put back. */
export const setLid = (y: number) => { const was = lid; lid = y; return was }
/** Level strip between two offsets (d0 inner, d1 outer), facing up or down. */
export function ledge(m: Mesher, R: Run, a: number, b: number, y: number, d0: number, d1: number, up = true, yOut = y) {
  if (b - a < 1e-3 || up && y > lid) return
  for (const g of R.segs) {
    const s0 = Math.max(a, g.s), s1 = Math.min(b, g.s + g.L); if (s1 - s0 < 1e-3) continue; const k = (y - yOut) / Math.max(0.01, d1 - d0), l = Math.hypot(1, k), ny = (up ? 1 : -1) / l, nh = (up ? k : -k) / l
    end(R, g, s0, d1, A); const ax = A[0], az = A[1]; end(R, g, s1, d1, A); const bx = A[0], bz = A[1]; end(R, g, s1, d0, A); const cx = A[0], cz = A[1]; end(R, g, s0, d0, A)
    const p = m.v(ax, yOut, az, g.nx * nh, ny, g.nz * nh, s0, d1), q = m.v(bx, yOut, bz, g.nx * nh, ny, g.nz * nh, s1, d1), r = m.v(cx, y, cz, g.nx * nh, ny, g.nz * nh, s1, d0), s = m.v(A[0], y, A[1], g.nx * nh, ny, g.nz * nh, s0, d0)
    if (up) m.tri(p, q, r).tri(p, r, s); else m.tri(p, r, q).tri(p, s, r)
  }
}
/** Upright strip square to the wall at s, from offset d0 (inner) to d1 (outer), facing along the run (dir 1) or back (-1). */
export function jamb(m: Mesher, R: Run, s: number, y0: number, y1: number, d0: number, d1: number, dir: number, top = 99) {
  if (y1 - y0 < 1e-3) return; const g = segAt(R, s); at(R, s, d1, A); at(R, s, d0, B); const nx = g.dx * dir, nz = g.dz * dir, t0 = top < 98 ? below(top, y0) : 99, t1 = top < 98 ? below(top, y1) : 99
  const p = m.v(A[0], y0, A[1], nx, 0, nz, 0, y0, t0), q = m.v(B[0], y0, B[1], nx, 0, nz, d1 - d0, y0, t0), r = m.v(B[0], y1, B[1], nx, 0, nz, d1 - d0, y1, t1), w = m.v(A[0], y1, A[1], nx, 0, nz, 0, y1, t1)
  if (dir > 0) m.tri(p, q, r).tri(p, r, w); else m.tri(p, r, q).tri(p, w, r)
}
/** Upright bar of width w round s: front and two cheeks. */
export function post(m: Mesher, R: Run, s: number, w: number, y0: number, y1: number, d0: number, d1: number, top = 99, cap = false) {
  // At the end of a wall one edge would snap to the mitred corner; far in front of the wall that would stretch the post.
  if (Math.max(Math.abs(d0), Math.abs(d1)) > 0.6 && !R.closed && R.L > w + 0.1) s = Math.max(w / 2 + 0.021, Math.min(R.L - w / 2 - 0.021, s))
  const a = Math.max(0, s - w / 2), b = Math.min(R.L, s + w / 2); face(m, R, a, b, y0, y1, d1, top); if (d1 - d0 > 0.004) { if (a > 0.02 || R.endA <= 0) jamb(m, R, a, y0, y1, d0, d1, -1, top); if (b < R.L - 0.02 || R.endB <= 0) jamb(m, R, b, y0, y1, d0, d1, 1, top) }
  if (cap) ledge(m, R, a, b, y1, d0, d1, true)
}
/** Level bar: front, top, bottom; `ends` closes it where it stops in the middle of a wall. */
export function rail(m: Mesher, R: Run, a: number, b: number, y0: number, y1: number, d0: number, d1: number, ends = false, top = true, bottom = true, wallTop = 99) {
  face(m, R, a, b, y0, y1, d1, wallTop); if (top) ledge(m, R, a, b, y1, d0, d1, true); if (bottom) ledge(m, R, a, b, y0, d0, d1, false)
  if (ends) { if (a > 0.02 || R.endA < 0) jamb(m, R, a, y0, y1, d0, d1, -1); if (b < R.L - 0.02 || R.endB < 0) jamb(m, R, b, y0, y1, d0, d1, 1) }
}
/** Box standing off the wall with all visible faces. */
export function block(m: Mesher, R: Run, a: number, b: number, y0: number, y1: number, d0: number, d1: number, under = true) { rail(m, R, a, b, y0, y1, d0, d1, false, true, under); jamb(m, R, a, y0, y1, d0, d1, -1); jamb(m, R, b, y0, y1, d0, d1, 1) }
/** Thin bar between two points of the wall plane, as a flat ribbon with a little depth: diamond lines, tie rods, bracing. */
export function slant(m: Mesher, R: Run, s0: number, y0: number, s1: number, y1: number, w: number, d: number, cheeks = false, d0 = 0) {
  if (s1 < s0) { let t = s0; s0 = s1; s1 = t; t = y0; y0 = y1; y1 = t } const L = Math.hypot(s1 - s0, y1 - y0) || 1, ny = (s1 - s0) / L * w / 2, ns = -(y1 - y0) / L * w / 2, cuts = [s0]; for (const g of R.segs) if (g.s > s0 + 0.01 && g.s < s1 - 0.01) cuts.push(g.s); cuts.push(s1)
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i], b = cuts[i + 1], ya = y0 + (y1 - y0) * (a - s0) / Math.max(1e-6, s1 - s0), yb = y0 + (y1 - y0) * (b - s0) / Math.max(1e-6, s1 - s0), g = segAt(R, (a + b) / 2), P = (s: number, y: number, dd: number) => { at(R, Math.min(R.L, Math.max(0, s)), dd, A); return [A[0], y, A[1]] as [number, number, number] }
    m.quad(P(a - ns, ya - ny, d), P(b - ns, yb - ny, d), P(b + ns, yb + ny, d), P(a + ns, ya + ny, d))
    if (cheeks) { m.quad(P(a + ns, ya + ny, d), P(b + ns, yb + ny, d), P(b + ns, yb + ny, d0), P(a + ns, ya + ny, d0)); m.quad(P(a - ns, ya - ny, d0), P(b - ns, yb - ny, d0), P(b - ns, yb - ny, d), P(a - ns, ya - ny, d)) } void g
  }
}
