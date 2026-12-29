import type { Mesher } from '../../core/mesh'
import { serif, serifWidth } from '../knowledge-city/serif'
/** Letters that the shared serif set lacks, in its form (two capitals, and the small letters of "Bhooja" as on the signs): strokes x0 y0 x1 y1 weight on a grid 1 high. Plain lettering, not a copy of a logo. */
const K = 0.17, t = 0.075, bow = (cx: number, cy: number, rx: number, ry: number, n: number, turns = 1) => Array.from({ length: n }, (_, i) => { const p = Math.PI * (0.5 - turns * i / n), q = Math.PI * (0.5 - turns * (i + 1) / n), c = Math.cos((p + q) / 2); return [cx + rx * Math.cos(p), cy + ry * Math.sin(p), cx + rx * Math.cos(q), cy + ry * Math.sin(q), t + (K - t) * c * c] })
const OWN: Record<string, [number, number[][]]> = {
  B: [0.74, [[0.16, 0.03, 0.16, 0.97, K], [0, 0.03, 0.4, 0.04, t], [0, 0.97, 0.36, 0.96, t], [0.2, 0.52, 0.38, 0.52, t], ...bow(0.36, 0.74, 0.21, 0.22, 5), ...bow(0.4, 0.28, 0.25, 0.24, 5)]],
  Y: [0.8, [[0.12, 0.97, 0.4, 0.46, K], [0.67, 0.97, 0.42, 0.46, t], [0.4, 0.03, 0.4, 0.5, K], [0.24, 0.03, 0.56, 0.03, 0.06], [0, 0.97, 0.28, 0.97, 0.06], [0.55, 0.97, 0.79, 0.97, 0.06]]],
  h: [0.64, [[0.15, 0.02, 0.15, 0.97, K], [0, 0.95, 0.15, 0.97, 0.06], [0.02, 0.03, 0.29, 0.03, 0.06], [0.2, 0.5, 0.34, 0.6, t], [0.34, 0.6, 0.46, 0.5, 0.12], [0.47, 0.5, 0.47, 0.03, K], [0.34, 0.03, 0.61, 0.03, 0.06]]],
  o: [0.62, bow(0.31, 0.31, 0.23, 0.28, 10, 2)],
  j: [0.36, [[0.21, -0.08, 0.21, 0.6, K], [0.07, 0.58, 0.21, 0.6, 0.06], [0.21, -0.08, 0.1, -0.24, t], [0.1, -0.24, -0.02, -0.18, 0.1], [0.21, 0.76, 0.21, 0.9, K]]],
  a: [0.6, [[0.41, 0.04, 0.41, 0.48, K], [0.41, 0.48, 0.28, 0.6, t], [0.28, 0.6, 0.1, 0.5, 0.1], [0.41, 0.04, 0.56, 0.03, 0.06], ...bow(0.24, 0.18, 0.15, 0.16, 8, 2)]],
}
const small = (c: string) => c !== c.toUpperCase() ? 0.72 : 1, own = (c: string): [[number, number[][]], number] | null => OWN[c] ? [OWN[c], 1] : OWN[c.toUpperCase()] ? [OWN[c.toUpperCase()], small(c)] : null, wide = (c: string, h: number) => { const g = own(c); return g ? g[0][0] * h * g[1] + 0.05 * h : serifWidth(c, h) }
/** Serif letters on the plane facing +z, centred on x, standing on y. Small letters that are not drawn here become small capitals; `width` spreads the word to a measured length; `sides` off where nobody can see them. */
export function name(m: Mesher, s: string, x: number, y: number, z: number, h: number, depth: number, width = 0, sides = true) {
  let all = 0; for (const c of s) all += wide(c, h); const gap = width ? (width - all) / Math.max(1, s.length - 1) : 0; let cx = x - (all + gap * (s.length - 1)) / 2
  for (const c of s) {
    const w = wide(c, h), f = own(c), g = f?.[0], k = h * (f?.[1] ?? 1); if (!g) serif(m, c, cx + w / 2, y, z, h, depth)
    else for (const [x0, y0, x1, y1, e] of g[1]) { const ax = cx + x0 * k, ay = y + y0 * k, bx = cx + x1 * k, by = y + y1 * k, l = Math.hypot(bx - ax, by - ay) || 1e-3, r = e * k / 2, nx = -(by - ay) / l * r, ny = (bx - ax) / l * r, F = z + depth
      m.quad([ax - nx, ay - ny, F], [bx - nx, by - ny, F], [bx + nx, by + ny, F], [ax + nx, ay + ny, F]); if (sides) m.quad([ax - nx, ay - ny, z], [bx - nx, by - ny, z], [bx - nx, by - ny, F], [ax - nx, ay - ny, F]).quad([bx + nx, by + ny, z], [ax + nx, ay + ny, z], [ax + nx, ay + ny, F], [bx + nx, by + ny, F]) }
    cx += w + gap
  }
}
