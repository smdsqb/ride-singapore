import type { Mesher } from '../../core/mesh'
// Capitals with serifs for the parapet sign: strokes x0 y0 x1 y1 weight on a grid 1 high; upright strokes thick, level ones thin. Plain lettering, not a copy of the house logo.
const K = 0.17, t = 0.075, f = (x: number, y: number, w = 0.36): number[] => [x - w / 2, y, x + w / 2, y, 0.06]
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number) => { const o: number[][] = []; for (let i = 0; i < n; i++) { const p = (a0 + (a1 - a0) * i / n) * Math.PI / 180, q = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180, m = Math.abs(Math.cos((p + q) / 2)); o.push([cx + rx * Math.cos(p), cy + ry * Math.sin(p), cx + rx * Math.cos(q), cy + ry * Math.sin(q), t + (K - t) * m * m]) } return o }
const G: Record<string, [number, number[][]]> = {
  I: [0.38, [[0.19, 0.03, 0.19, 0.97, K], f(0.19, 0.03), f(0.19, 0.97)]], T: [0.72, [[0.36, 0.03, 0.36, 0.97, K], f(0.36, 0.03), [0.08, 0.96, 0.64, 0.96, t], [0.07, 0.8, 0.08, 0.97, 0.06], [0.64, 0.97, 0.65, 0.8, 0.06]]],
  C: [0.8, [...arc(0.46, 0.5, 0.38, 0.47, 48, 312, 11), [0.72, 0.82, 0.74, 0.98, 0.06], [0.72, 0.18, 0.75, 0.05, 0.06]]], K: [0.84, [[0.18, 0.03, 0.18, 0.97, K], f(0.18, 0.03), f(0.18, 0.97), [0.24, 0.44, 0.66, 0.96, t], [0.36, 0.58, 0.72, 0.03, K], f(0.66, 0.97, 0.26), f(0.74, 0.03, 0.26)]],
  O: [0.92, arc(0.46, 0.5, 0.37, 0.47, 0, 360, 14)], H: [0.9, [[0.18, 0.03, 0.18, 0.97, K], [0.72, 0.03, 0.72, 0.97, K], [0.2, 0.52, 0.7, 0.52, t], f(0.18, 0.03), f(0.18, 0.97), f(0.72, 0.03), f(0.72, 0.97)]],
  E: [0.68, [[0.18, 0.03, 0.18, 0.97, K], f(0.14, 0.03, 0.26), f(0.14, 0.97, 0.26), [0.2, 0.96, 0.58, 0.96, t], [0.2, 0.52, 0.48, 0.52, t], [0.2, 0.04, 0.6, 0.04, t], [0.58, 0.82, 0.59, 0.97, 0.06], [0.61, 0.03, 0.63, 0.19, 0.06]]],
  N: [0.84, [[0.14, 0.03, 0.14, 0.97, t], [0.14, 0.95, 0.7, 0.05, K], [0.7, 0.03, 0.7, 0.97, t], f(0.14, 0.03, 0.28), f(0.12, 0.97, 0.22), f(0.7, 0.97, 0.28)]], U: [0.84, [[0.18, 0.3, 0.18, 0.97, K], [0.68, 0.3, 0.68, 0.97, t], f(0.18, 0.97), f(0.68, 0.97, 0.26), ...arc(0.43, 0.3, 0.25, 0.27, 180, 360, 6)]],
  R: [0.76, [[0.16, 0.03, 0.16, 0.97, K], f(0.16, 0.03), f(0.14, 0.97, 0.3), [0.2, 0.96, 0.36, 0.96, t], [0.2, 0.5, 0.36, 0.5, t], ...arc(0.36, 0.73, 0.23, 0.23, 90, -90, 6), [0.36, 0.5, 0.68, 0.03, K], f(0.72, 0.03, 0.14)]], ' ': [0.5, []],
}
/** Letters on the plane facing +z, centred on x, standing on y, spread to `width`; `flat` leaves the edges out. */
export function serif(m: Mesher, s: string, x: number, y: number, z: number, h: number, depth: number, width: number, flat = false) {
  let own = 0; for (const c of s) own += G[c][0] * h; const gap = (width - own) / (s.length - 1); let cx = x - width / 2
  for (const c of s) { for (const [x0, y0, x1, y1, w] of G[c][1]) { if (flat && w <= 0.06) continue
    const ax = cx + x0 * h, ay = y + y0 * h, bx = cx + x1 * h, by = y + y1 * h, l = Math.hypot(bx - ax, by - ay) || 1e-3, r = w * h / 2, nx = -(by - ay) / l * r, ny = (bx - ax) / l * r, F = z + (flat ? 0 : depth)
    m.quad([ax - nx, ay - ny, F], [bx - nx, by - ny, F], [bx + nx, by + ny, F], [ax + nx, ay + ny, F]); if (!flat) m.quad([ax - nx, ay - ny, z], [bx - nx, by - ny, z], [bx - nx, by - ny, F], [ax - nx, ay - ny, F]).quad([bx + nx, by + ny, z], [ax + nx, ay + ny, z], [ax + nx, ay + ny, F], [bx + nx, by + ny, F]) } cx += G[c][0] * h + gap }
}
