// Pool garden W of the tower: pool with a round N end and a bar at its E edge, three yellow sails with cream awnings, umbrellas, loungers, patterned paving, low wall towards the back lane.
// Places: two of the three sails are on our map (Overture v70138ce184, v7d0b6814f3), the third continues their row; the lane and the plot edge are OSM ways 354538300 and 1496345303.
// guess: outline and place of the pool, laid out from those with proportions seen in the owner's picture 17 (pool as wide as a sail, five to six times as long, a paved strip of about 5 m between pool and awnings).
// guess: loungers. The baked ground slopes 6 cm a metre here, the real garden is level: the pool stands on a low platform instead.
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { COL, type P, rnd } from './frame'
/** Garden frame: a = metres N along the pool, w = metres W from its E edge. */
const O: P = [-194.1, -496.3], A: P = [0.227, -0.9739]
export const ga = (a: number, w: number): P => [O[0] + A[0] * a + A[1] * w, O[1] + A[1] * a - A[0] * w]
export const POOL_Y = 18.72, HEAD = Math.atan2(A[0], -A[1]) * 180 / Math.PI
const arc = Array.from({ length: 12 }, (_, i): P => { const t = (i / 11 - 0.5) * 1.66 * Math.PI; return [30.2 + 4.3 * Math.cos(t), 3.8 + 4.3 * Math.sin(t)] })
/** Corners of the pool as (a, w), going round. */
const RIM: readonly P[] = [[-10.5, 1.2], [-4, 0.2], [6, 0], [16, 0.3], [23, 1.3], [26.4, 1.6], ...arc.filter(p => p[0] > 26.9), [26.4, 6], [23, 5.6], [17, 7], [8, 7.6], [-2, 7.8], [-9, 7.2], [-11.8, 4.6]]
const grow = (r: readonly P[], d: number): P[] => { const k = r.length; return r.map((p, i) => { const q = r[(i + 1) % k], o = r[(i + k - 1) % k], x = q[0] - o[0], y = q[1] - o[1], l = Math.hypot(x, y) || 1; return [p[0] + y / l * d, p[1] - x / l * d] as P }) }
export const DECK_RIM = grow(RIM, 1.5)
const world = (r: readonly P[]) => r.map(p => ga(p[0], p[1]))
export function pool(m: Mesher, _c: Ctx, near = true) {
  const w = world(RIM), d = world(DECK_RIM), n = w.length, y = POOL_Y; let ar = 0; for (let i = 0, j = n - 1; i < n; j = i++) ar += w[j][0] * w[i][1] - w[i][0] * w[j][1]
  m.look({ tex: TEX.plaster_clean, col: 0xbfae90, rough: 0.9, age: 0.5 }); const dd = ar < 0 ? d : [...d].reverse(), ww = ar < 0 ? w : [...w].reverse(); m.wall(dd, 16.6, y, true)
  m.look({ tex: TEX.granite_clad, col: 0xb7aa95, rough: 0.6, age: 0.4 }); for (let i = 0; i < n; i++) { const j = (i + 1) % n; m.quad([dd[i][0], y, dd[i][1]], [dd[j][0], y, dd[j][1]], [ww[j][0], y, ww[j][1]], [ww[i][0], y, ww[i][1]]) }
  m.look({ col: 0x2fa6c6, rough: 0.06, age: 0, glow: 0.12 }).cap(w, y - 0.09); if (!near) return
  m.look({ tex: TEX.ceramic_tile, col: 0x3f8fb0, rough: 0.3 }); for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = ww[j], b = ww[i]; m.quad([a[0], y - 0.1, a[1]], [b[0], y - 0.1, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]) }
  // darker lines across the floor, the pale beam S of the bar, the kerb before the round end
  m.look({ col: 0x1f7f9f, rough: 0.06, age: 0, glow: 0.06 }); for (const [a, p, q] of [[-6, 0.6, 7.2], [2.4, 0.2, 7.6], [16.4, 0.5, 6.9], [22, 1.3, 5.6]] as const) { const e = [ga(a, p), ga(a, q), ga(a + 0.45, q), ga(a + 0.45, p)]; m.quad([e[0][0], y - 0.084, e[0][1]], [e[3][0], y - 0.084, e[3][1]], [e[2][0], y - 0.084, e[2][1]], [e[1][0], y - 0.084, e[1][1]]) }
  m.look({ col: 0xd9d4c6, rough: 0.6 }); for (const [a, p, q] of [[7.2, 0, 7.6], [27, 1.4, 6.2]] as const) { const c = ga(a, (p + q) / 2); m.push().move(c[0], 0, c[1]).turn(HEAD); m.box(0, y - 0.3, 0, q - p, 0.42, 0.34, 'b'); m.pop() }
}
/** Bar: open counter under a red-brown hipped roof on four posts, half in the water. */
export const BAR = { a: 11.6, w: 0.6, s: 2.7 }
export function bar(m: Mesher, _c: Ctx, near = true) {
  const c = ga(BAR.a, BAR.w), y = POOL_Y, s = BAR.s; m.push().move(c[0], y, c[1]).turn(HEAD)
  m.look({ tex: TEX.corrugated, col: 0x8f4a42, rough: 0.8, age: 0.5 }); const e = s + 0.45; for (const k of [0, 90, 180, 270]) { m.push().turn(k); m.quad([-e, 2.7, e], [e, 2.7, e], [0.25, 4.15, 0.25], [-0.25, 4.15, 0.25]); m.pop() }
  if (near) { m.look({ col: 0x4e382b, rough: 0.8 }); m.quad([-e, 2.68, -e], [e, 2.68, -e], [e, 2.68, e], [-e, 2.68, e]); for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(x * s * 0.88, 0, z * s * 0.88, 0.2, 2.7, 0.2, 'bt') }
  m.look({ tex: TEX.granite_clad, col: 0x57493e, rough: 0.5 }).box(0, -0.05, 0, s * 1.5, 1.1, s * 1.5, 'b'); if (near) { m.look({ col: 0x2f2620, rough: 0.35 }).box(0, 1.05, 0, s * 1.62, 0.07, s * 1.62, ''); m.look({ col: 0x6f6a5c, rough: 0.7 }).box(0, 1.12, 0, s * 0.8, 0.9, 0.5, 'b'); m.look({ col: 0x4a4038, rough: 0.7 }); for (let i = 0; i < 4; i++) { const p: P = [-s * 0.98, -s * 0.6 + i * s * 0.4]; m.box(p[0], -0.05, p[1], 0.32, 0.72, 0.32, 'b') } }
  m.pop()
}
export const SAILS: readonly (readonly [P, P, P, P])[] = [ // SE SW NW NE corners
  [[-181.8, -493.6], [-189.2, -495.1], [-187.5, -503.1], [-180.2, -501.6]], [[-179.8, -501.9], [-187, -503.4], [-185.5, -510.4], [-178.3, -508.8]], [[-178.1, -509.9], [-185.2, -511.4], [-183.8, -518], [-176.7, -516.5]],
]
/** Sails: stretched between two high and two low corners, with hollow edges; on their W side a flat cream awning. */
export function sails(m: Mesher, ctx: Ctx, near = true) {
  for (const [k, c] of SAILS.entries()) {
    const mx = (c[0][0] + c[2][0]) / 2, mz = (c[0][1] + c[2][1]) / 2, g = ctx.ground.base(mx, mz), H = [4.4, 3, 4.4, 3], n = near ? 7 : 2, w = 0.7 // share of the outline that is sail, the rest is the awning
    const P3 = (u: number, v: number): readonly [number, number, number] => { const U = u * w, bow = 0.09, uu = U + (0.5 - u) * bow * 4 * v * (1 - v) * w, vv = v + (0.5 - v) * bow * 4 * u * (1 - u), x = c[0][0] * (1 - uu) * (1 - vv) + c[1][0] * uu * (1 - vv) + c[2][0] * uu * vv + c[3][0] * (1 - uu) * vv, z = c[0][1] * (1 - uu) * (1 - vv) + c[1][1] * uu * (1 - vv) + c[2][1] * uu * vv + c[3][1] * (1 - uu) * vv; return [x, g + H[0] * (1 - u) * (1 - v) + H[1] * u * (1 - v) + H[2] * u * v + H[3] * (1 - u) * v, z] }
    m.look({ tex: TEX.fabric, col: COL.sail, rough: 0.85, age: 0.35 }); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = P3(i / n, j / n), b = P3((i + 1) / n, j / n), d = P3((i + 1) / n, (j + 1) / n), e = P3(i / n, (j + 1) / n); m.quad(e, d, b, a); if (near) m.quad(a, b, d, e) }
    const L = (t: number, s: number): P => [c[1][0] + (c[0][0] - c[1][0]) * s + (c[2][0] - c[1][0]) * t, c[1][1] + (c[0][1] - c[1][1]) * s + (c[2][1] - c[1][1]) * t], q = [L(0.06, 0), L(0.94, 0), L(0.94, 0.27), L(0.06, 0.27)], ya = g + 2.55, yb = g + 3
    m.look({ tex: TEX.fabric, col: 0xe8d3b4, rough: 0.85, age: 0.35 }); m.quad([q[3][0], yb, q[3][1]], [q[2][0], yb, q[2][1]], [q[1][0], ya, q[1][1]], [q[0][0], ya, q[0][1]]); m.quad([q[0][0], ya - 0.02, q[0][1]], [q[1][0], ya - 0.02, q[1][1]], [q[2][0], yb - 0.02, q[2][1]], [q[3][0], yb - 0.02, q[3][1]])
    if (!near) continue
    m.look({ col: 0x6b4a35, rough: 0.7, age: 0.4 }); for (const p of q) m.box(p[0], g - 0.4, p[1], 0.12, 2.95, 0.12, 'bt'); m.look({ col: 0xcfd2d3, rough: 0.4, metal: 0.5 }); for (const [i, [u, v]] of ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).entries()) { const p = P3(u, v); m.bar([p[0], g - 0.3, p[2]], [p[0], g + H[i] + 0.12, p[2]], 0.07, 0.055, 7) }
    m.look({ col: 0x8a5a3c, rough: 0.8, age: 0.4 }); for (const t of [0.22, 0.5, 0.78]) { const p = L(t, 0.6), y = ctx.ground.base(p[0], p[1]); m.box(p[0], y - 0.1, p[1], 1.1, 0.85, 1.1, 'b'); for (const [x, z] of [[0.95, 0], [-0.95, 0], [0, 0.95], [0, -0.95]]) m.box(p[0] + x, y - 0.1, p[1] + z, 0.46, 0.56, 0.46, 'b') }
    void k
  }
}
export const UMBRELLAS: readonly P[] = [[2, -3.4], [6.4, -2.8], [17.4, -3.2], [21.6, -2.6], [29.5, -5.6]]
/** Places of the loungers as (a, w). */
export const ROW: readonly P[] = [...[0.6, 3.6, 5, 8, 16, 19, 20.4, 23.4].map((a): P => [a, -2.9]), ...[-6, -3.4, -0.8, 13, 15.6, 18.2].map((a): P => [a, 10.8])]
/** Round yellow umbrellas and wooden loungers with pale mattresses on both sides of the pool. */
export function shade(m: Mesher, ctx: Ctx) {
  for (const [a, w] of UMBRELLAS) { const [x, z] = ga(a, w), y = ctx.ground.base(x, z); m.look({ tex: TEX.fabric, col: 0xe0ac3e, rough: 0.85, age: 0.3 }).lathe(x, y + 2.15, z, [[1.45, 0], [0.75, 0.36], [0, 0.6]], 8); m.look({ col: 0xa77d2c, rough: 0.9 }).lathe(x, y + 2.14, z, [[0, 0.56], [1.45, 0]], 8); m.look({ col: 0x7a5638, rough: 0.7 }).bar([x, y - 0.1, z], [x, y + 2.8, z], 0.028, 0.028, 5); m.look({ tex: TEX.concrete, col: 0x9d978c, rough: 0.9 }).lathe(x, y, z, [[0.3, 0], [0.3, 0.09], [0, 0.1]], 8) }
  for (const [i, [a, w]] of ROW.entries()) { const [x, z] = ga(a, w), y = ctx.ground.base(x, z); m.push().move(x, y, z).turn(HEAD + (w < 0 ? 0 : 180) + (rnd(i) - 0.5) * 8); m.look({ col: 0x7a5a40, rough: 0.7, age: 0.4 }).box(0.25, 0.24, 0, 1.35, 0.07, 0.62, 'b'); for (const p of [-0.3, 0.8]) m.box(p, -0.05, 0, 0.07, 0.3, 0.56, 'bt')
    m.look({ tex: TEX.fabric, col: 0xe9e4d8, rough: 0.9, age: 0.2 }).box(0.25, 0.31, 0, 1.3, 0.09, 0.58, 'b'); m.push().move(-0.42, 0.3, 0).roll(-38); m.box(-0.3, 0, 0, 0.62, 0.1, 0.58, ''); m.pop().pop() }
}
/** Paving between the pool and the sails, 2 cm over the ground, in brown and pale bands; low wall with a brown coping along the lane; steps. */
export const LOW_WALL: readonly P[] = [[-180.4, -484.6], [-178.2, -497], [-176.2, -509], [-174.6, -516.6], [-172.6, -521]]
export function paving(m: Mesher, ctx: Ctx) {
  const g = (p: P) => ctx.ground.base(p[0], p[1]) + 0.02, n = 21
  for (let i = 0; i < n; i++) { const a = -10 + i * 2.1, b = a + 2.1; for (const [k, [p, q]] of ([[-1.3, -4.4], [-4.4, -7.4]] as const).entries()) { m.look({ tex: TEX.paver_zigzag, col: (i + k) % 2 ? 0xb39f86 : 0xa88f76, rough: 0.9, age: 0.5 }); const c = [ga(a, p), ga(a, q), ga(b, q), ga(b, p)]; m.quad([c[0][0], g(c[0]), c[0][1]], [c[1][0], g(c[1]), c[1][1]], [c[2][0], g(c[2]), c[2][1]], [c[3][0], g(c[3]), c[3][1]]) } }
  for (let i = 0; i + 1 < LOW_WALL.length; i++) { const p = LOW_WALL[i], q = LOW_WALL[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), y = Math.min(ctx.ground.base(p[0], p[1]), ctx.ground.base(q[0], q[1])); m.push().move((p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI); m.look({ tex: TEX.plaster_clean, col: COL.render, rough: 0.9, age: 0.5 }).box(0, -0.4, 0, L, 1.35, 0.22, 'b'); m.look({ tex: TEX.ceramic_tile, col: 0x7d4a3a, rough: 0.8, age: 0.5 }).box(0, 0.95, 0, L + 0.1, 0.09, 0.34, ''); m.pop() }
  m.look({ tex: TEX.granite_clad, col: 0xb7aa95, rough: 0.7, age: 0.4 }); for (const a of [-2, 19.6]) { const c = ga(a, -1.5), y = ctx.ground.base(c[0], c[1]); m.push().move(c[0], 0, c[1]).turn(HEAD); const h = (POOL_Y - y) / 5; for (let i = 0; i < 4; i++) m.box(0.16 + i * 0.32, y - 0.3, 0, 0.32, 0.3 + h * (4 - i), 1.8, 'bw'); m.pop() }
  // green net at the E end of the hedge wall N of the garden (picture 17)
  m.look({ col: 0x8d9092, rough: 0.5, metal: 0.4 }); const N0: P = [-177.4, -532.2], N1: P = [-169.6, -529.4]; for (let i = 0; i <= 3; i++) { const x = N0[0] + (N1[0] - N0[0]) * i / 3, z = N0[1] + (N1[1] - N0[1]) * i / 3, y = ctx.ground.base(x, z); m.bar([x, y - 0.2, z], [x, y + 3.6, z], 0.035, 0.035, 5) }
  const y0 = ctx.ground.base(N0[0], N0[1]), y1 = ctx.ground.base(N1[0], N1[1]); m.look({ tex: PATTERN.net, col: 0x2f7d57, pitch: 0.05, fill: 0.62, rough: 0.9 }, BUCKET.CUT); m.quad([N0[0], y0, N0[1]], [N1[0], y1, N1[1]], [N1[0], y1 + 3.5, N1[1]], [N0[0], y0 + 3.5, N0[1]]).quad([N1[0], y1, N1[1]], [N0[0], y0, N0[1]], [N0[0], y0 + 3.5, N0[1]], [N1[0], y1 + 3.5, N1[1]])
}
