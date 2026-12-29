// Capitals of the two Social signs, cut like a stencil: strokes a fifth of the height wide, round outer corners, narrow gaps where the sheet holds together,
// flat fronts on dark sides. Shapes and widths measured letter by letter on mindspace_hyderabad_telangana.jpg (name wall) and photo 28923 (Social Rocks: R, O, K).
import type { Look, Mesher } from '../../core/mesh'
import type { P } from './kit'
/** A piece is a stroke along bends (`s`) or a closed outline, counter-clockwise (`p`). Units: cap height. */
type Piece = { s: readonly P[] } | { p: readonly P[] }
const box = (a: number, b: number, c: number, d: number): Piece => ({ p: [[a, b], [c, b], [c, d], [a, d]] }), T = 0.1, STEM = box(0, 0, 0.2, 1), HALF: Piece = { s: [[0.295, 0.9], [0.1, 0.9], [0.1, 0.1], [0.295, 0.1]] }
export const GLYPH: Record<string, readonly [number, ...Piece[]]> = {
  I: [0.2, STEM], C: [0.63, HALF, { s: [[0.53, 0.73], [0.53, 0.9], [0.335, 0.9]] }, { s: [[0.335, 0.1], [0.53, 0.1], [0.53, 0.3]] }],
  S: [0.63, { s: [[0.295, 0.9], [0.1, 0.9], [0.1, 0.61], [0.295, 0.5]] }, { s: [[0.335, 0.1], [0.53, 0.1], [0.53, 0.37], [0.335, 0.48]] }, { s: [[0.53, 0.73], [0.53, 0.9], [0.335, 0.9]] }, { s: [[0.1, 0.3], [0.1, 0.1], [0.295, 0.1]] }],
  D: [0.645, STEM, { s: [[0.24, 0.1], [0.545, 0.1], [0.545, 0.9], [0.24, 0.9]] }], P: [0.62, STEM, { s: [[0.24, 0.52], [0.52, 0.52], [0.52, 0.9], [0.24, 0.9]] }],
  R: [0.64, STEM, { s: [[0.24, 0.52], [0.52, 0.52], [0.52, 0.9], [0.24, 0.9]] }, { s: [[0.54, 0], [0.54, 0.42]] }],
  E: [0.63, STEM, box(0.24, 0.8, 0.63, 1), box(0.24, 0.41, 0.55, 0.6), box(0.24, 0, 0.64, 0.2)], L: [0.6, box(0, 0.2, 0.2, 1), box(0, 0, 0.6, 0.2)],
  A: [0.6, { p: [[0, 0], [0.17, 0], [0.245, 0.5], [0.185, 0.76], [0.15, 0.76]] }, { p: [[0.187, 0.11], [0.343, 0.11], [0.3, 0.29], [0.213, 0.29]] }, { p: [[0.41, 0], [0.6, 0], [0.34, 1], [0.17, 1]] }],
  M: [0.72, { p: [[0, 0], [0.19, 0], [0.19, 0.2], [0, 0.62]] }, { p: [[0, 0.76], [0.31, 0], [0.38, 0], [0.38, 0.45], [0.13, 1], [0, 1]] }, { p: [[0.38, 0], [0.48, 0.27], [0.48, 0.68], [0.38, 0.45]] }, { p: [[0.52, 0], [0.72, 0], [0.72, 1], [0.6, 1], [0.52, 0.84]] }],
  N: [0.68, { p: [[0, 0], [0.2, 0], [0.2, 0.42], [0, 0.7]] }, { p: [[0, 0.8], [0.52, 0], [0.68, 0], [0.68, 0.2], [0.12, 1], [0, 1]] }, { p: [[0.48, 0.56], [0.68, 0.27], [0.68, 1], [0.48, 1]] }],
  O: [0.63, HALF, { s: [[0.335, 0.1], [0.53, 0.1], [0.53, 0.9], [0.335, 0.9]] }], K: [0.66, STEM, { p: [[0.24, 0.36], [0.41, 0.5], [0.66, 1], [0.45, 1], [0.24, 0.58]] }, { p: [[0.32, 0.37], [0.47, 0], [0.69, 0], [0.45, 0.5]] }],
  /** the wide O of the brand: two brackets, open in the middle */ '@': [0.99, { s: [[0.27, 0.9], [0.1, 0.9], [0.1, 0.1], [0.27, 0.1]] }, { s: [[0.72, 0.1], [0.89, 0.1], [0.89, 0.9], [0.72, 0.9]] }],
  5: [0.6, { s: [[0.54, 0.9], [0.1, 0.9], [0.1, 0.58], [0.5, 0.58], [0.5, 0.1], [0.04, 0.1]] }], 0: [0.6, { s: [[0.3, 0.9], [0.1, 0.9], [0.1, 0.1], [0.3, 0.1]] }, { s: [[0.3, 0.1], [0.5, 0.1], [0.5, 0.9], [0.3, 0.9]] }],
  8: [0.6, { s: [[0.3, 0.9], [0.1, 0.9], [0.1, 0.1], [0.3, 0.1]] }, { s: [[0.3, 0.1], [0.5, 0.1], [0.5, 0.9], [0.3, 0.9]] }, box(0.19, 0.42, 0.41, 0.6)], 1: [0.5, box(0.2, 0, 0.4, 1), { p: [[0.04, 0.66], [0.2, 0.74], [0.2, 1], [0.04, 0.86]] }],
}
/** Capitals of the gate mark: upright strokes 0.15 wide before they are drawn out to their real width (WIDE, in cap heights, measured letter by letter on mindspace_hyderabad.jpg), slanted by 0.3. */
const PLAIN: Record<string, readonly [number, ...Piece[]]> = {
  M: [0.8, box(0, 0, 0.15, 1), box(0.65, 0, 0.8, 1), { p: [[0.33, 0.1], [0.4, 0.1], [0.4, 0.42], [0.2, 1], [0.04, 1]] }, { p: [[0.4, 0.1], [0.47, 0.1], [0.76, 1], [0.6, 1], [0.4, 0.42]] }], I: [0.15, box(0, 0, 0.15, 1)],
  N: [0.75, box(0, 0, 0.15, 1), box(0.6, 0, 0.75, 1), { p: [[0.56, 0], [0.75, 0], [0.19, 1], [0, 1]] }], D: [0.72, box(0, 0, 0.15, 1), { s: [[0.15, 0.1], [0.62, 0.1], [0.62, 0.9], [0.15, 0.9]] }],
  S: [0.72, { s: [[0.68, 0.9], [0.1, 0.9], [0.1, 0.52], [0.62, 0.48], [0.62, 0.1], [0.03, 0.1]] }], P: [0.68, box(0, 0, 0.15, 1), { s: [[0.15, 0.4], [0.58, 0.4], [0.58, 0.9], [0.15, 0.9]] }], C: [0.7, { s: [[0.6, 0.68], [0.6, 0.9], [0.1, 0.9], [0.1, 0.1], [0.6, 0.1], [0.6, 0.34]] }],
  A: [0.8, { p: [[0, 0], [0.18, 0], [0.5, 1], [0.31, 1]] }, { p: [[0.62, 0], [0.8, 0], [0.5, 1], [0.31, 1]] }, box(0.2, 0.2, 0.6, 0.38)], E: [0.7, box(0, 0, 0.15, 1), box(0.15, 0.8, 0.7, 1), box(0.15, 0.41, 0.66, 0.59), box(0.15, 0, 0.7, 0.2)],
}, WIDE: Record<string, number> = { M: 1.7, I: 0.33, N: 1.38, D: 1.2, S: 1.14, P: 0.98, A: 1.36, C: 1.18, E: 1.02 }
/** Slanted word of the gate mark with its lower left corner at x, y; returns where it ends. */
export function slanted(m: Mesher, s: string, x: number, y: number, z: number, h: number, d: number, front: Look, side: Look) { for (const c of s) { stencil(m, c, x, y, z, h, d, front, side, 5, PLAIN[c], WIDE[c] / PLAIN[c][0], 0.3); x += (WIDE[c] + 0.12) * h } return x }
export const stencilWidth = (c: string) => GLYPH[c]?.[0] ?? 0
/** Bends rounded on the middle line with radius 0.14 (0.24 outside, 0.04 inside, as on the photos). */
const rounded = (s: readonly P[], n: number): P[] => s.flatMap((p, i): P[] => {
  const e = s.length - 1; if (!i || i === e) return [p]; const a = s[i - 1], b = s[i + 1], u = Math.hypot(a[0] - p[0], a[1] - p[1]), v = Math.hypot(b[0] - p[0], b[1] - p[1]), A: P = [(a[0] - p[0]) / u, (a[1] - p[1]) / u], B: P = [(b[0] - p[0]) / v, (b[1] - p[1]) / v]
  const half = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1]))) / 2, t = Math.min(0.14 / Math.tan(half), u * (i === 1 ? 0.92 : 0.5), v * (i === e - 1 ? 0.92 : 0.5)), r = t * Math.tan(half), c = r / Math.sin(half), x = A[0] + B[0], y = A[1] + B[1], l = Math.hypot(x, y), C: P = [p[0] + x / l * c, p[1] + y / l * c]
  const w0 = Math.atan2(p[1] + A[1] * t - C[1], p[0] + A[0] * t - C[0]); let w = Math.atan2(p[1] + B[1] * t - C[1], p[0] + B[0] * t - C[0]) - w0; if (w > Math.PI) w -= 2 * Math.PI; if (w < -Math.PI) w += 2 * Math.PI; const k = Math.max(1, Math.round(n * Math.abs(w) / 1.5708)); return Array.from({ length: k + 1 }, (_, q): P => [C[0] + r * Math.cos(w0 + w * q / k), C[1] + r * Math.sin(w0 + w * q / k)])
})
/** Both edges of a stroke; ends are cut upright or level, as in the photos. */
const edges = (s: readonly P[]): [P[], P[]] => { const R: P[] = [], L: P[] = []; s.forEach((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], d = (q: P, r: P): P => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[0] - q[0]) / l, (r[1] - q[1]) / l] }, u = i ? d(a, p) : d(p, b), v = i < s.length - 1 ? d(p, b) : u, x = u[0] + v[0], y = u[1] + v[1], l = Math.hypot(x, y), t: P = [x / l, y / l], c = T / Math.max(0.5, t[0] * u[0] + t[1] * u[1]), end = i === 0 || i === s.length - 1
  for (const [o, out] of [[1, L], [-1, R]] as const) { let q: P = [p[0] - t[1] * c * o, p[1] + t[0] * c * o]; if (end) { if (Math.abs(t[0]) > 0.3) q = [p[0], q[1] + (p[0] - q[0]) * t[1] / t[0]]; else q = [q[0] + (p[1] - q[1]) * t[0] / t[1], p[1]] } out.push(q) } }); return [R, L] }
/** One letter with its lower left corner at x, y, cap height h, front at z + d. Sides are drawn in their own look. */
export function stencil(m: Mesher, c: string, x: number, y: number, z: number, h: number, d: number, front: Look, side: Look, steps = 7, g = GLYPH[c], wide = 1, slant = 0) {
  if (!g) return; const X = (p: P) => x + (p[0] * wide + p[1] * slant) * h, Y = (p: P) => y + p[1] * h, f = z + d, wall = (o: readonly P[]) => { m.look(side); for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; m.quad([X(a), Y(a), z], [X(b), Y(b), z], [X(b), Y(b), f], [X(a), Y(a), f]) } }
  for (const q of g.slice(1) as Piece[]) if ('p' in q) { wall(q.p); m.look(front); const id = q.p.map(p => m.v(X(p), Y(p), f, 0, 0, 1, p[0], p[1])); for (let i = 1; i + 1 < id.length; i++) m.tri(id[0], id[i], id[i + 1]) } else { const [R, L] = edges(rounded(q.s, steps)); wall([...R, ...[...L].reverse()]); m.look(front); const r = R.map(p => m.v(X(p), Y(p), f, 0, 0, 1, p[0], p[1])), l = L.map(p => m.v(X(p), Y(p), f, 0, 0, 1, p[0], p[1])); for (let i = 0; i + 1 < r.length; i++) m.tri(r[i], r[i + 1], l[i + 1]).tri(r[i], l[i + 1], l[i]) }
}
