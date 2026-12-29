import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Everything here is written in world metres and world heights (y 0 = 560 m above sea); index.ts moves it to the landmark's origin.
 * Heights and the line of the podium come from one camera solve over three aerial views against the mapped corners of Tower 2 and the mapped
 * gates (docs/research/landmarks/knowledge-park.md, section C): deck 34.5 +-1.5, roofs 130 and 113.4, podium line +-3 m.
 */
export type P = readonly [number, number]
export type V = [number, number, number]
/** One piece of the model. `near` false: the coarse version for far(). It sets its own looks and frames. */
export type Piece = (m: Mesher, ctx: Ctx, near: boolean) => void
export const AT: [number, number] = [-396, 845]
/** Garden deck on the podium, storey height, storeys over the deck, roofs. */
export const D = 34.5, FH = 4.07, N1 = 19, N2 = 23, ROOF1 = 113.4, ROOF2 = 130
/** Podium front: top of the white band, head and sill of the ribbon of glass, underside. */
export const COPE = 35.5, HEAD = 32.2, SILL = 28.6, SOFFIT = 26.5
/** Pane and fin module of both towers. */
export const PANE = 1.45
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t) }
/** What wheels and feet stand on. */
export const G = (ctx: Ctx, x: number, z: number) => ctx.ground.at(x, z, 60).y

/** A path with the outside on its right hand: points, right-hand normals and metres run at every point. */
export interface Line { p: P[]; n: P[]; s: number[]; L: number; closed: boolean }
export function line(p: P[], closed = false): Line {
  const k = p.length, n: P[] = [], s: number[] = [0], d = (i: number): P => { const a = p[(i + k) % k], b = p[(i + 1 + k) % k], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  for (let i = 0; i < k; i++) {
    const a = closed || i > 0 ? d(i - 1) : d(i), b = closed || i < k - 1 ? d(i) : d(i - 1), x = -(a[1] + b[1]), z = a[0] + b[0], c = (1 + a[0] * b[0] + a[1] * b[1]), l = c > 0.2 ? c : 0.2; n.push([x / l, z / l]) // mitred: an offset keeps its distance from both sides
    if (i) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  }
  return { p, n, s, L: s[k - 1] + (closed ? Math.hypot(p[0][0] - p[k - 1][0], p[0][1] - p[k - 1][1]) : 0), closed }
}
export const off = (l: Line, i: number, o: number): P => { const k = i % l.p.length; return [l.p[k][0] + l.n[k][0] * o, l.p[k][1] + l.n[k][1] * o] }
/** Smooth curve through points (Catmull-Rom), cut into pieces of about `step` metres. */
export function smooth(q: readonly P[], step: number): P[] {
  const o: P[] = [], g = (i: number) => q[clamp(i, 0, q.length - 1)]
  for (let i = 0; i + 1 < q.length; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); for (let k = 0; k < 8; k++) { const t = k / 8, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t); o.push([f(0), f(1)]) } }
  o.push(q[q.length - 1]); return even(o, step)
}
/** The same path in equal pieces. */
export function even(q: readonly P[], step: number): P[] {
  const s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]))
  const L = s[s.length - 1], n = Math.max(1, Math.round(L / step)), o: P[] = []; let k = 0
  for (let i = 0; i <= n; i++) { const v = L * i / n; while (k + 2 < s.length && s[k + 1] < v) k++; const t = (v - s[k]) / (s[k + 1] - s[k] || 1); o.push([lerp(q[k][0], q[k + 1][0], t), lerp(q[k][1], q[k + 1][1], t)]) } return o
}
/** Metres run at the point of a line that lies nearest to q. */
export function sAt(l: Line, q: P): number { let b = 1e9, r = 0; for (let i = 0; i + 1 < l.p.length; i++) { const a = l.p[i], c = l.p[i + 1], x = c[0] - a[0], z = c[1] - a[1], t = clamp(((q[0] - a[0]) * x + (q[1] - a[1]) * z) / (x * x + z * z)), e = Math.hypot(a[0] + x * t - q[0], a[1] + z * t - q[1]); if (e < b) { b = e; r = l.s[i] + Math.hypot(x, z) * t } } return r }

// ---- Tower 1: OpenStreetMap way 1133269186, its four straight sides joined by smooth corners, seen from outside from left to right
const S1: readonly (readonly [P, P])[] = [ // south-west, south-east, north-east and north-west side
  [[-444.5, 791.1], [-418.8, 812.6]], [[-400.9, 808.8], [-382.2, 786.7]], [[-382.6, 768.8], [-406.8, 748.8]], [[-427, 750.2], [-444.2, 769.9]]]
export interface Side { a: number; b: number; kind: 'side' | 'corner'; id: number }
/** Outline in pieces of two panes, and which pieces belong to which side (0 SW, 1 SE, 2 NE, 3 NW) or corner (0 S, 1 E, 2 N, 3 W). */
export const T1 = (() => {
  const p: P[] = [], z: Side[] = []
  for (let i = 0; i < 4; i++) {
    const [a, b] = S1[i], [c, d] = S1[(i + 1) % 4], q = even([a, b], 2.9), k0 = p.length; p.push(...q.slice(0, -1)); z.push({ a: k0, b: p.length, kind: 'side', id: i })
    const u: P = [b[0] - a[0], b[1] - a[1]], v: P = [d[0] - c[0], d[1] - c[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), g = Math.hypot(c[0] - b[0], c[1] - b[1]) * 0.42, e: P = [b[0] + u[0] / lu * g, b[1] + u[1] / lu * g], f: P = [c[0] - v[0] / lv * g, c[1] - v[1] / lv * g], r: P[] = []
    for (let k = 0; k <= 24; k++) { const t = k / 24, w = 1 - t; r.push([w * w * w * b[0] + 3 * w * w * t * e[0] + 3 * w * t * t * f[0] + t * t * t * c[0], w * w * w * b[1] + 3 * w * w * t * e[1] + 3 * w * t * t * f[1] + t * t * t * c[1]]) }
    const k1 = p.length; p.push(...even(r, 2.6).slice(0, -1)); z.push({ a: k1, b: p.length, kind: 'corner', id: i })
  }
  return { l: line(p, true), z }
})()
// ---- Tower 2: way 1133460475. Front from the north corner to the south corner, then the other sides, seen from outside from left to right
export const NC: P = [-320.6, 790.5], SC: P = [-429.8, 919.9]
export const FRONT = line(smooth([NC, [-330.9, 792.1], [-344.8, 795], [-356, 798.2], [-373.8, 808.1], [-385, 818.1], [-398.6, 832.1], [-413.1, 849.5], [-421.5, 864.5], [-428.2, 892.1], [-430.2, 907.4], SC], PANE))
export const REST: readonly P[] = [SC, [-378.3, 926.7], [-368.3, 912.6], [-366.7, 892.4], [-333.8, 853.6], [-311.9, 847.8], [-303.5, 835.7], NC]
export const RING2: P[] = [...FRONT.p.slice(0, -1), ...REST.slice(0, -1)]
// ---- Podium edge, from the north-east corner round the north and west to the south end. Set 2 to 6 m inside the solved line, so that the mapped lanes stay clear.
export const EDGE = line(smooth([[-331, 768.5], [-339, 764.5], [-350.5, 759], [-361, 753], [-372, 748.5], [-387, 744], [-400, 740.2], [-412, 737], [-422, 734.4], [-430, 733.4], [-436.5, 736.8], [-441.5, 741.8], [-448.6, 749.2], [-455.4, 758], [-459.6, 763], [-461.5, 768.5], [-461.4, 774], [-460.6, 779.5], [-459.4, 784.5],
  [-457.6, 789.5], [-456.4, 795.5], [-454.6, 801.5], [-452.6, 807], [-451.5, 815], [-450.4, 823], [-448.8, 830], [-447.6, 838], [-446.5, 845], [-444.7, 853], [-443.5, 860], [-442.4, 867], [-441, 876], [-440, 884], [-439.4, 895], [-439.4, 907], [-438.2, 917], [-436.6, 926.4]], PANE))
/** Metres along EDGE where the parts begin: north side, white wall round the north-west, glazed front, end. */
export const E1 = sAt(EDGE, [-432, 734]), E2 = sAt(EDGE, [-455, 800]), E3 = EDGE.L
/** Level of the plaza: flat on the podium, sloping down to the gates on the north-east road. guess: in reality that road lies about as high as the deck; the game's ground is 4 m lower there. */
export const plaza = (x: number) => D - 4.1 * clamp((x + 352) / 51)
/** Edge of the podium and plaza on the other sides: gate line, north-east, south-east, south. */
export const BACK: readonly P[] = [[-331, 768.5], [-310, 764], [-295, 787], [-290, 795], [-287, 815], [-286, 833], [-289, 850], [-296, 866], [-304, 879], [-309, 884.5], [-319.5, 896.5], [-330.5, 909], [-341, 921], [-352, 929], [-361.4, 934], [-373.6, 937], [-402, 940.5], [-423, 941], [-433.5, 940]]

/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(Math.hypot(B[0] - A[0], B[1] - A[1])); m.pop() }
/** Upright pane from a to b (outside on the right hand) with its own heights at both ends; uv in panes and storeys. */
export function pane(m: Mesher, a: P, b: P, a0: number, a1: number, b0: number, b1: number, u0: number, u1: number, v = (y: number) => (y - D) / FH) {
  const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1, nx = -z / l, nz = x / l, hi = Math.max(a1, b1), w = (q: P, y: number, u: number) => m.v(q[0], y, q[1], nx, 0, nz, u, v(y), hi - y)
  const A = w(a, a0, u0), B = w(b, b0, u1), C = w(b, b1, u1), E = w(a, a1, u0); if (b1 > b0 + 0.001) m.tri(A, B, C); if (a1 > a0 + 0.001) m.tri(A, C, E)
}
/** Ribbon of quads along a line between two edges given as [out, y] for every point; smooth across the line. uv metres. */
export function band(m: Mesher, l: Line, i0: number, i1: number, A: readonly [number, number], B: readonly [number, number], v0 = 0) {
  // seen from outside, A is the lower edge and B the upper one
  const dy = B[1] - A[1], dout = B[0] - A[0], L = Math.hypot(dy, dout) || 1, ny = -dout / L, no = dy / L, hi = Math.max(A[1], B[1]), wall = Math.abs(ny) < 0.35 && L > 0.5; let p = 0, q = 0
  for (let i = i0; i <= i1; i++) { const k = i % l.p.length, n = l.n[k], ln = Math.hypot(n[0], n[1]) || 1, nx = n[0] / ln * no, nz = n[1] / ln * no, a = off(l, i, A[0]), b = off(l, i, B[0]), u = l.s[k] + (i >= l.p.length ? l.L : 0), r = m.v(a[0], A[1], a[1], nx, ny, nz, u, v0, wall ? hi - A[1] : 99), t = m.v(b[0], B[1], b[1], nx, ny, nz, u, v0 + L, wall ? hi - B[1] : 99); if (i > i0) m.tri(p, r, t).tri(p, t, q); p = r; q = t }
}
/** Index of the point of a line nearest to s metres. */
export const idx = (l: Line, s: number) => { let b = 0; for (let i = 1; i < l.s.length; i++) if (Math.abs(l.s[i] - s) < Math.abs(l.s[b] - s)) b = i; return b }
/** Skin of clipped plants. */
export const leaf = (col: number) => ({ tex: 14, tri: true, col, rough: 0.85, age: 0 })
/** Place on a line: point, normal to the outside (length 1), metres run. */
export interface Pt { x: number; z: number; nx: number; nz: number; s: number; /** panes from the start */ u: number }
/** The stretch of a line between two lengths, with every bend in between. On a closed line both may lie outside 0..L. */
export function stretch(l: Line, s0: number, s1: number): Pt[] {
  const k = l.p.length, o: Pt[] = [], seg = l.closed ? k : k - 1, len = (i: number) => (i + 1 < k ? l.s[i + 1] : l.L) - l.s[i]
  const put = (i: number, t: number, s: number, u: number) => { const a = l.p[i], b = l.p[(i + 1) % k], na = l.n[i], nb = l.n[(i + 1) % k], nx = lerp(na[0], nb[0], t), nz = lerp(na[1], nb[1], t), q = Math.hypot(nx, nz) || 1; o.push({ x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), nx: nx / q, nz: nz / q, s, u }) }
  for (let r = s0 < 0 ? -1 : 0; r < 2; r++) for (let i = 0; i < seg; i++) { const a = l.s[i] + r * l.L, L = len(i), b = a + L; if (b < s0 - 1e-6 || a > s1 + 1e-6) continue; if (!l.closed && r) return o
    if (!o.length) put(i, clamp((s0 - a) / L), Math.max(s0, a), i + r * k + clamp((s0 - a) / L)); if (s1 <= b + 1e-6) { put(i, clamp((s1 - a) / L), s1, i + r * k + clamp((s1 - a) / L)); return o } put(i, 1, b, i + r * k + 1) }
  return o
}
/** Chord of a line between two lengths, pushed out by o: for boards and letters. */
export function chord(l: Line, s0: number, s1: number, o = 0): [P, P] { const q = stretch(l, s0, s1), a = q[0], b = q[q.length - 1], x = b.x - a.x, z = b.z - a.z, w = Math.hypot(x, z) || 1; let bulge = 0; for (const p of q) bulge = Math.max(bulge, ((p.x - a.x) * -z + (p.z - a.z) * x) / w); const d = o + bulge; return [[a.x - z / w * d, a.z + x / w * d], [b.x - z / w * d, b.z + x / w * d]] }
/** Upright fin standing out of a wall: front and both cheeks. */
export function fin(m: Mesher, x: number, z: number, nx: number, nz: number, y0: number, y1: number, w = 0.06, d = 0.2) {
  const tx = nz * w / 2, tz = -nx * w / 2, a: P = [x - tx, z - tz], b: P = [x + tx, z + tz], o = (q: P): P => [q[0] + nx * d, q[1] + nz * d], A = o(a), B = o(b), f = (p: P, q: P) => m.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]); f(A, B); f(B, b); f(a, A)
}
/** Sheet through a grid of points with soft normals. First index runs from left to right seen from the front, second upwards. uv in metres. */
export function loft(m: Mesher, G: readonly (readonly V[])[], u0 = 0, soft = true) {
  const n = G.length, k = G[0].length, ids: number[] = [], u: number[] = [u0]; let mid = k >> 1
  for (let i = 1; i < n; i++) u.push(u[i - 1] + Math.hypot(G[i][mid][0] - G[i - 1][mid][0], G[i][mid][2] - G[i - 1][mid][2])); if (!soft) mid = 0
  for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < k; j++) { const p = G[i][j], a = G[Math.max(0, i - 1)][j], b = G[Math.min(n - 1, i + 1)][j], c = G[i][Math.max(0, j - 1)], d = G[i][Math.min(k - 1, j + 1)], ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], fx = d[0] - c[0], fy = d[1] - c[1], fz = d[2] - c[2]
    if (j) v += Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]); ids.push(m.v(p[0], p[1], p[2], ey * fz - ez * fy, ez * fx - ex * fz, ex * fy - ey * fx, u[i], v)) } }
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < k; j++) { const a = i * k + j, b = a + k; m.tri(ids[a], ids[b], ids[b + 1]).tri(ids[a], ids[b + 1], ids[a + 1]) }
}
/** Point of a stretch pushed out by o, at height y. */
export const out = (q: Pt, o: number, y: number): V => [q.x + q.nx * o, y, q.z + q.nz * o]
/** Catmull-Rom through [t, value] pairs. */
export function curve(K: readonly (readonly [number, number])[], t: number) { let i = 0; while (i + 2 < K.length && K[i + 1][0] < t) i++; const g = (j: number) => K[clamp(j, 0, K.length - 1)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], s = clamp((t - b[0]) / (c[0] - b[0])), h = c[0] - b[0], m0 = i ? (c[1] - a[1]) / (c[0] - a[0]) * h : 0, m1 = i + 2 < K.length ? (d[1] - b[1]) / (d[0] - b[0]) * h : 0; return (2 * s ** 3 - 3 * s * s + 1) * b[1] + (s ** 3 - 2 * s * s + s) * m0 + (3 * s * s - 2 * s ** 3) * c[1] + (s ** 3 - s * s) * m1 }
