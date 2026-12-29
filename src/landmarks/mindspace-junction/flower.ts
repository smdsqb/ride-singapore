import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { limb } from './bear'
import { COL, ground, world, type Part } from './site'
/**
 * The yellow steel flower: two mirrored hollow halves of folded sheet with a gap, on a brown stone plinth with four white plaques; in the gap the bust of a woman (no legs, one sees the garden below it)
 * whose arms come out through the upper faces, the left one with a torn flag. Outline from raidurg_metro_station (from the N, 186 px = 1 m on the enlargement), depth from hyderabad_motorcycle_traffic
 * (from the NE, 26.4 m away). Place and turn from both photos together with the bear and the board: rest error under 0.1 deg. The dossier's (-611, -194) +-4 m was the first estimate.
 */
export const FLOWER = { x: -609.2, z: -193.1, turn: 6, plinth: 0.9 } as const
/** Inner and outer edge at seven levels: [e, v]. */
const INNER = [[0.13, 0], [0.085, 0.45], [0.16, 1.1], [0.28, 1.8], [0.22, 2.45], [0.16, 3], [0.165, 3.58]] as const, OUTER = [[0.47, 0], [0.5, 0.6], [0.72, 1.14], [1.16, 1.6], [1.6, 2.02], [1.9, 2.27], [2.24, 2.47]] as const
/** Share from inner to outer edge, dip of the upper edge there, how far the front sheet is pressed in: two sharp folds at 0.49 and 0.78, seen on both photos. */
const FOLD = [[0, 0, 0], [0.1, 0.26, 0], [0.22, 0.44, 0], [0.34, 0.56, -0.01], [0.45, 0.59, -0.02], [0.49, 0.56, 0.1], [0.55, 0.49, -0.03], [0.72, 0.29, -0.05], [0.78, 0.24, 0.09], [0.85, 0.17, -0.03], [1, 0, 0]] as const
/** Values between the measured points, without corners. */
const smooth = (l: readonly (readonly number[])[], c: number, k: number) => { const i = Math.min(l.length - 2, Math.floor(k)), t = k - i, p = (j: number) => l[Math.max(0, Math.min(l.length - 1, j))][c]; return 0.5 * (2 * p(i) + (p(i + 1) - p(i - 1)) * t + (2 * p(i - 1) - 5 * p(i) + 4 * p(i + 1) - p(i + 2)) * t * t + (3 * p(i) - p(i - 1) - 3 * p(i + 1) + p(i + 2)) * t * t * t) }
/** The front and the back sheet of both halves as grids with round shading. The front one starts 0.22 m before the middle at the gap and runs back to the tip, the back one is flat. */
const sheets = (m: Mesher, R: number, at: (e: number, v: number, n: number) => V3) => {
  const C = FOLD.length - 1, P = (r: number, j: number, s: number, f: number): V3 => { const k = r * 6, up = r ** 3, io = smooth(INNER, 0, k), iv = smooth(INNER, 1, k), oo = smooth(OUTER, 0, k), ov = smooth(OUTER, 1, k), a = Math.floor(j), b = Math.min(C, a + 1), u = j - a, F = (c: number) => FOLD[a][c] + (FOLD[b][c] - FOLD[a][c]) * u, t = F(0); return at(s * (io + (oo - io) * t), iv + (ov - iv) * t - F(1) * up, f > 0 ? 0.22 - 0.47 * t - F(2) * (0.1 + 0.9 * r) : -0.22 - 0.03 * t) }
  for (const s of [1, -1]) { for (const f of [1, -1]) { const id = Array.from({ length: R + 1 }, (_, i) => Array.from({ length: C + 1 }, (_, j) => { const r = i / R, d = 0.012, p = P(r, j, s, f), a = P(Math.min(1, r + d), j, s, f), a0 = P(Math.max(0, r - d), j, s, f), b = P(r, Math.min(C, j + 0.3), s, f), b0 = P(r, Math.max(0, j - 0.3), s, f), A = [a[0] - a0[0], a[1] - a0[1], a[2] - a0[2]], B = [b[0] - b0[0], b[1] - b0[1], b[2] - b0[2]], N = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], q = Math.sign(-N[2] * f) || 1, l = q * (Math.hypot(N[0], N[1], N[2]) || 1); m.look({ col: COL.yellow, rough: 0.36, age: 0.12 }); return m.v(p[0], p[1], p[2], N[0] / l, N[1] / l, N[2] / l, FOLD[j][0], r) }))
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const a = id[i][j], b = id[i][j + 1], c = id[i + 1][j + 1], d = id[i + 1][j]; if (s * f > 0) m.tri(b, a, d).tri(b, d, c); else m.tri(a, b, c).tri(a, c, d) } }
  // the upper and the inner edge close the two sheets
    m.look({ col: 0xf2d24a, rough: 0.4 }); for (let j = 0; j < C; j++) { const a = P(1, j, s, 1), b = P(1, j + 1, s, 1), c = P(1, j + 1, s, -1), d = P(1, j, s, -1); if (s > 0) m.quad(b, a, d, c); else m.quad(a, b, c, d) }
    m.look({ col: COL.yellow, rough: 0.45 }); for (let i = 0; i < R; i++) { const a = P(i / R, 0, s, -1), b = P(i / R, 0, s, 1), c = P((i + 1) / R, 0, s, 1), d = P((i + 1) / R, 0, s, -1); if (s > 0) m.quad(b, a, d, c); else m.quad(a, b, c, d) } }
}
export const flower: Part = (m, ctx, y) => {
  world(m, y); const y0 = ground(ctx)(FLOWER.x, FLOWER.z), b = FLOWER.plinth, at = (e: number, v: number, n: number): V3 => [e, b + v, -n]; m.push().move(FLOWER.x, y0, FLOWER.z).turn(FLOWER.turn)
  m.look({ tex: TEX.granite_clad, col: 0x5b4036, rough: 0.55 }).box(0.05, -0.2, 0, 3.3, 0.5, 2.4).box(0, 0.3, 0, 2.3, 0.6, 1.5); m.look({ col: 0xe6e4dd, rough: 0.6 }); for (let i = 0; i < 4; i++) m.box(0.9 - i * 0.39, 0.35, -0.76, 0.31, 0.5, 0.03, 'sb')
  m.look({ tex: PATTERN.slats, pitch: 0.06, fill: 0.4, col: 0x6a665f }, BUCKET.CUT); for (let i = 0; i < 4; i++) { const x = 0.9 - i * 0.39; m.quad([x + 0.1, 0.42, -0.785], [x - 0.1, 0.42, -0.785], [x - 0.1, 0.76, -0.785], [x + 0.1, 0.76, -0.785]) }
  sheets(m, 7, at)
  // the bust between the halves: head 0.4 m below the points, open below the waist
  const T = 0x6b4b3d, N = 10, ring = [[2.5, 0.1, 0.075, 0.14], [2.62, 0.1, 0.085, 0.15], [2.76, 0.135, 0.115, 0.17], [2.86, 0.155, 0.1, 0.17], [2.93, 0.17, 0.065, 0.155], [2.98, 0.07, 0.055, 0.15], [3.04, 0.05, 0.05, 0.155]].map(([v, a, d, n], j) => { m.look({ col: j > 1 && j < 4 ? 0x7d5b4b : T, rough: 0.55, age: 0.2 }); return Array.from({ length: N + 1 }, (_, i) => { const A = (i % N) / N * 6.2832, s = Math.sin(A), c = Math.cos(A); return m.v(s * a, b + v, -n - c * d, s * d, 0, -c * a, i / N, v) }) })
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < N; i++) m.tri(ring[j][i + 1], ring[j][i], ring[j + 1][i]).tri(ring[j][i + 1], ring[j + 1][i], ring[j + 1][i + 1]); for (let i = 1; i + 1 < N; i++) m.tri(ring[0][0], ring[0][i], ring[0][i + 1])
  m.look({ col: 0x8a6656, rough: 0.6 }).lathe(0, b + 3, -0.17, [[0.045, 0], [0.07, 0.05], [0.08, 0.11], [0.058, 0.18], [0, 0.2]], 9); m.look({ col: 0x32241f, rough: 0.8 }).lathe(0, b + 2.93, -0.135, [[0.075, 0], [0.09, 0.12], [0.088, 0.2], [0.05, 0.27], [0, 0.28]], 8); for (const s of [1, -1]) m.bar([s * 0.066, b + 3.11, -0.2], [s * 0.095, b + 2.82, -0.27], 0.028, 0.016, 4)
  const arm = (s: number, e: number, v: number, n: number) => limb(m, [T, 0x8a6656], [[s * 0.1, 0.16, 2.88, 0.05], [s * 0.3, 0.06, 2.9, 0.05], [s * 0.45, n, 2.97, 0.045], [s * 0.57, n, v - 0.18, 0.036], [s * (e - 0.015), 0.115, v - 0.02, 0.03], [s * e, 0.1, v + 0.05, 0.036], [s * (e + 0.015), 0.09, v + 0.13, 0.018]], 6, (e, u, v) => at(e, v, u)); arm(1, 0.63, 3.3, 0.11); arm(-1, 0.68, 3.26, 0.03)
  m.look({ col: 0x8a6a58, rough: 0.5 }).bar(at(0.62, 3.2, 0.12), at(0.755, 4.05, -0.2), 0.018, 0.018, 6, true)
  // torn flag, blown towards the SE, open on both sides
  m.look({ col: 0xc7a698, rough: 0.9 }); const flag = [[0, 0, 0], [0.3, 0.03, 0.05], [0.62, -0.05, -0.06], [0.86, 0.02, 0.03]].map(([d, w, n], i) => { const p = (v0: number, v1: number, e0: number, n0: number) => at(e0 + (1.24 - e0) * d + n, v0 + (v1 - v0) * d + w, n0 + (-0.66 - n0) * d - n); return [p(4, 3.98, 0.75, -0.18), p(3.83, 3.88 - (i === 3 ? 0.02 : 0), 0.725, -0.12), p(3.62, 3.72, 0.695, -0.05)] as const })
  for (let i = 0; i < 3; i++) for (const k of [0, 1] as const) { const a = flag[i][k], c = flag[i][k + 1], d = flag[i + 1][k + 1], e = flag[i + 1][k]; if (i === 2) { const t = k ? d : e; m.quad(a, c, t, t).quad(c, a, t, t) } else m.quad(a, c, d, e).quad(c, a, e, d) } m.pop().pop()
}
export const farFlower = (m: Mesher, ctx: Ctx, y: number) => { world(m, y); const b = ground(ctx)(FLOWER.x, FLOWER.z) + FLOWER.plinth; m.look({ tex: PATTERN.bars, pitch: 1.8, fill: 1, col: COL.yellow, rough: 0.5 }, BUCKET.CUT); for (const s of [1, -1]) { const p = (e: number, v: number): V3 => [FLOWER.x + s * e, b + v, FLOWER.z]; m.quad(p(0.1, 0), p(0.45, 0.6), p(1, 2.4), p(0.15, 3.6)).quad(p(0.45, 0.6), p(1.1, 1.6), p(2.24, 2.47), p(1, 2.4)) } m.pop() }
export const flowerSolids = (s: Solids, ctx: Ctx) => { const y0 = ground(ctx)(FLOWER.x, FLOWER.z), a = FLOWER.x - 1.6, b = FLOWER.x + 1.7, c = FLOWER.z - 1.2, d = FLOWER.z + 1.2; for (const [p, q] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]]) s.addWall(p[0], p[1], q[0], q[1], y0 - 1, y0 + 4) }
