// Roman capitals with thick and thin strokes and serifs, for the "CYBER TOWERS" on the beams, and the heavy slab letters of the HOPE sculpture.
import type { Mesher } from '../../core/mesh'
type P = readonly [number, number]
/** A shape between two edges a and b: front and sides, and the back if asked. z0 back, z1 front. `inner` sets the look for the sides along b. */
function strip(m: Mesher, a: readonly P[], b: readonly P[], z0: number, z1: number, back = false, inner?: () => void) {
  const n = a.length; let A = 0; const l = [...a, ...[...b].reverse()]; for (let i = 0, j = l.length - 1; i < l.length; j = i++) A += l[j][0] * l[i][1] - l[i][0] * l[j][1]
  // After this, going up a and down b runs counter-clockwise seen from the front.
  const [p, q] = A > 0 ? [a, b] : [b, a], V = (c: P, z: number) => [c[0], c[1], z] as const
  for (let i = 0; i + 1 < n; i++) { m.quad(V(p[i], z1), V(p[i + 1], z1), V(q[i + 1], z1), V(q[i], z1)); if (back) m.quad(V(q[i], z0), V(q[i + 1], z0), V(p[i + 1], z0), V(p[i], z0)) }
  const side = (c: P, d: P) => { if (Math.hypot(c[0] - d[0], c[1] - d[1]) > 1e-3) m.quad(V(c, z0), V(d, z0), V(d, z1), V(c, z1)) }
  side(p[n - 1], q[n - 1]); side(q[0], p[0]); const up = () => { for (let i = 0; i + 1 < n; i++) side(p[i], p[i + 1]) }, down = () => { for (let i = n - 1; i > 0; i--) side(q[i], q[i - 1]) }
  if (p === a) { up(); inner?.(); down() } else { down(); inner?.(); up() }
}
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)] as const })
type Part = [P[], P[]]
const box = (x0: number, y0: number, x1: number, y1: number): Part => [[[x0, y0], [x0, y1]], [[x1, y0], [x1, y1]]], sl = (x0: number, y0: number, x1: number, y1: number, w: number): Part => [[[x0 - w / 2, y0], [x1 - w / 2, y1]], [[x0 + w / 2, y0], [x1 + w / 2, y1]]]
const bowl = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, T: number, t: number, n = 8): Part => [arc(cx, cy, rx, ry, a0, a1, n), arc(cx, cy, rx - T, ry - t, a0, a1, n)]
const T = 0.2, t = 0.08, S = 0.07
const GLYPH: Record<string, [number, Part[]]> = {
  C: [0.72, [bowl(0.4, 0.5, 0.4, 0.51, 48, 312, T, t, 12), box(0.62, 0.68, 0.7, 0.98), box(0.64, 0.1, 0.7, 0.24)]],
  Y: [0.78, [sl(0.13, 1, 0.42, 0.45, T), sl(0.68, 1, 0.42, 0.45, t * 1.2), box(0.33, 0, 0.5, 0.48), box(0.2, 0, 0.63, S), box(0, 1 - S, 0.31, 1), box(0.54, 1 - S, 0.82, 1)]],
  B: [0.7, [box(0.1, 0, 0.1 + T, 1), box(0, 0, 0.3, S), box(0, 1 - S, 0.3, 1), bowl(0.3, 0.75, 0.31, 0.25, -90, 90, T, t), bowl(0.3, 0.27, 0.38, 0.27, -90, 90, T, t)]],
  E: [0.66, [box(0.1, 0, 0.1 + T, 1), box(0, 0, 0.62, t), box(0, 1 - t, 0.6, 1), box(0.27, 0.49, 0.48, 0.49 + t), box(0.56, t, 0.63, 0.25), box(0.54, 0.77, 0.6, 1 - t), box(0.44, 0.4, 0.49, 0.62)]],
  R: [0.76, [box(0.1, 0, 0.1 + T, 1), box(0, 0, 0.38, S), box(0, 1 - S, 0.3, 1), bowl(0.3, 0.74, 0.33, 0.26, -90, 90, T, t), sl(0.7, 0, 0.36, 0.5, T), box(0.6, 0, 0.82, S)]],
  T: [0.7, [box(0.27, 0, 0.27 + T, 1), box(0.14, 0, 0.57, S), box(0, 1 - t, 0.71, 1), box(0, 0.76, 0.055, 1), box(0.655, 0.76, 0.71, 1)]],
  O: [0.82, [bowl(0.4, 0.5, 0.41, 0.51, 0, 360, T, t, 18)]],
  W: [1.05, [sl(0.14, 1, 0.34, 0, T), sl(0.34, 0, 0.54, 0.95, t * 1.3), sl(0.5, 1, 0.74, 0, T), sl(0.74, 0, 0.95, 1, t * 1.3), box(0, 1 - S, 0.3, 1), box(0.4, 1 - S, 0.62, 1), box(0.83, 1 - S, 1.08, 1)]],
  S: [0.58, [bowl(0.28, 0.74, 0.26, 0.27, 30, 262, 0.12, t, 9), bowl(0.28, 0.27, 0.29, 0.28, 82, -150, 0.14, t, 9), box(0.47, 0.72, 0.53, 0.97), box(0, 0.05, 0.055, 0.3)]],
}
/** A line of capitals centred on x, standing on y; the first letter of each word is `big` times as tall. Returns nothing; look must be set. */
export function serif(m: Mesher, text: string, x: number, y: number, z: number, h: number, width: number, depth: number, big = 1.07) {
  const g = 0.1; let w = 0, first = true; const run = (f: (c: string, x: number, s: number) => void) => { w = 0; first = true; for (const c of text) { if (c === ' ') { w += 0.36; first = true; continue } const s = first ? big : 1; f(c, w, s); w += (GLYPH[c][0] + g) * s; first = false } }
  run(() => {}); const total = w - g, kx = width / total
  run((c, u, s) => { const q = (p: P): P => [x - width / 2 + (u + p[0] * s) * kx, y + p[1] * h * s]; for (const [a, b] of GLYPH[c][1]) strip(m, a.map(q), b.map(q), z, z + depth) })
}
/** The four slab letters of the red sculpture, each in a cell c wide and tall; the O leans. */
export function hope(m: Mesher, c: number, depth: number, red: () => void, blue: () => void) {
  const H: Part[] = [box(0.1, 0, 0.38, 1), box(0.62, 0, 0.9, 1), box(0.38, 0.4, 0.62, 0.6), box(0, 0, 0.1, 0.13), box(0.38, 0, 0.45, 0.13), box(0.55, 0, 0.62, 0.13), box(0.9, 0, 1, 0.13), box(0, 0.87, 0.1, 1), box(0.38, 0.87, 0.45, 1), box(0.55, 0.87, 0.62, 1), box(0.9, 0.87, 1, 1)]
  const O: Part[] = [bowl(0.5, 0.5, 0.5, 0.52, 0, 360, 0.3, 0.13, 20)], Q: Part[] = [box(0.1, 0, 0.4, 1), box(0, 0, 0.1, 0.13), box(0.4, 0, 0.52, 0.13), box(0, 0.87, 0.1, 1), bowl(0.42, 0.68, 0.56, 0.32, -90, 90, 0.3, 0.13, 10)]
  const E: Part[] = [box(0.1, 0, 0.4, 1), box(0, 0, 1, 0.14), box(0, 0.86, 0.96, 1), box(0.4, 0.43, 0.62, 0.57), box(0.8, 0.14, 1, 0.36), box(0.78, 0.66, 0.96, 0.86), box(0.6, 0.34, 0.7, 0.66)]
  const put = (g: Part[], x: number, y: number, lean = 0) => { const s = Math.sin(lean), k = Math.cos(lean), q = (p: P): P => { const a = (p[0] - 0.5) * c, b = (p[1] - 0.5) * c; return [x + a * k + b * s, y + c / 2 - a * s + b * k] }; for (const [a, b] of g) { red(); strip(m, a.map(q), b.map(q), -depth / 2, depth / 2, true, a.length > 2 ? blue : undefined) } }
  put(H, -c * 0.52, c); put(O, c * 0.52, c * 1.02, 0.42); put(Q, -c * 0.52, 0); put(E, c * 0.52, 0)
}
