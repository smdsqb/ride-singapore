// Simple plants for terraces, beds and pots that belong to the mall. Street trees come from src/veg.
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { V3 } from './site'
/** Clipped or loose shrub: a dented ball. */
export function bush(m: Mesher, x: number, y: number, z: number, r: number, h: number, seed: number, col = 0, n = 8, k = 4) {
  m.look({ tex: TEX.lawn, tri: true, col: col || [0x4f6b2a, 0x5d7c34, 0x3f5a2a, 0x6f8a3a, 0x7a3a34][seed % 5], rough: 0.95 }); const v: number[][] = []
  for (let j = 0; j <= k; j++) { v.push([]); for (let i = 0; i <= n; i++) { const t = -(i % n) / n * 6.2832, p = j / k * 2.7 + 0.35, w = 1 + 0.12 * Math.sin((i % n) * 2.7 + j * 1.9 + seed), X = Math.sin(p) * Math.cos(t), Z = Math.sin(p) * Math.sin(t), Y = -Math.cos(p); v[j].push(m.v(x + X * r * w, y + h * (0.48 + 0.52 * Y * w), z + Z * r * w, X, Y, Z, 0, 0)) } }
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) m.tri(v[j][i], v[j][i + 1], v[j + 1][i + 1]).tri(v[j][i], v[j + 1][i + 1], v[j + 1][i])
}
/** Small palm: stem and bent fronds, seen from both sides. */
export function palm(m: Mesher, x: number, y: number, z: number, h: number, r = 1, col = 0x55782f) {
  m.look({ tex: TEX.bark_palm }).bar([x, y, z], [x, y + h, z], 0.07 * r, 0.05 * r, 5); m.look({ col, rough: 0.7 }); const e = [[0, 0], [0.5, 0.32], [0.95, 0.12], [1.25, -0.35]]
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + x, c = Math.cos(a), s = Math.sin(a), q = 0.13 * r; for (let k = 0; k < 3; k++) { const [d0, y0] = e[k], [d1, y1] = e[k + 1], w0 = k ? q : 0.03, w1 = k === 2 ? 0.02 : q, at = (d: number, v: number, w: number): V3 => [x + c * d * r - s * w, y + h + v * r, z + s * d * r + c * w], A = at(d0, y0, w0), B = at(d0, y0, -w0), D = at(d1, y1, -w1), E = at(d1, y1, w1); m.quad(A, E, D, B).quad(A, B, D, E) } }
}
/** Clipped ball with leaves: a dark body and n small leaves that stand off it, so the edge is ragged and light falls between them. */
export function leafball(m: Mesher, x: number, y: number, z: number, r: number, h: number, seed: number, col: number, n = 150) {
  bush(m, x, y + h * 0.04, z, r * 0.88, h * 0.92, seed, 0x2f4a20, 9, 5); const tone = (k: number) => { const f = [0.72, 0.95, 1.2, 1.45][k]; return [16, 8, 0].reduce((c, b) => c | Math.min(255, Math.round((col >> b & 255) * f)) << b, 0) }
  for (let q = 0; q < 4; q++) { m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 1, col: tone(q), rough: 0.6 }, BUCKET.CUT); for (let i = q; i < n; i += 4) { // spread evenly over the ball
    const Y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + seed, R = Math.sqrt(1 - Y * Y), X = Math.cos(a) * R, Z = Math.sin(a) * R, j = Math.sin(i * 12.9898 + seed) * 43758.5453, f = j - Math.floor(j), d = 0.93 + 0.12 * f, l = 0.062 + 0.04 * f, t = a + 1.2 + f * 2.6, ux = Math.cos(t) * -Z - X * 0.25, uy = Math.sin(t) * 0.8 + 0.3, uz = Math.cos(t) * X - Z * 0.25
    const cx = x + X * r * d, cy = y + h * (0.5 + 0.5 * Y * d), cz = z + Z * r * d, wx = Y * uz - Z * uy, wy = Z * ux - X * uz, wz = X * uy - Y * ux, w = l * 0.42, N = [X * 0.7, Y * 0.7 + 0.45, Z * 0.7] as const, v = (p: number, s: number) => m.v(cx + ux * p + wx * s, cy + uy * p + wy * s, cz + uz * p + wz * s, N[0], N[1], N[2], 0, 0), A = v(-l, 0), B = v(0.1 * l, -w), C = v(l, 0), D = v(0.1 * l, w); m.tri(A, B, C).tri(A, C, D) } }
}
/** Clipped hedge along a line on the ground. */
export function hedge(m: Mesher, g: (x: number, z: number) => number, a: readonly [number, number], b: readonly [number, number], h: number, w: number, col = 0x4d7030) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.3)), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; m.look({ tex: TEX.lawn, tri: true, col, rough: 0.95 }); let p: V3[] = []
  for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, y = g(x, z), j = 0.09 * Math.sin(i * 2.3 + a[0]), k = w / 2 + 0.07 * Math.sin(i * 3.1), H = h + j, q: V3[] = [[x - dz * k, y - 0.2, z + dx * k], [x - dz * k * 1.05, y + H * 0.7, z + dx * k * 1.05], [x - dz * k * 0.7, y + H, z + dx * k * 0.7], [x + dz * k * 0.7, y + H, z - dx * k * 0.7], [x + dz * k * 1.05, y + H * 0.7, z - dx * k * 1.05], [x + dz * k, y - 0.2, z - dx * k]]
    if (i) for (let s = 0; s < 5; s++) m.quad(p[s], q[s], q[s + 1], p[s + 1]); if (i === 0) m.quad(q[5], q[0], q[1], q[4]).quad(q[4], q[1], q[2], q[3]); if (i === n) m.quad(q[0], q[5], q[4], q[1]).quad(q[1], q[4], q[3], q[2]); p = q }
}
/** Tuft of long bent leaves: cordyline, umbrella grass, crinum. Every leaf is seen from both sides. */
export function tuft(m: Mesher, x: number, y: number, z: number, r: number, h: number, col: number, n = 14, w = 0.05, droop = 0.3) {
  m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 1, col, rough: 0.75 }, BUCKET.CUT); for (let i = 0; i < n; i++) { const a = i * 2.4 + x * 3, c = Math.cos(a), s = Math.sin(a), k = 0.5 + 0.5 * ((i * 7 % 10) / 10), R = r * k, H = h * (1.3 - 0.6 * k), at = (d: number, v: number, q: number) => m.v(x + c * d - s * q, y + v, z + s * d + c * q, c * 0.35, 0.87, s * 0.35, 0, 0), A = at(0.02, 0, -w / 2), B = at(0.02, 0, w / 2), D = at(R * 0.5, H * 0.75, w / 2), E = at(R * 0.5, H * 0.75, -w / 2), T = at(R, H * (1 - droop), 0); m.tri(A, B, D).tri(A, D, E).tri(E, D, T) }
}
