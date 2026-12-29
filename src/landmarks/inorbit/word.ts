// The mall's name as raised letters: round, bold, plain shapes. Proportions scaled from the sign on the lake side.
import type { Mesher } from '../../core/mesh'
type V = [number, number]
/** Length of the word for a capital of height 1. */
export const WORD = 4.156
/** Starts at x, stands on y, front at z + d; h = height of the capital, wide = stretch of the letters along the line. */
export function inorbit(m: Mesher, x: number, y: number, z: number, h: number, d: number, face: number, side: number, glow: number, n = 10, wide = 1) {
  const X = (v: number) => x + v * h * wide, Y = (v: number) => y + v * h, f = z + d, front: V[][] = [], sides: [V, V][] = []
  const rect = (a: number, b: number, c: number, e: number) => { const p: V[] = [[a, b], [c, b], [c, e], [a, e]]; front.push(p); for (let i = 0; i < 4; i++) sides.push([p[i], p[(i + 1) % 4]]) }
  const arc = (cx: number, cy: number, ro: number, so: number, ri: number, si: number, a0: number, a1: number, k = n) => { for (let i = 0; i < k; i++) { const p = a0 + (a1 - a0) * i / k, q = a0 + (a1 - a0) * (i + 1) / k, O = (t: number): V => [cx + Math.cos(t) * ro, cy + Math.sin(t) * so], I = (t: number): V => [cx + Math.cos(t) * ri, cy + Math.sin(t) * si]; front.push([I(p), O(p), O(q), I(q)]); sides.push([O(p), O(q)]); if (ri > 0) sides.push([I(q), I(p)]) } }
  const w = 0.255, xh = 0.713, T = Math.PI * 2, half = Math.max(3, n >> 1)
  rect(0, 0, 0.27, 1)
  rect(0.41, 0, 0.41 + w, xh); arc(0.79, 0.4, 0.276, 0.325, 0.03, 0.115, 0, Math.PI, half); rect(1.066 - w + 0.01, 0, 1.066, 0.4)
  arc(1.5275, xh / 2, 0.3575, 0.372, 0.115, 0.17, 0, T, n * 2)
  rect(2.0, 0, 2.0 + w, xh); arc(2.43, 0.3, 0.27, 0.425, 0.17, 0.2, Math.PI * 0.42, Math.PI * 0.86, half)
  rect(2.557, 0, 2.557 + w - 0.03, 1); arc(2.92, xh / 2, 0.334, 0.372, 0.1, 0.17, 0, T, n * 2)
  rect(3.336, 0, 3.336 + 0.214, xh); arc(3.443, 0.875, 0.125, 0.125, 0, 0, 0, T, n)
  rect(3.72, 0.26, 3.72 + w - 0.02, 0.95); rect(3.607, 0.53, 4.12, xh); arc(3.98, 0.28, 0.26, 0.29, 0.03, 0.09, Math.PI, Math.PI * 1.62, half)
  m.look({ col: face, rough: 0.4, glow, age: 0.15 }); for (const q of front) { const [a, b, c, e] = q.map(p => [X(p[0]), Y(p[1]), f] as const); m.quad(a, b, c, e) }
  if (d > 0.05) { m.look({ col: side, rough: 0.5, age: 0.2, glow: glow * 0.2 }); for (const [a, b] of sides) m.quad([X(a[0]), Y(a[1]), f], [X(a[0]), Y(a[1]), z], [X(b[0]), Y(b[1]), z], [X(b[0]), Y(b[1]), f]) }
}
/** Plain rings round the origin, facing +z, whose colours change from quarter to quarter (right-up, left-up, left-down, right-down), cut off at the border of a panel: edge(a) = distance to it in direction a. Own pattern, not the brand mark. */
export function quarters(m: Mesher, R: number[], col: number[][], edge: (a: number) => number, z: number, glow: number, N = 10) {
  for (let i = 0; i + 1 < R.length; i++) for (let q = 0; q < 4; q++) { m.look({ col: col[i][q], rough: 0.45, glow }); for (let k = 0; k < N; k++) { const a = (q + k / N) * Math.PI / 2, b = (q + (k + 1) / N) * Math.PI / 2, ea = edge(a), eb = edge(b), pt = (t: number, r: number, e: number): [number, number, number] => [Math.cos(t) * Math.min(r, e), Math.sin(t) * Math.min(r, e), z]; if (R[i] >= ea && R[i] >= eb) continue; m.quad(pt(a, R[i], ea), pt(a, R[i + 1], ea), pt(b, R[i + 1], eb), pt(b, R[i], eb)) } }
}
