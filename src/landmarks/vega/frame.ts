import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * World metres and world heights (y 0 = 560 m above sea); index.ts moves everything to the origin of its place. Every building here is drawn on a Path:
 *   s = metres along the wall, left to right as one sees it from outside; z = metres in front of the wall (minus: behind it); y = world height.
 * A window band therefore runs round a corner or along the curved side of Vega without a joint.
 */
export type P = readonly [number, number]
export type G = (x: number, z: number) => number
/** One piece of the model: `near` false draws the same thing for far(), flat. */
export type Draw = (m: Mesher, ctx: Ctx, near: boolean) => void
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export class Path {
  /** metres at every corner */ readonly S: number[] = [0]; readonly L: number; private M: P[] = []; readonly p: readonly P[]
  constructor(p: readonly P[], closed = false) {
    const q = closed ? [...p, p[0]] : [...p], n = q.length, d: P[] = []; this.p = q
    for (let i = 0; i + 1 < n; i++) { const L = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]); d.push([(q[i + 1][0] - q[i][0]) / L, (q[i + 1][1] - q[i][1]) / L]); this.S.push(this.S[i] + L) }
    this.L = this.S[n - 1]
    for (let i = 0; i < n; i++) { const a = d[i ? i - 1 : closed ? n - 2 : 0], b = d[i < n - 1 ? i : closed ? 0 : n - 2], x = -(a[1] + b[1]), z = a[0] + b[0], k = 2 / Math.max(0.35, x * x + z * z); this.M.push([x * k, z * k]) }
  }
  at(s: number, z = 0): P { const S = this.S; let i = 0; while (i < S.length - 2 && s > S[i + 1]) i++; const t = (s - S[i]) / (S[i + 1] - S[i]), a = this.p[i], b = this.p[i + 1], A = this.M[i], B = this.M[i + 1]; return [a[0] + A[0] * z + (b[0] + B[0] * z - a[0] - A[0] * z) * t, a[1] + A[1] * z + (b[1] + B[1] * z - a[1] - A[1] * z) * t] }
  /** s0, the corners between, s1 */
  cuts(s0: number, s1: number): number[] { return [s0, ...this.S.filter(s => s > s0 + 0.02 && s < s1 - 0.02), s1] }
  /** heading (degrees) one looks to when standing before the wall and looking away from it */
  face(s: number) { const a = this.at(s - 0.05), b = this.at(s + 0.05); return (Math.atan2(-(b[1] - a[1]), -(b[0] - a[0])) * 180 / Math.PI + 360) % 360 }
}
/** uv of glass: bays along s from `o`, storeys from height `y`. */
export interface UV { bay: number; o?: number; fh: number; y: number }
export function wall(m: Mesher, p: Path, s0: number, s1: number, y0: number, y1: number, z = 0, uv?: UV) {
  if (s1 - s0 < 0.01 || y1 - y0 < 0.01) return; const c = p.cuts(s0, s1), U = (s: number) => uv ? (s - (uv.o ?? 0)) / uv.bay + 1 : s, V = (y: number) => uv ? (y - uv.y) / uv.fh + 1 : y
  for (let i = 0; i + 1 < c.length; i++) { const a = p.at(c[i], z), b = p.at(c[i + 1], z); m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], U(c[i]), V(y0), U(c[i + 1]), V(y1)) }
}
/** Wall whose upper and lower edges change with s. */
export function slope(m: Mesher, p: Path, s0: number, s1: number, lo: (s: number) => number, hi: (s: number) => number, z = 0, n = 1) {
  const c: number[] = []; const k = p.cuts(s0, s1); for (let i = 0; i + 1 < k.length; i++) for (let j = 0; j < n; j++) c.push(k[i] + (k[i + 1] - k[i]) * j / n); c.push(s1)
  for (let i = 0; i + 1 < c.length; i++) { const a = p.at(c[i], z), b = p.at(c[i + 1], z); m.quad([a[0], lo(c[i]), a[1]], [b[0], lo(c[i + 1]), b[1]], [b[0], hi(c[i + 1]), b[1]], [a[0], hi(c[i]), a[1]], c[i], lo(c[i]), c[i + 1], hi(c[i])) }
}
/** Level strip between the planes za (outer) and zb (inner), seen from above, or from below. */
export function shelf(m: Mesher, p: Path, s0: number, s1: number, y: number | ((s: number) => number), za: number, zb: number, up = true) {
  const c = p.cuts(s0, s1), Y = typeof y === 'number' ? () => y : y
  for (let i = 0; i + 1 < c.length; i++) { const a = p.at(c[i], za), b = p.at(c[i + 1], za), d = p.at(c[i + 1], zb), e = p.at(c[i], zb), y0 = Y(c[i]), y1 = Y(c[i + 1]); if (up) m.quad([a[0], y0, a[1]], [b[0], y1, b[1]], [d[0], y1, d[1]], [e[0], y0, e[1]], c[i], 0, c[i + 1], za - zb); else m.quad([e[0], y0, e[1]], [d[0], y1, d[1]], [b[0], y1, b[1]], [a[0], y0, a[1]], c[i], 0, c[i + 1], za - zb) }
}
/** Upright end face at s between the planes za (outer) and zb; it looks along +s, or along -s. */
export function cheek(m: Mesher, p: Path, s: number, y0: number, y1: number, za: number, zb: number, plus: boolean) { const a = p.at(s, za), b = p.at(s, zb); if (plus) m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); else m.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]]) }
/** Bar, ledge, pier or beam on the wall: front at z1, back at z0. Leave out: t top, b bottom, l left end, r right end, n back (always left out unless `back`). */
export function beam(m: Mesher, p: Path, s0: number, s1: number, y0: number, y1: number, z0: number, z1: number, skip = '', back = false) {
  wall(m, p, s0, s1, y0, y1, z1); if (!skip.includes('t')) shelf(m, p, s0, s1, y1, z1, z0); if (!skip.includes('b')) shelf(m, p, s0, s1, y0, z1, z0, false)
  if (!skip.includes('l')) cheek(m, p, s0, y0, y1, z1, z0, false); if (!skip.includes('r')) cheek(m, p, s1, y0, y1, z1, z0, true); if (back) { const a = p.at(s0, z0), b = p.at(s1, z0); m.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]]) }
}
/** s0, s1, y0, y1 */
export type Hole = readonly [number, number, number, number]
/** Wall with real openings: the wall round the holes, and the cheeks, heads and sills `d` deep. The caller sets the look before and draws what lies behind. */
export function pierce(m: Mesher, p: Path, s0: number, s1: number, y0: number, y1: number, holes: readonly Hole[], d: number, z = 0, sills = 48) {
  const ys = [...new Set([y0, y1, ...holes.flatMap(h => [h[2], h[3]])])].filter(y => y >= y0 && y <= y1).sort((a, b) => a - b); let last = '', from = y0, gaps: [number, number][] = []
  const flush = (to: number) => { for (const [a, b] of gaps) wall(m, p, a, b, from, to, z) }
  for (let i = 0; i + 1 < ys.length; i++) {
    const y = (ys[i] + ys[i + 1]) / 2, on = holes.filter(h => h[2] < y && h[3] > y).sort((a, b) => a[0] - b[0]), key = on.map(h => h[0] + ' ' + h[1]).join(); if (i && key === last) continue
    flush(ys[i]); from = ys[i]; last = key; gaps = []; let s = s0; for (const h of on) { if (h[0] > s) gaps.push([s, h[0]]); s = Math.max(s, h[1]) } if (s < s1) gaps.push([s, s1])
  }
  flush(y1)
  if (d > 0) for (const h of holes) { if (h[0] > s0 + 0.01) cheek(m, p, h[0], h[2], h[3], z, z - d, true); if (h[1] < s1 - 0.01) cheek(m, p, h[1], h[2], h[3], z, z - d, false); shelf(m, p, h[0], h[1], h[3], z, z - d, false); if (h[2] < sills && h[2] > y0 + 0.01) shelf(m, p, h[0], h[1], h[2], z, z - d, true) }
}
/** Draws in the frame of the wall at s: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, p: Path, s: number, f: () => void, z = 0) { const a = p.at(s - 0.05), b = p.at(s + 0.05), o = p.at(s, z); m.push().move(o[0], 0, o[1]).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); f(); m.pop() }
/** Ground along a wall: lowest of a few points. */
export const lowest = (g: G, p: Path, s0: number, s1: number, z = 0) => { let y = Infinity; for (let i = 0; i <= 8; i++) { const q = p.at(s0 + (s1 - s0) * i / 8, z); y = Math.min(y, g(q[0], q[1])) } return y }
/** Foot of a wall that follows the ground, `h` high over it, down into the soil. */
export function foot(m: Mesher, p: Path, g: G, s0: number, s1: number, h: number, z = 0.08) { const n = Math.max(1, Math.round((s1 - s0) / 7)); for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n, G0 = (s: number) => g(...p.at(s, z)); slope(m, p, a, b, s => G0(s) - 1.2, s => G0(s) + h, z); shelf(m, p, a, b, s => G0(s) + h, z, 0) } }

// ---------------------------------------------------------------- outlines, left to right seen from outside. Sources: docs/research/landmarks/vega.md, section 3
/** Vega: map way/68875336. The curved east side is the mean of the map's four points and two pictures (0.5 to 1.5 m apart). */
export const VEGA: readonly P[] = [[279.5, 278.5], [263.2, 334.3], [279.8, 361.4], [301.8, 370.6], [306.2, 357.6], [310.8, 343], [314.9, 328.5], [318.7, 314], [322.3, 300], [325.3, 287], [327.5, 275.5], [328.8, 265.3], [305.8, 263.5]]
/** Atria: way/747200716, corrected by the 2023 height raster and four pictures. W, S, E, N corner. */
export const ATRIA: readonly P[] = [[190.5, 306.2], [238.6, 318.9], [253.8, 258.3], [216.3, 243.9]]
/** Capella: way/68875332. From its W corner along the SW front. */
export const CAPELLA: readonly P[] = [[227.9, 224.8], [275.7, 253.5], [295.6, 220.7], [264.4, 202], [269.2, 194], [258.6, 187.7], [253.4, 196.3], [247.4, 192.7]]
/** NCC House: way/68907601. SW, SE, NE, NW. */
export const NCC: readonly P[] = [[460.1, 193.7], [555, 197.9], [555.5, 158.6], [461.8, 179.5]]
/** Sumukhi Orbit: way/356201447. */
export const ORBIT: readonly P[] = [[437.8, 164.3], [453, 158.9], [449.3, 148.5], [452.5, 147.4], [456.8, 159.4], [473, 153.6], [471.1, 148.3], [474.3, 147.1], [477.3, 155.4], [493.4, 149.7], [481.5, 116.8], [462, 123.8], [464.3, 130.1], [458.8, 132.1], [460.2, 135.9], [454.2, 138], [452.2, 132.4], [446.9, 134.3], [445.9, 131.6], [428.3, 137.9]]
