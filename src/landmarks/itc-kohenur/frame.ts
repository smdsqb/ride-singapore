import { BUCKET, GLASS, PATTERN, ROOMS, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
/**
 * World metres and world heights; index.ts moves everything to the landmark's origin. The slab is a ring of eight faces with rounded corners.
 * A place on it is (face, d, o, y): d = metres along the face from its first corner, left to right seen from outside, o = metres out of the wall.
 * Both ends of the slab lean outwards by 6 m from the underside to the roof, so the faces grow with the height: `-k` cannot say "k from the end",
 * therefore end(k) and beg(k) do. Where the corners come from: docs/research/landmarks/itc-kohenur.md.
 */
export type P = readonly [number, number]
export const AT: [number, number] = [214, 652]
export const FLOOR = 3.53, S1 = 40.6, WIN = 2.45, UE = 37.6, UW = 42.5, ROOF = 87.3, BAND = 81.95, DECK = 85.1
/** Sill height of storey 1 to 12. */
export const sill = (k: number) => S1 + FLOOR * (k - 1)
export type D = number | { e: number } | { b: number }
export const end = (e = 0): D => ({ e }), beg = (b = 0): D => ({ b })
const leanE = (y: number) => 6.2 * Math.max(0, Math.min(1, (y - UE) / (ROOF - UE))), leanW = (y: number) => 5.6 * Math.max(0, Math.min(1, (y - UW) / (ROOF - UW)))
/** Corners at the underside, round the building with the wall on the left hand: x, z, radius, lean. */
const K: readonly [number, number, number, ((y: number) => number) | 0][] = [[148.6, 682.3, 1.3, leanW], [160, 702.4, 1.3, leanW], [191.5, 663.1, 8, 0], [239.9, 659.7, 12.6, 0], [275, 614.7, 1, leanE], [260.5, 610.9, 3, leanE], [238.8, 639.6, 6, 0], [180.2, 641.3, 2.4, 0]]
export const WE = 0, WS = 1, MS = 2, SE = 3, EE = 4, EN = 5, MN = 6, WN = 7
export const EW = [0, 0, 0]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]], unit = (a: P): P => { const l = Math.hypot(a[0], a[1]); return [a[0] / l, a[1] / l] }
const N = K.length, pt = (i: number): P => [K[(i + N) % N][0], K[(i + N) % N][1]]
const dir = K.map((_, i) => unit(sub(pt(i + 1), pt(i)))), out = dir.map(d => [-d[1], d[0]] as P), len = K.map((_, i) => Math.hypot(...sub(pt(i + 1), pt(i))))
export const LEN = len
interface Arc { t: number; r: number; c: P; a0: number; a1: number; s: number; n: number }
const arcs: Arc[] = K.map((k, i) => { const p = (i + N - 1) % N, a0 = Math.atan2(out[p][1], out[p][0]); let da = Math.atan2(out[i][1], out[i][0]) - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI
  const s = da < 0 ? 1 : -1, t = k[2] * Math.tan(Math.abs(da) / 2), q: P = [k[0] - dir[p][0] * t, k[1] - dir[p][1] * t]
  return { t, r: k[2], c: [q[0] - s * k[2] * out[p][0], q[1] - s * k[2] * out[p][1]], a0, a1: a0 + da, s, n: Math.max(2, Math.ceil(Math.abs(da) * (k[2] > 6 ? 4.6 : 2.6) / 2)) } })
/** How a corner has moved at height y: along the long face it ends. */
const shift = (i: number, y: number): P => { const L = K[i][3]; if (!L) return [0, 0]; const l = L(y), f = i === 1 ? WS : i === 0 ? WN : i === 4 ? SE : EN, s = i === 1 || i === 5 ? -l : l; return [dir[f][0] * s, dir[f][1] * s] }
const slide0 = (f: number, y: number) => { const L = K[f][3]; return L && f !== WE && f !== EE ? L(y) : 0 }, slide1 = (f: number, y: number) => { const L = K[(f + 1) % N][3]; return L && f !== WE && f !== EE ? L(y) : 0 }
export const at = (f: number, d: D, y: number) => typeof d === 'number' ? d : 'e' in d ? len[f] + slide1(f, y) - d.e : d.b - slide0(f, y)
export function pos(f: number, d: D, o: number, y: number): V3 {
  const q = at(f, d, y), lo = -slide0(f, y), hi = len[f] + slide1(f, y), A = arcs[f], B = arcs[(f + 1) % N]
  const arc = (a: Arc, i: number, u: number): V3 => { const g = a.a0 + (a.a1 - a.a0) * u, r = a.s > 0 ? Math.max(0, a.r + o) : o - a.r, w = shift(i, y); return [a.c[0] + Math.cos(g) * r + w[0], y, a.c[1] + Math.sin(g) * r + w[1]] }
  if (q < lo + A.t) return arc(A, f, 0.5 + 0.5 * Math.max(0, (q - lo) / A.t)); if (q > hi - B.t) return arc(B, (f + 1) % N, 0.5 - 0.5 * Math.max(0, (hi - q) / B.t))
  const u = q / len[f], w = f === WE || f === EE ? shift(f, y) : [0, 0], v = f === WE || f === EE ? shift((f + 1) % N, y) : [0, 0]
  return [K[f][0] + dir[f][0] * q + out[f][0] * o + w[0] * (1 - u) + v[0] * u, y, K[f][1] + dir[f][1] * q + out[f][1] * o + w[1] * (1 - u) + v[1] * u]
}
export const dirOf = (f: number) => dir[f], outOf = (f: number) => out[f], cornerOf = (f: number): P => pt(f)
export const tangent0 = (f: number) => arcs[f].t, tangent1 = (f: number) => arcs[(f + 1) % N].t
let coarse = false
/** Fewer steps round the bends, for the model seen from afar. */
export const setCoarse = (c: boolean) => { coarse = c }
/** Places between d0 and d1 where a strip has to bend. */
export function knots(f: number, d0: D, d1: D, y: number): D[] {
  const a = at(f, d0, y), b = at(f, d1, y), k: D[] = [d0], A = arcs[f], B = arcs[(f + 1) % N], n = (q: Arc) => coarse ? (q.r > 6 ? 2 : 1) : q.n, eps = 0.05
  const add = (d: D) => { const q = at(f, d, y); if (q > a + eps && q < b - eps) k.push(d) }
  for (let i = 1; i <= n(A); i++) add(beg(A.t * i / n(A))); for (let i = n(B); i >= 1; i--) add(end(B.t * i / n(B))); k.push(d1); return k
}
/** Strip of wall from (d0, o0, y0) up to (d1, o1, y1), front outwards; level strips (y0 = y1) look up when o1 < o0. uv: metres, or bays and floors for glass. */
export function strip(m: Mesher, f: number, d0: D, d1: D, o0: number, y0: number, o1: number, y1: number, uv?: { bay: number; v0?: number; v1?: number }) {
  const k = knots(f, d0, d1, (y0 + y1) / 2)
  for (let i = 0; i + 1 < k.length; i++) { const a = at(f, k[i], y0), b = at(f, k[i + 1], y0); if (uv) m.quad(pos(f, k[i], o0, y0), pos(f, k[i + 1], o0, y0), pos(f, k[i + 1], o1, y1), pos(f, k[i], o1, y1), a / uv.bay, uv.v0 ?? 0, b / uv.bay, uv.v1 ?? 0.7); else m.quad(pos(f, k[i], o0, y0), pos(f, k[i + 1], o0, y0), pos(f, k[i + 1], o1, y1), pos(f, k[i], o1, y1), a, y0, b, y0 + Math.hypot(y1 - y0, o1 - o0)) }
}
/** Upright face across the wall at d, from o0 out to o1; `right` = seen from the right (its front looks towards larger d). */
export function cheek(m: Mesher, f: number, d: D, o0: number, o1: number, y0: number, y1: number, right: boolean) {
  const a = pos(f, d, right ? o1 : o0, y0), b = pos(f, d, right ? o0 : o1, y0), c = pos(f, d, right ? o0 : o1, y1), e = pos(f, d, right ? o1 : o0, y1); m.quad(a, b, c, e)
}
/** Upright or level bar on a wall: front and both cheeks, optional top and bottom. */
export function slab(m: Mesher, f: number, d0: number, d1: number, o0: number, o1: number, y0: number, y1: number, faces = 'lrtb') {
  strip(m, f, d0, d1, o1, y0, o1, y1); if (faces.includes('l')) cheek(m, f, d0, o0, o1, y0, y1, false); if (faces.includes('r')) cheek(m, f, d1, o0, o1, y0, y1, true)
  if (faces.includes('t')) strip(m, f, d0, d1, o1, y1, o0, y1); if (faces.includes('b')) strip(m, f, d0, d1, o0, y0, o1, y0)
}
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: () => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(); m.pop() }
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Outline of the slab at a height, moved in by `inset`. */
export function ring(y: number, inset = 0): P[] { const r: P[] = []; for (let f = 0; f < N; f++) { const k = knots(f, beg(), end(), y); for (let i = 0; i + 1 < k.length; i++) { const p = pos(f, k[i], -inset, y); r.push([p[0], p[2]]) } } return r }

// ---- looks: hue of the plaster from the photo of 14 October 2018 (median in shade 63, 58, 53, red to blue 1 : 0.84), lightness from the aerial views of 2026 ----
export const plaster = (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: 0xc6b5a1, rough: 0.9, age: 0.3 })
export const plasterIn = (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: 0xb5a592, rough: 0.92, age: 0.25 })
export const fin = (m: Mesher) => m.look({ col: 0x94705a, rough: 0.55, age: 0.25 })
export const white = (m: Mesher) => m.look({ tex: TEX.acp_panel, col: 0xe9e8e2, rough: 0.45, age: 0.3 })
export const steel = (m: Mesher) => m.look({ col: 0xc3c8c8, rough: 0.35, metal: 0.7, age: 0.15 })
export const frame = (m: Mesher) => m.look({ col: 0xd4d9d8, rough: 0.4, metal: 0.3, age: 0.15 })
export const grey = (m: Mesher) => m.look({ tex: TEX.acp_panel, col: 0x9a9e9f, rough: 0.45, metal: 0.3, age: 0.3 })
export const stone = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0xb8ac9b, rough: 0.92, age: 0.5 })
/** Rooms of the hotel: pale green glass, curtains, about half of the lamps on in the evening. */
export const roomGlass = (m: Mesher, seed: number) => m.glass(0x5c6c68, 0.3, 0.42, seed, { rooms: ROOMS.flat, spandrel: 0.2, joints: 0 })
export const teal = (m: Mesher, seed: number, lit = 0.5) => m.glass(0x8fc0b4, 0.35, lit, seed, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 })
export const darkGlass = (m: Mesher, seed: number, lit = 0.6) => m.glass(GLASS.grey[0], 0.45, lit, seed, { rooms: ROOMS.lobby, spandrel: 0.1, joints: 1 })
export const railPane = (m: Mesher) => m.look({ tex: PATTERN.holes, col: 0x9fb2ae, pitch: 0.03, fill: 0.28, rough: 0.2 }, BUCKET.CUT)
