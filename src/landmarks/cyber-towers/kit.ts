// Shared numbers and small builders for Cyber Towers. Origin: drum centre. Heights in this model are above the podium floor (dossier, section 3).
import type { Mesher, V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
export type P2 = readonly [number, number]
/** Podium floor above the ground at the drum centre. In reality the road lies 2.4 to 4 m above the podium; our terrain is flat here, so the podium stands on it. */
export const POD = 0.7
export const R = 44.9, RL = 46.4, FH = 3.62, SILL = 7.15, WIN = 1.25, FOOT = 6.1, SKIRT = 4.7, TOP = 44, /** underside of the white ledge under the parapet */ LEDGE = 42.5, ROOF = 43.2, BAY = 64.6 / 16, AX = 56.5
/** Middle heading of the four lattice panels: N, NW, S, E. Each reaches 32.3 degrees to both sides. */
export const PANELS = [1.1, -68.1, 181.1, 111.9] as const
/** The two slots in a frame that looks along the axis: g glass plane, hw half width there, o mouth, ow half width there (OSM corners).
 * The beam reaches from bk behind the glass plane to d in front of it, y0 to y1; bul is how far the glass swells out in the middle. NE beam: the road camera of 52853 and the aerial 27 agree within 0.4 m on one place only (front 1.35 m ahead of the glass plane, 40.1 to 45.3, 22 m wide). */
export const SLOTS = [{ h: AX, g: 28.76, hw: 10.2, o: 44.2, ow: 15.75, ne: true, d: 1.35, bk: 1.6, y0: 40.1, y1: 45.3, bul: 0.9 }, { h: AX + 180, g: 29.7, hw: 10, o: 43.3, ow: 15.15, ne: false, d: 2.35, bk: 0.9, y0: 39.9, y1: 45.2, bul: 1.5 }] as const
/** The two half-drums: heading of the slot corner at each end. */
export const HALVES = [[-104, 37], [76.4, 217.4]] as const
/** Stone cladding everywhere: small slabs in stretcher bond of about 0.5 x 0.25 m (granite cladding, whose joints lie 0.6 x 0.9 m apart, scaled to that size); the bare slot walls carry more rain streaks.
 * Colour: in the sunlit photo of November 2025 (34390) the stone has 0.82 / 0.55 / 0.42 of the light of the white lattice beside it (red, green, blue, linear) and the silver beam 0.64 / 0.76 / 0.93.
 * Those ratios are kept. The white itself is weathered paint of 0.39 / 0.38 / 0.36: with 0.56 stone and lattice ran together near white in our sun. */
export const STONE = { tex: TEX.granite_clad, col: 0x9a7e6c, rough: 1, age: 0.85 }, SLABS = { tex: TEX.granite_clad, col: 0x9a7e6c, rough: 1, age: 0.45 }, US = 1.2, VS = 3.6, WHITE = { tex: TEX.plaster_stained, col: 0xa8a5a1, rough: 0.85, age: 0.35 }, PERG = { tex: TEX.plaster_stained, col: 0xa6a4a1, rough: 0.9, age: 0.95 }
const D = Math.PI / 180
export const pt = (r: number, h: number): P2 => [r * Math.sin(h * D), -r * Math.cos(h * D)]
export const p3 = (r: number, h: number, y: number): V3 => [r * Math.sin(h * D), y, -r * Math.cos(h * D)]
/** Upright band on a circle from heading h0 to h1, seen from outside (or inside). */
export function ring(m: Mesher, r: number, h0: number, h1: number, y0: number, y1: number, n: number, out = true, us = 1, vs = 1) {
  const k = (h1 - h0) / n, s = r * k * D * us; for (let i = 0; i < n; i++) { const a = h0 + i * k, b = a + k; if (out) m.quad(p3(r, b, y0), p3(r, a, y0), p3(r, a, y1), p3(r, b, y1), -(i + 1) * s, y0 * vs, -i * s, y1 * vs); else m.quad(p3(r, a, y0), p3(r, b, y0), p3(r, b, y1), p3(r, a, y1), i * s, y0, (i + 1) * s, y1) }
}
/** Level band between two radii, facing up or down. */
export function flat(m: Mesher, r0: number, r1: number, h0: number, h1: number, y: number, n: number, up = true) {
  const k = (h1 - h0) / n; for (let i = 0; i < n; i++) { const a = h0 + i * k, b = a + k; if (up) m.quad(p3(r1, b, y), p3(r1, a, y), p3(r0, a, y), p3(r0, b, y)); else m.quad(p3(r1, a, y), p3(r1, b, y), p3(r0, b, y), p3(r0, a, y)) }
}
/** Curved beam: outer, inner, top and bottom faces. */
export function hoop(m: Mesher, r0: number, r1: number, h0: number, h1: number, y0: number, y1: number, n: number) { ring(m, r1, h0, h1, y0, y1, n); ring(m, r0, h0, h1, y0, y1, n, false); flat(m, r0, r1, h0, h1, y1, n); flat(m, r0, r1, h0, h1, y0, n, false) }
/** Square bar from A to B: w across, d along `o` (unit, points outwards). */
export function strut(m: Mesher, A: V3, B: V3, w: number, d: number, o: V3, back = true) {
  let x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2]; const l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l
  let s0 = y * o[2] - z * o[1], s1 = z * o[0] - x * o[2], s2 = x * o[1] - y * o[0]; const k = w / 2 / Math.hypot(s0, s1, s2); s0 *= k; s1 *= k; s2 *= k; const e = d / 2
  const c = (p: V3, s: number, t: number): V3 => [p[0] + s * s0 + t * e * o[0], p[1] + s * s1 + t * e * o[1], p[2] + s * s2 + t * e * o[2]]
  m.quad(c(A, -1, 1), c(A, 1, 1), c(B, 1, 1), c(B, -1, 1)).quad(c(A, 1, 1), c(A, 1, -1), c(B, 1, -1), c(B, 1, 1)).quad(c(A, -1, -1), c(A, -1, 1), c(B, -1, 1), c(B, -1, -1)); if (back) m.quad(c(A, 1, -1), c(A, -1, -1), c(B, -1, -1), c(B, 1, -1))
}
/** Inner edge of the footpath round the plot, metres from the drum centre by heading (read from the baked surface raster every 5 degrees). */
const EDGE = [93.8, 87.8, 82.8, 79, 76, 74, 70, 69, 69, 70.3, 74.3, 76.8, 76.8, 76.5, 75.8, 75.8, 74.8, 74.3, 73.5, 72, 69, 67.5, 66.3, 65.5, 65, 65.5, 66, 67, 69, 71.3, 73.8, 76.5, 80.3, 84.3, 89.8, 97, 105.8, 117.3]
export const edge = (h: number) => { const t = Math.max(0, Math.min(EDGE.length - 1.001, (h + 75) / 5)), i = t | 0; return EDGE[i] + (EDGE[i + 1] - EDGE[i]) * (t - i) }
/** Copies everything in `s` into `m`, turned clockwise by each heading and raised by y. The quadrants of the drum are equal, so one is built and three are copied. */
export function spin(m: Mesher, s: Mesher, degs: readonly number[], y: number, seeds?: readonly number[]) {
  for (let k = 0; k < 3; k++) { const a = s.b[k], b = m.b[k]; if (!a.ni) continue
    const nv = b.nv + a.nv * degs.length, ni = b.ni + a.ni * degs.length; if (nv * 3 > b.pos.length) { const f = new Float32Array(nv * 4); f.set(b.pos.subarray(0, b.nv * 3)); b.pos = f; const t = new Int8Array(Math.ceil(nv * 64 / 3)); t.set(b.att.subarray(0, b.nv * 16)); b.att = t } if (ni > b.idx.length) { const i = new Uint32Array(Math.ceil(ni * 1.3)); i.set(b.idx.subarray(0, b.ni)); b.idx = i }
    degs.forEach((deg, q) => { const c = Math.cos(deg * D), n = Math.sin(deg * D), P = b.pos, A = b.att, B = b.box, v0 = b.nv; A.set(a.att.subarray(0, a.nv * 16), v0 * 16)
      for (let i = 0; i < a.nv; i++) { const x = a.pos[i * 3], z = a.pos[i * 3 + 2], o = v0 + i, X = x * c - z * n, Y = a.pos[i * 3 + 1] + y, Z = x * n + z * c, e = i * 16, u = a.att[e], w = a.att[e + 2]; P[o * 3] = X; P[o * 3 + 1] = Y; P[o * 3 + 2] = Z; A[o * 16] = Math.round(u * c - w * n); A[o * 16 + 2] = Math.round(u * n + w * c); if (k === 1 && seeds) A[o * 16 + 14] = seeds[q] % 255 - 127; if (X < B[0]) B[0] = X; if (Y < B[1]) B[1] = Y; if (Z < B[2]) B[2] = Z; if (X > B[3]) B[3] = X; if (Y > B[4]) B[4] = Y; if (Z > B[5]) B[5] = Z }
      for (let i = 0; i < a.ni; i++) b.idx[b.ni + i] = a.idx[i] + v0; b.nv += a.nv; b.ni += a.ni }) }
}

/** A stone wall whose colour drifts by a twentieth from slab group to slab group (colours do not blend across a triangle), mostly in upright streaks, and turns mossy towards the top (52853, 34390). `at(i, j)` gives point, uv and metres below the top. */
export function mottled(m: Mesher, nu: number, nv: number, at: (u: number, v: number) => { p: V3; u: number; v: number; top: number }, n: V3, flip: boolean, seed: number) {
  const h = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s) }, ids: number[] = [], c = [STONE.col >> 16 & 255, STONE.col >> 8 & 255, STONE.col & 255]
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const q = at(i / nu, j / nv), k = 1.03 - 0.055 * h(i, 9) - 0.055 * h(i + 31, j), moss = Math.max(0, j / nv - 0.45) * 0.3 * h(i >> 1, (j >> 1) + 50), t = (v: number, w: number) => Math.max(0, Math.min(255, Math.round((v + (w - v) * moss) * k)))
    m.look({ ...STONE, col: t(c[0], 0x73) << 16 | t(c[1], 0x69) << 8 | t(c[2], 0x55) }); ids.push(m.v(q.p[0], q.p[1], q.p[2], n[0], n[1], n[2], q.u, q.v, q.top)) }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = ids[j * (nu + 1) + i], b = a - 0 + 1, d = ids[(j + 1) * (nu + 1) + i], e = d + 1; if (flip) m.tri(b, a, d).tri(b, d, e); else m.tri(a, b, e).tri(a, e, d) }
  m.look(STONE)
}
