import type { Mesher } from '../../core/mesh'
// Narrow capitals with serifs for the name over the door: strokes x0 y0 x1 y1 weight on a grid 1 high. Plain lettering after the look of the sign, not a copy of it.
const K = 0.17, t = 0.075, f = (x: number, y: number, w = 0.32): number[] => [x - w / 2, y, x + w / 2, y, 0.07]
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number) => { const o: number[][] = []; for (let i = 0; i < n; i++) { const p = (a0 + (a1 - a0) * i / n) * Math.PI / 180, q = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180, m = Math.abs(Math.cos((p + q) / 2)); o.push([cx + rx * Math.cos(p), cy + ry * Math.sin(p), cx + rx * Math.cos(q), cy + ry * Math.sin(q), t + (K - t) * m * m]) } return o }
const G: Record<string, [number, number[][]]> = {
  S: [0.54, [...arc(0.27, 0.73, 0.18, 0.24, 40, 200, 5), [0.12, 0.65, 0.42, 0.36, K], ...arc(0.27, 0.27, 0.19, 0.24, 25, -145, 5), [0.42, 0.84, 0.44, 0.98, 0.06], [0.08, 0.18, 0.06, 0.03, 0.06]]],
  H: [0.76, [[0.16, 0.03, 0.16, 0.97, K], [0.6, 0.03, 0.6, 0.97, K], [0.18, 0.52, 0.58, 0.52, t], f(0.16, 0.03), f(0.16, 0.97), f(0.6, 0.03), f(0.6, 0.97)]], I: [0.36, [[0.18, 0.03, 0.18, 0.97, K], f(0.18, 0.03), f(0.18, 0.97)]],
  L: [0.58, [[0.16, 0.03, 0.16, 0.97, K], f(0.16, 0.97), [0.05, 0.04, 0.5, 0.04, t], [0.51, 0.03, 0.53, 0.22, 0.06]]], P: [0.6, [[0.16, 0.03, 0.16, 0.97, K], f(0.16, 0.03), f(0.13, 0.97, 0.26), [0.18, 0.96, 0.32, 0.96, t], [0.18, 0.46, 0.32, 0.46, t], ...arc(0.32, 0.71, 0.2, 0.25, 90, -90, 6)]],
  A: [0.7, [[0.09, 0.03, 0.35, 0.98, t], [0.35, 0.98, 0.62, 0.03, K], [0.18, 0.34, 0.5, 0.34, t], f(0.09, 0.03, 0.2), f(0.61, 0.03, 0.28)]], K: [0.72, [[0.16, 0.03, 0.16, 0.97, K], f(0.16, 0.03), f(0.16, 0.97), [0.2, 0.42, 0.56, 0.96, t], [0.3, 0.56, 0.6, 0.04, K], f(0.56, 0.97, 0.22), f(0.6, 0.03, 0.26)]],
  V: [0.68, [[0.1, 0.97, 0.36, 0.03, K], [0.36, 0.03, 0.59, 0.97, t], f(0.11, 0.97, 0.26), f(0.59, 0.97, 0.2)]], E: [0.6, [[0.16, 0.03, 0.16, 0.97, K], f(0.13, 0.03, 0.24), f(0.13, 0.97, 0.24), [0.18, 0.96, 0.5, 0.96, t], [0.18, 0.52, 0.42, 0.52, t], [0.18, 0.04, 0.52, 0.04, t], [0.5, 0.8, 0.51, 0.97, 0.06], [0.53, 0.03, 0.55, 0.2, 0.06], [0.42, 0.43, 0.42, 0.61, 0.05]]],
  D: [0.72, [[0.16, 0.03, 0.16, 0.97, K], f(0.13, 0.03, 0.24), f(0.13, 0.97, 0.24), [0.18, 0.96, 0.32, 0.96, t], [0.18, 0.04, 0.32, 0.04, t], ...arc(0.32, 0.5, 0.3, 0.46, 90, -90, 8)]], ' ': [0.34, []],
}
/** Letters on the plane facing +z, centred on x, standing on y, spread to `width`. */
export function serif(m: Mesher, s: string, x: number, y: number, z: number, h: number, width: number, d = 0.09) {
  const own = [...s].reduce((n, c) => n + G[c][0] * h, 0), gap = (width - own) / (s.length - 1); let cx = x - width / 2
  for (const c of s) { for (const [x0, y0, x1, y1, w] of G[c][1]) {
    const ax = cx + x0 * h, ay = y + y0 * h, bx = cx + x1 * h, by = y + y1 * h, l = Math.hypot(bx - ax, by - ay) || 1e-3, r = w * h / 2, nx = -(by - ay) / l * r, ny = (bx - ax) / l * r, F = z + d
    m.quad([ax - nx, ay - ny, F], [bx - nx, by - ny, F], [bx + nx, by + ny, F], [ax + nx, ay + ny, F]).quad([ax - nx, ay - ny, z], [bx - nx, by - ny, z], [bx - nx, by - ny, F], [ax - nx, ay - ny, F]).quad([bx + nx, by + ny, z], [ax + nx, ay + ny, z], [ax + nx, ay + ny, F], [bx + nx, by + ny, F])
  } cx += G[c][0] * h + gap }
}
