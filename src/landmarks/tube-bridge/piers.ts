// Five piers: a braced pair at each end of the deck, one in the median. Each is a hollow wall 0.45 m thick across the bridge line with half-round ends, broad at the
// foot, narrower half-way up, broad again where it holds the round of the tube in a saddle. The outer pairs lean towards the road: their feet stand 0.4 m further
// out than their heads. Lean and waist measured on the edges in kv3277305_145 and 146, the roll of the camera taken off; the same lean at both ends and the same waist in kv2070394_7.
import type { Mesher, V3 } from '../../core/mesh'
import { LOOK, RING, type Frame } from './frame'
import { beam, face, rad } from './tube'
type Draw = (m: Mesher, F: Frame) => void
export interface Pier { a: number; /** level of the tips */ top: number; saddle: boolean; /** the median lies this much over the bare ground (src/core/surfaces.ts) */ up?: number; /** the foot stands this far along the deck from the head */ lean: number }
const LEAN = 0.4
export const piers = (F: Frame): Pier[] => [{ a: RING.s, top: 35.64, saddle: true, lean: -LEAN }, { a: RING.s - 2.6, top: 35.84, saddle: false, lean: -LEAN }, { a: RING.m, top: 35.64, saddle: true, up: 0.2, lean: 0 }, { a: F.n, top: 35.64, saddle: true, lean: LEAN }, { a: F.n + 2.6, top: 35.84, saddle: false, lean: LEAN }]
/** Place along the deck at a height of k = 0..1 */
export const along = (c: Pier, k: number) => c.a + c.lean * (1 - k)
/** Half length of the straight part at a height of k = 0..1, half thickness. */
export const half = (k: number) => 0.6 + 0.38 * Math.abs(2 * k - 1) ** 2.2, T = 0.225
const STEEL = { ...LOOK.steel, col: 0x67889a }
export const body = (from: number, to: number): Draw => (m, F) => {
  for (const c of piers(F).slice(from, to)) {
    const g = F.ground(c.a, 0) + (c.up ?? 0), y0 = g - 0.1, H = c.top - y0, Z = (k: number) => -along(c, k), z = -c.a, S = [-1, -0.8, -0.6, -0.3, 0, 0.3, 0.6, 0.8, 1], dip = (t: number) => c.saddle ? Math.abs(t) > 0.79 ? 0 : 0.36 * Math.sqrt(1 - (t / 0.8) ** 2) : 0, rows = [0, 0.2, 0.46, 0.78, 1], top = 4, L = (r: number) => half(rows[r]), P = (t: number, r: number, k: number): V3 => [t * L(r), y0 + H * rows[r] - (r === top ? dip(t) : 0), Z(rows[r]) + k * T]
    m.look(STEEL); for (const k of [-1, 1]) for (let r = 0; r < top; r++) for (let j = 0; j < 8; j++) { const low = r < top - 1; if (low && j % 2) continue; const a = S[j], b = S[low ? j + 2 : j + 1]; face(m, P(a, r, k), P(b, r, k), P(b, r + 1, k), P(a, r + 1, k), [0, 0, k]) }
    for (let j = 0; j < 8; j++) face(m, P(S[j], top, -1), P(S[j + 1], top, -1), P(S[j + 1], top, 1), P(S[j], top, 1), [0, 1, 0])
    m.look(LOOK.steel); for (const s of [-1, 1]) { const e = (r: number, q: number): V3 => [s * (L(r) + Math.cos(q) * T), y0 + H * rows[r], Z(rows[r]) + Math.sin(q) * T]; let pa: number[] = []; for (let i = 0; i <= 8; i++) { const q = -Math.PI / 2 + Math.PI * i / 8, n = [s * Math.cos(q), 0, Math.sin(q)], ids = rows.map((_, r) => { const p = e(r, q); return m.v(p[0], p[1], p[2], n[0], n[1], n[2], q * T, H * rows[r], H * (1 - rows[r])) }); if (i) for (let r = 0; r < top; r++) { if (s > 0) m.tri(pa[r], pa[r + 1], ids[r + 1]).tri(pa[r], ids[r + 1], ids[r]); else m.tri(pa[r], ids[r + 1], pa[r + 1]).tri(pa[r], ids[r], ids[r + 1]) } pa = ids } for (let i = 0; i < 8; i++) { const q = -Math.PI / 2 + Math.PI * i / 8, p = q + Math.PI / 8, o: V3 = [s * L(top), c.top, z]; face(m, e(top, q), e(top, p), o, o, [0, 1, 0]) } }
    // Holes: a triangle 0.58 m wide with its point down, 3.7 to 4.3 m up, and a wide arch at the foot, so that the wall stands on its two ends (kv3277305_145, 146).
    m.look(LOOK.black); for (const k of [-1, 1]) { const N: V3 = [0, 0, k], q = (x: number, y: number): V3 => [x, g + y, Z((g + y - y0) / H) + k * (T + 0.005)]; face(m, q(-0.29, 4.28), q(0.29, 4.28), q(0, 3.74), q(0, 3.74), N); for (let i = 0; i < 8; i++) { const a = Math.PI * i / 8, b = a + Math.PI / 8, u = (w: number) => q(Math.cos(w) * 0.6, 0.02 + Math.sin(w) ** 0.8 * 0.48); face(m, u(a), u(b), q(0, 0.02), q(0, 0.02), N) } }
    // Broken concrete cast round the feet of the half-round ends; lugs that join the ring of the tube.
    m.look(LOOK.concrete); for (const s of [-1, 1]) m.lathe(s * half(0), g - 0.06, Z(0), [[0.64, 0], [0.5, 0.1], [0.28, 0.24], [0.22, 0.25]], 7)
    if (c.saddle) { m.look(LOOK.dark); m.bar([0, 35.6, z - 0.3], [0, 35.6, z + 0.3], 0.24, 0.24, 12, true); m.look(LOOK.steel); for (const s of [-1, 1]) { m.push().move(s * 0.97, c.top - 0.04, z).roll(-s * 30); m.box(0, 0, 0, 0.15, 0.6, 0.3, 'b'); m.bar([-0.075, 0.6, 0], [0.075, 0.6, 0], 0.15, 0.15, 10, true); m.pop() } }
  }
}
export const bracing: Draw = (m, F) => {
  for (const e of [-1, 1]) for (const s of [-0.98, 0.98]) {
    const a = e < 0 ? RING.s : F.n, b = e < 0 ? RING.s - 2.6 : F.n + 2.6, g = F.ground(a, s), L = [g + 0.42, g + 2.88, g + 4.8], H = 35.74 - g, p = (q: number, i: number): V3 => { const k = (L[i] - g) / H; return [s * half(k) / 0.98, L[i], -(a + (b - a) * q + e * LEAN * (1 - k))] }; m.look(LOOK.steel)
    // Three thick level pipes and one cross over the whole height, its middle on the middle pipe.
    for (const i of [0, 1, 2]) m.bar(p(0, i), p(1, i), 0.135, 0.135, 8); for (const i of [0, 2]) for (const q of [0.06, 0.94]) m.bar(p(q, i), p(0.5, 1), 0.075, 0.075, 6)
  }
  m.look(LOOK.deep); for (const e of [-1, 1]) { const a = e < 0 ? RING.s - 2.6 : F.n + 2.6; beam(m, [-1.6, 36.12, -a], [1.6, 36.12, -a], 0.2, 0.3) }
}
/** Close by: weld seams, what is left of bills at eye level. */
export const fine: Draw = (m, F) => {
  piers(F).forEach((c, i) => {
    const g = F.ground(c.a, 0) + (c.up ?? 0), H = c.top - g + 0.1, Z = (y: number) => -along(c, (y + 0.1) / H); m.look({ ...LOOK.steel, col: 0x587786 }); for (const s of [-1, 1]) for (let h = 0.9; h < 5.4; h += 0.9) { const l = half((h + 0.1) / H); for (let j = 0; j < 8; j++) { const q = -Math.PI / 2 + Math.PI * j / 8, p = q + Math.PI / 8, R = T + 0.006, e = (w: number, y: number): V3 => [s * (l + Math.cos(w) * R), g + y, Z(y) + Math.sin(w) * R]; face(m, e(q, h), e(p, h), e(p, h + 0.03), e(q, h + 0.03), [s * Math.cos((q + p) / 2), 0, Math.sin((q + p) / 2)]) } }
    const bill = (s: number, k: number, x: number, y: number, w: number, h: number, col: number) => { m.look({ col, rough: 0.9, age: 0.9 }); const q = (a: number, b: number): V3 => [s * (x + a), g + y + b, Z(y + b) + k * (T + 0.005)]; face(m, q(0, 0.02), q(w, 0), q(w, h - 0.05), q(0.02, h), [0, 0, k]); face(m, q(w * 0.55, -0.07), q(w, 0), q(w * 0.5, 0.012), q(w * 0.5, 0.012), [0, 0, k]) }
    for (const k of [-1, 1]) for (const s of [-1, 1]) { const r = (i * 7 + k * 3 + s + 9) % 5; bill(s, k, 0.1 + r * 0.05, 1.42 + r * 0.05, 0.24, 0.33, 0xdcd8ca); bill(s, k, 0.43, 1.62 - r * 0.04, 0.17, 0.24, [0xcfc3a2, 0xbfc9cc, 0xdccfc2, 0xe3e0d4, 0xc7b58d][r]); if (r > 1) bill(s, k, 0.16, 1.84, 0.3, 0.2, 0xe8e5da) }
    m.look({ col: 0x7d9aa8, rough: 0.7, age: 0.9 }); void rad
  })
}
export const far: Draw = (m, F) => { for (const c of piers(F)) { const g = F.ground(c.a, 0); m.look(LOOK.steel); m.box(0, g - 0.3, -c.a, 2.1, c.top - g + 0.1, 0.42, 'b') } }
