import type { Mesher } from '../../core/mesh'
// Capitals with slab serifs for WELLS FARGO, plain lettering, not a copy of the firm's own. Strokes x0 y0 x1 y1 weight on a grid 1 high.
const K = 0.2, T = 0.09, S = 0.09, foot = (x: number, y: number, w = 0.36): number[] => [x - w / 2, y, x + w / 2, y, S]
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number) => Array.from({ length: n }, (_, i) => { const p = (a0 + (a1 - a0) * i / n) * Math.PI / 180, q = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180, k = Math.abs(Math.cos((p + q) / 2)); return [cx + rx * Math.cos(p), cy + ry * Math.sin(p), cx + rx * Math.cos(q), cy + ry * Math.sin(q), T + (K - T) * k] })
const G: Record<string, [number, number[][]]> = {
  W: [1.12, [[0.16, 0.95, 0.36, 0.05, K], [0.36, 0.05, 0.56, 0.9, T], [0.56, 0.95, 0.76, 0.05, K], [0.76, 0.05, 0.96, 0.95, T], foot(0.16, 0.95, 0.32), foot(0.56, 0.95, 0.28), foot(0.96, 0.95, 0.28)]],
  E: [0.72, [[0.2, 0.05, 0.2, 0.95, K], foot(0.16, 0.05, 0.28), foot(0.16, 0.95, 0.28), [0.2, 0.95, 0.62, 0.95, T], [0.2, 0.05, 0.64, 0.05, T], [0.2, 0.5, 0.48, 0.5, T], [0.62, 0.95, 0.62, 0.74, S], [0.64, 0.05, 0.64, 0.27, S]]],
  L: [0.68, [[0.2, 0.05, 0.2, 0.95, K], foot(0.2, 0.95), foot(0.16, 0.05, 0.28), [0.2, 0.05, 0.6, 0.05, T], [0.6, 0.05, 0.6, 0.28, S]]],
  S: [0.66, [...arc(0.33, 0.73, 0.21, 0.23, 25, 190, 5), [0.14, 0.64, 0.5, 0.36, K], ...arc(0.33, 0.27, 0.22, 0.23, 10, -155, 5), [0.52, 0.76, 0.52, 0.97, S], [0.12, 0.03, 0.12, 0.24, S]]],
  F: [0.68, [[0.2, 0.05, 0.2, 0.95, K], foot(0.2, 0.05), foot(0.16, 0.95, 0.28), [0.2, 0.95, 0.62, 0.95, T], [0.2, 0.5, 0.48, 0.5, T], [0.62, 0.95, 0.62, 0.74, S]]],
  A: [0.92, [[0.14, 0.05, 0.45, 0.95, T], [0.45, 0.95, 0.78, 0.05, K], [0.24, 0.32, 0.66, 0.32, T], foot(0.14, 0.05, 0.26), foot(0.78, 0.05, 0.3)]],
  R: [0.84, [[0.2, 0.05, 0.2, 0.95, K], foot(0.2, 0.05), foot(0.16, 0.95, 0.28), [0.2, 0.95, 0.42, 0.95, T], [0.2, 0.49, 0.42, 0.49, T], ...arc(0.42, 0.72, 0.21, 0.23, 90, -90, 6), [0.42, 0.49, 0.72, 0.05, K], foot(0.76, 0.05, 0.18)]],
  G: [0.88, [...arc(0.46, 0.5, 0.33, 0.45, 40, 330, 11), [0.74, 0.1, 0.74, 0.42, K * 0.8], foot(0.74, 0.42, 0.28), [0.72, 0.76, 0.72, 0.96, S]]], O: [0.92, arc(0.46, 0.5, 0.33, 0.45, 0, 360, 12)], ' ': [0.42, []],
}
export const serifWidth = (s: string, h: number) => [...s].reduce((w, c) => w + ((G[c]?.[0] ?? 0.3) + 0.04) * h, -0.04 * h)
/** Letters on the plane z, centred on x, standing on y; faces only, they hang high. */
export function serif(m: Mesher, s: string, x: number, y: number, z: number, h: number) {
  let cx = x - serifWidth(s, h) / 2
  for (const c of s) { const g = G[c]; if (!g) continue
    for (const [x0, y0, x1, y1, w] of g[1]) { const l = Math.hypot(x1 - x0, y1 - y0) || 1e-3, nx = -(y1 - y0) / l * w * h / 2, ny = (x1 - x0) / l * w * h / 2, a = cx + x0 * h, b = y + y0 * h, d = cx + x1 * h, e = y + y1 * h; m.quad([a - nx, b - ny, z], [d - nx, e - ny, z], [d + nx, e + ny, z], [a + nx, b + ny, z]) }
    cx += (g[0] + 0.04) * h }
}
