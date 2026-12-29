import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { COL, ground, S, world, type Part } from './site'
/**
 * Four steel pylons on the S island. Each stands on its own granite plinth, foot swept outwards like a horn, one broad face with round-cornered cells cut through, flanks smooth.
 * Heights: dossier 18.5, 17, 18, 15 m +-2; read again with the solved cameras: 19.3, 19.2, 15.5 (mindspace_hyderabad_b) and 20.0, 20.5, 15.3 (30932). The first of these is used; 92 degrees is hidden in both.
 * Compass angle of each foot +-6 degrees and side profile (+-0.2 m) from photos 28923 (one pylon seen edge on), 30932 and mindspace_hyderabad_b.
 */
export const PYLONS = [{ az: 22, h: 19.3, in: 0.5 }, { az: 92, h: 17.2, in: 0.3 }, { az: 204, h: 19.1, in: 0 }, { az: 292, h: 15.4, in: 0.65 }] as const
/** Plinth top above the road; reach of the foot from the middle. */
export const BASE = 1.05, REACH = 4.3
/** height above the plinth, outer and inner distance from the middle, width of the outer and of the inner face */
const PROF: readonly (readonly [number, number, number, number, number])[] = [[0, 4.3, 2.3, 0.86, 1.5], [0.2, 3.95, 2.12, 0.9, 1.6], [0.55, 3.5, 1.92, 0.94, 1.68], [1.05, 3.05, 1.72, 0.98, 1.72], [1.75, 2.65, 1.53, 1.02, 1.7], [2.7, 2.35, 1.4, 1.03, 1.62], [4.1, 2.18, 1.32, 1.02, 1.45], [6, 2.2, 1.42, 0.98, 1.22], [8.2, 2.3, 1.55, 0.94, 1.02], [10.5, 2.4, 1.72, 0.9, 0.94], [13, 2.42, 1.86, 0.88, 0.9]]
/** The same with one more row between the measured ones where the flank bends (Catmull-Rom), so that its edge is a curve from 2 m away. */
const FINE = PROF.flatMap((b, i) => { const c = PROF[i + 1]; if (!c || b[0] < 1.7 || b[0] > 5) return [b]; const a = PROF[i - 1], d = PROF[i + 2]; return [b, b.map((v, k) => k ? (9 * (v + c[k]) - a[k] - d[k]) / 16 : (v + c[0]) / 2) as unknown as typeof b] })
interface Row { y: number; o: number; i: number; w: number; v: number }
const rows = (p: typeof PYLONS[number]): Row[] => { const H = p.h - BASE, l: Row[] = FINE.filter(q => q[0] < H - 1.5).map(q => { const s = p.in * Math.min(1, q[0] / 3); return { y: q[0], o: q[1] - s, i: q[2] - s, w: q[3] / 2, v: q[4] / 2 } }); l.push({ y: H, o: 2.36 - p.in, i: 2.02 - p.in, w: 0.43, v: 0.43 }); return l }
/** Point of a pylon in world metres. `d` distance from the middle, `t` sideways. */
const at = (p: typeof PYLONS[number], y0: number, d: number, t: number, y: number): V3 => { const a = p.az * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a); return [S.x + s * d - c * t, y0 + BASE + y, S.z + c * d + s * t] }
/** A strip up the pylon between two edges, with normals that run smoothly from row to row. */
const strip = (m: Mesher, a: V3[], b: V3[]) => {
  const n = a.length, N = a.map((_, i) => { const u = a[Math.max(0, i - 1)], v = a[Math.min(n - 1, i + 1)], e = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], f = [b[i][0] - a[i][0], b[i][1] - a[i][1], b[i][2] - a[i][2]]; const x = f[1] * e[2] - f[2] * e[1], y = f[2] * e[0] - f[0] * e[2], z = f[0] * e[1] - f[1] * e[0], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l] })
  let u = 0, pa = 0, pb = 0; for (let i = 0; i < n; i++) { if (i) u += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1], a[i][2] - a[i - 1][2]); const w = Math.hypot(b[i][0] - a[i][0], b[i][1] - a[i][1], b[i][2] - a[i][2]) / 2, A = m.v(a[i][0], a[i][1], a[i][2], N[i][0], N[i][1], N[i][2], 2 - w, u), B = m.v(b[i][0], b[i][1], b[i][2], N[i][0], N[i][1], N[i][2], 2 + w, u); if (i) m.tri(pa, pb, B).tri(pa, B, A); pa = A; pb = B }
}
const steel = { col: 0xecebe3, rough: 0.42, metal: 0, age: 0.1 }
export const pylons: Part = (m, ctx, y) => {
  world(m, y); const y0 = ground(ctx)(S.x, S.z)
  for (const p of PYLONS) {
    const l = rows(p), top = l.length - 1, e = (f: (r: Row, i: number) => V3) => l.map(f), slant = (i: number, s: number) => i === top ? s * 0.12 : 0, out = [-1, 1].map(s => e((r, i) => at(p, y0, r.o, s * r.w, r.y + slant(i, s)))), inn = [-1, 1].map(s => e((r, i) => at(p, y0, r.i, s * r.v, r.y + slant(i, s))))
    m.look({ col: COL.cell, rough: 0.6, metal: 0.2, age: 0.2 }); strip(m, out[0], out[1]); strip(m, inn[1], inn[0]); m.look(steel); strip(m, out[1], inn[1]); strip(m, inn[0], out[0]); m.quad(out[0][top], out[1][top], inn[1][top], inn[0][top])
    // bright sheet with holes in front of the dark cells; the cells themselves come with close()
    m.look({ tex: PATTERN.holes, pitch: 0.13, fill: 0.45, col: 0xd9d9d0, rough: 0.42 }, BUCKET.CUT); strip(m, e(r => at(p, y0, r.o + 0.015, -r.w, r.y)), e(r => at(p, y0, r.o + 0.015, r.w, r.y))); strip(m, e(r => at(p, y0, r.i - 0.015, r.v, r.y)), e(r => at(p, y0, r.i - 0.015, -r.v, r.y)))
    // granite plinth, its pale top slab a little wider
    m.push().move(...at(p, y0, 3.25, 0, -BASE)).turn(p.az); m.look({ tex: TEX.granite_clad, col: 0x35332f, rough: 0.35 }).box(0, 0.1, 0, 2.1, BASE - 0.16, 2.6, 'b'); m.look({ tex: TEX.granite_clad, col: 0x77736b, rough: 0.5 }).box(0, BASE - 0.06, 0, 2.2, 0.06, 2.7, 'b'); m.pop()
  } m.pop()
}
/** Real cells on the outer face of one pylon: six across, staggered, each a little different. */
export const cells = (k: number): Part => (m, ctx, y) => {
  world(m, y); const p = PYLONS[k], y0 = ground(ctx)(S.x, S.z), l = rows(p), L = [0]; for (let i = 1; i < l.length; i++) L.push(L[i - 1] + Math.hypot(l[i].y - l[i - 1].y, l[i].o - l[i - 1].o))
  const spot = (s: number, t: number, off: number): V3 => { let i = 1; while (i < l.length - 1 && L[i] < s) i++; const f = Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1])), a = l[i - 1], b = l[i]; return at(p, y0, a.o + (b.o - a.o) * f + off, t * (a.w + (b.w - a.w) * f), a.y + (b.y - a.y) * f + off * (f < 1 && L[i] < 3 ? 1 : 0)) }
  // bright base sheet, then the dark cells on it
  m.look(steel); const E = [-1, 1].map(s => l.map((r, i) => spot(L[i], s, 0.03))); strip(m, E[0], E[1])
  m.look({ col: 0x6d6a64, rough: 0.7, age: 0.2 }); const C = 6, step = 0.137, n = Math.floor((L[L.length - 1] - 0.15) / step), a = p.az * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a)
  for (let r = 0; r < n; r++) for (let c = 0; c < C + (r & 1 ? 0 : 0); c++) {
    const h1 = Math.sin(r * 91.7 + c * 47.3 + k * 13) * 0.5, h2 = Math.sin(r * 37.1 + c * 83.9 + k * 29) * 0.5, t = ((c + 0.5 + (r & 1 ? 0.25 : -0.25) + h1 * 0.18) / C) * 2 - 1, s = 0.1 + (r + 0.5 + h2 * 0.2) * step, rs = 0.056 + 0.008 * h1, rt = (0.062 + 0.008 * h2) / 0.47, up = s > 4 ? 0 : 0.6, id: number[] = []
    if (Math.abs(t) > 1 - rt * 0.8) continue
    const Q = s > 9.5 ? 4 : s > 4.5 ? 5 : 6; for (let q = 0; q < Q; q++) { const g = (q + 0.5 + h1 * 0.3) * 6.2832 / Q, P = spot(s + rs * Math.sin(g), Math.max(-0.97, Math.min(0.97, t + rt * Math.cos(g))), 0.042); id.push(m.v(P[0], P[1], P[2], nx, up, nz, 0, 0)) } for (let q = 1; q < Q - 1; q++) m.tri(id[0], id[q], id[q + 1])
  } m.pop()
}
export const farPylons = (m: Mesher, ctx: Ctx, y: number) => { world(m, y); const y0 = ground(ctx)(S.x, S.z); for (const p of PYLONS) { const l = rows(p).filter((_, i, a) => [0, 3, 6, a.length - 1].includes(i)), e = (f: (r: Row) => V3) => l.map(f); m.look({ col: 0x999d9f, rough: 0.4, metal: 0.4 }); strip(m, e(r => at(p, y0, r.o, -r.w, r.y)), e(r => at(p, y0, r.o, r.w, r.y))); m.look({ col: COL.steel, rough: 0.35, metal: 0.5 }); strip(m, e(r => at(p, y0, r.o, r.w, r.y)), e(r => at(p, y0, r.i, r.v, r.y))); strip(m, e(r => at(p, y0, r.i, r.v, r.y)), e(r => at(p, y0, r.i, -r.v, r.y))); strip(m, e(r => at(p, y0, r.i, -r.v, r.y)), e(r => at(p, y0, r.o, -r.w, r.y))) } m.pop() }
export const pylonSolids = (s: Solids, ctx: Ctx) => { const y0 = ground(ctx)(S.x, S.z); for (const p of PYLONS) for (const d of [2.4, 3.6]) { const q = at(p, y0, d, 0, 0); s.addCircle(q[0], q[2], 1.05, y0 - 1, y0 + (d < 3 ? p.h : 2.4)) } }
