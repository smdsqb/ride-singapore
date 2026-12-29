import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import type { Spec } from './spec'
import { bx, ex, face, LOOK, p3, pipe, q4, wa, wq, type P2 } from './shape'
/** What the rider sees from the saddle: piers in the median, the bellied spine, ribs, the edge beam with its metal fascia, lamps and pipes. Photos: synchrony_raidurg_..._72999 and _16262. */
/** Belly of the spine, half of it from the root of the ribs to the middle. */
const BELLY: P2[] = [[4.25, -8.55], [3.9, -9.25], [3.3, -9.7], [2.4, -10.02], [1.3, -10.23], [0, -10.3]]
/** Underside of a rib from its tip at the edge beam to the belly. */
const RIB: P2[] = [[9.6, -7.92], [8.6, -7.98], [7.6, -8.1], [6.6, -8.3], [5.6, -8.62], [4.8, -9.0], [4.15, -9.45], [3.7, -9.75]]
export const PIER = { l: 2.9, w: 2.0, n: 10, in: 2.6 }
export const pierAt = (S: Spec) => { const n = S.piers ?? PIER.n, e = S.pierIn ?? PIER.in; return Array.from({ length: n }, (_, i) => -S.f.L / 2 + e + i * (S.f.L - 2 * e) / (n - 1)) }
/** One pier: plinth, shaft with bevelled corners, stepped head that reaches out to both sides. */
export function pier(m: Mesher, S: Spec, i: number, s: number) {
  const g = Math.min(S.f.low(s - 1.4, 0), S.f.low(s + 1.4, 0), S.f.low(s, -1), S.f.low(s, 1)) - 0.5, { l, w } = PIER, a = l / 2, b = w / 2, c = 0.12
  m.look(S.pier?.(i) ?? LOOK.grey); m.push().move(0, 0, -s); m.prism([[-b + c, -a], [b - c, -a], [b, -a + c], [b, a - c], [b - c, a], [-b + c, a], [-b, a - c], [-b, -a + c]], g, -11.15, false); m.pop()
  m.look(LOOK.concrete); bx(m, 1, s - a - 0.22, s + a + 0.22, -b - 0.22, b + 0.22, g, g + 1.0, 'b')
  // head: corbel flares out across the road, a block on top, a smaller one further out
  m.look(S.head?.(i) ?? LOOK.grey); for (const k of [1, -1]) { ex(m, k, [[b, -11.15], [2.05, -10.75], [2.05, -10.2]], s - 1.45, s + 1.45); for (const d of [-1, 1] as const) face(m, k, [[0, -11.15], [b, -11.15], [2.05, -10.75], [2.05, -9.9], [0, -9.9]], s + d * 1.45, d)
    ex(m, k, [[2.05, -10.7], [2.75, -10.6], [2.75, -10.0], [2.05, -10.0]], s - 0.75, s + 0.75); for (const d of [-1, 1] as const) face(m, k, [[2.05, -10.7], [2.75, -10.6], [2.75, -10.0], [2.05, -10.0]], s + d * 0.75, d) }
}
export const piers = (S: Spec, from: number, to: number) => (m: Mesher) => { const p = pierAt(S); for (let i = from; i < Math.min(to, p.length); i++) pier(m, S, i, p[i]) }
/** Spine belly with its joints, the slab between the ribs. */
export const spine = (S: Spec) => (m: Mesher) => {
  const H = S.f.L / 2, E = S.ribTo ?? H, N = BELLY.map((p, i) => { const a = BELLY[Math.max(0, i - 1)], b = BELLY[Math.min(BELLY.length - 1, i + 1)], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y); return i === BELLY.length - 1 ? [0, -1] : [-x / l, -y / l] })
  m.look(LOOK.under); const P = pierAt(S).filter(p => p < E - 1), at = [-H, ...P, E]
  for (const k of [1, -1]) for (let i = 0; i + 1 < at.length; i++) { let pa = -1, pb = -1; BELLY.forEach((p, j) => { const n = N[j], A = m.v(k * p[0], p[1], -at[i], k * n[0], n[1], 0, k * p[0], at[i]), B = m.v(k * p[0], p[1], -at[i + 1], k * n[0], n[1], 0, k * p[0], at[i + 1]); if (j) { if (k > 0) m.tri(pa, A, B).tri(pa, B, pb); else m.tri(A, pa, pb).tri(A, pb, B) } pa = A; pb = B }) }
  for (const k of [1, -1]) ex(m, k, [[4.25, -8.55], [4.25, -7.68], [9.6, -7.68]], -H, E)
  for (const d of [-1, 1] as const) for (const k of [1, -1]) face(m, k, [...BELLY].reverse().concat([[4.25, -7.6], [0, -7.6]]), d < 0 ? -H : E, d)
  // edge of the floor slab, closes the slit between the end wall and the ribs
  for (const d of S.ribTo === undefined ? [-1, 1] as const : [-1] as const) wa(m, 1, d * (H - 0.01), d, -10, 10, -7.7, -7.5)
  // joints of the shutter boards, thin and dark
  m.look({ col: 0x4a4641, rough: 1, age: 0 }); const J = S.f.L / Math.round(S.f.L / 2.66); for (let s = -H + J; s < E - 1; s += J) for (const k of [1, -1]) for (let j = 1; j + 1 < BELLY.length; j++) { const p = BELLY[j], q = BELLY[j + 1], e = 0.012; q4(m, k, p3(s - 0.02, q[0], q[1] - e), p3(s + 0.02, q[0], q[1] - e), p3(s + 0.02, p[0], p[1] - e), p3(s - 0.02, p[0], p[1] - e)) }
}
/** Ribs on one side between two places along the station. */
export const ribs = (S: Spec, k: number, part: number, of: number) => (m: Mesher) => {
  const H = S.f.L / 2, P = pierAt(S), at: number[] = [-H + 0.3]; for (let i = 0; i < P.length; i++) { if (i) for (let j = 1; j < 5; j++) at.push(P[i - 1] + (P[i] - P[i - 1]) * j / 5); at.push(P[i]) } at.push(H - 0.3); if (S.ribTo !== undefined) { const keep = at.filter(s => s < S.ribTo! - 0.3); at.length = 0; at.push(...keep) }
  const a = Math.floor(at.length * part / of), b = Math.floor(at.length * (part + 1) / of); m.look(LOOK.under)
  for (let i = a; i < b; i++) { const s = at[i], w = 0.21; ex(m, k, [...RIB].reverse(), s - w, s + w); for (const d of [-1, 1] as const) { for (let j = 0; j + 1 < RIB.length; j++) face(m, k, [[RIB[j + 1][0], RIB[j + 1][1]], [RIB[j][0], RIB[j][1]], [RIB[j][0], -7.68], [RIB[j + 1][0], -7.68]], s + d * w, d) } }
}
/** Edge beam, fascia with a joint every 3 m, drip pipe and the lamps under the box. */
export const fascia = (S: Spec, k: number) => (m: Mesher) => {
  const H = S.f.L / 2; m.look(LOOK.under); ex(m, k, [[9.5, -7.68], [9.5, -8.05], [9.98, -8.05], [9.98, -7.0]], -H, H); m.look(LOOK.trim); ex(m, k, [[9.95, -7.02], [10.2, -7.02], [10.2, -6.52], [10.0, -6.52]], -H, H)
  for (const d of [-1, 1] as const) { m.look(LOOK.trim); face(m, k, [[9.95, -7.02], [10.2, -7.02], [10.2, -6.52], [9.95, -6.52]], d * H, d) }
  m.look(LOOK.rim); ex(m, k, [[10.2, -6.58], [10.23, -6.58], [10.23, -6.49], [10.0, -6.49]], -H, H); const n = Math.round(S.f.L / 2.04); for (let i = 0; i <= n; i++) { const s = -H + 0.05 + (S.f.L - 0.1) * i / n; bx(m, k, s - 0.03, s + 0.03, 9.95, 10.27, -7.12, -6.48, 'i') }
  m.look(LOOK.pvc); pipe(m, k, [[-H + 0.4, 9.4, -8.2], [H - 0.4, 9.4, -8.2]], 0.055, 5)
}
/** Lamps under the box: small flat fittings between the ribs, lit at night. */
export const soffitLamps = (S: Spec) => (m: Mesher) => { const P = pierAt(S); for (let i = 0; i + 1 < P.length; i++) for (const k of [1, -1]) for (const t of [0.3, 0.7]) { if (P[i + 1] > (S.ribTo ?? 1e9)) continue; const s = P[i] + (P[i + 1] - P[i]) * t; m.look({ col: 0xd9dcdc, rough: 0.5, age: 0.2 }); bx(m, k, s - 0.32, s + 0.32, 6.6, 6.95, -7.8, -7.68, 't'); m.look({ col: 0xfff3dc, glow: 0.95, age: 0 }); q4(m, k, p3(s - 0.28, 6.65, -7.81), p3(s + 0.28, 6.65, -7.81), p3(s + 0.28, 6.9, -7.81), p3(s - 0.28, 6.9, -7.81)) } }
/** Louvres behind an opening: slats before a dark room. */
export function slats(m: Mesher, k: number, s0: number, s1: number, h0: number, h1: number, v: number, pitch = 0.13) { m.look(LOOK.dark); wq(m, k, s0, s1, h0, h1, v - 0.16); m.look({ tex: PATTERN.slats, pitch, fill: 0.55, col: 0xbdb9af, rough: 0.8 }, BUCKET.CUT); wq(m, k, s0, s1, h0, h1, v - 0.07, 1e9) }
