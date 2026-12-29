import { ROOMS, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { frame, on, type P, plaster, railPane, rnd, steel, stone, teal, white } from './frame'
/**
 * Green podium north of the slab (way/761604458): a glass drum of three storeys at the drop-off with an open terrace over it, a dark living wall, a prow with a wrapped window that hangs over
 * the drive on one white column, a loggia under the planted roof, upright timber slats on the long north side.
 * Corners and heights: triangulated from two aerial views of 2026 (rays miss each other by 0.6 to 1.7 m), world y.
 */
export const RIM = 47.5, UNDER = 34.8, DRUM = 40.2, TERR = 42.3, HEADY = 46.3
/** Outer edge, outside on the right hand: SW end, along the south-east side, round the drum and the nose, back along the north side. Drum and nose lie 1 to 3 m inside the mapped line, as measured. */
export const EDGE: readonly P[] = [[193, 643.9], [243.8, 599.3], [250, 595.6], [253.9, 592.2], [255.8, 588.6], [255.4, 583.6], [252.6, 575.6], [249.6, 566.2], [247, 562.4], [244.6, 560.8], [242, 560.6], [239.6, 562.2], [230.5, 574.6], [181.8, 644.2]]
/** Raised part that carries the planted roof. Its south edge lies up to 8 m behind the drum, so that the terrace over the drum is open to the sky. */
export const UP: readonly P[] = [[199, 634], [209, 625], [235, 596], [247.6, 587.4], [253.2, 581.9], ...EDGE.slice(6, 13), [192, 629.6]]
/** The body that stands on the ground: under the prow it steps back to the lobby. */
export const BODY: readonly P[] = [...EDGE.slice(0, 7), [230.5, 574.6], [181.8, 644.2]]
const COLUMN: P = [245.6, 564.7]
const push = (q: P, a: P, b: P, o: number): P => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [q[0] - z / l * o, q[1] + x / l * o] }
/** The path pushed out by o metres (inwards when negative); `round` for a closed ring. */
const inset = (p: readonly P[], o: number, round = false): P[] => { const n = p.length; return p.map((q, i) => push(q, p[round ? (i + n - 1) % n : Math.max(0, i - 1)], p[round ? (i + 1) % n : Math.min(n - 1, i + 1)], o)) }
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const green = (m: Mesher, col = 0x4d6130) => m.look({ tex: 14, tri: true, col, rough: 0.9, age: 0 })
const dark = (m: Mesher, seed: number) => m.glass(0x2b3638, 0.3, 0.7, seed, { rooms: ROOMS.lobby, spandrel: 0.04, joints: 1 })
const len = (A: P, B: P) => Math.hypot(B[0] - A[0], B[1] - A[1])
/** Glass of the drum, y: foot, three dark window bands between teal ones, top. */
const FOOT = 30.2, BANDS = [[30.45, 32.7], [33.75, 36.15], [37.2, 39.5]] as const
/** Window of the prow: foot, dark bands, top. Its left edge leans: metres along the wall at the foot and at the top. */
const W0 = 37, WBAND = [[37.3, 39.7], [41.7, 44.4]] as const, LEAN = [5.1, 8.9] as const
/** Right edge of the drum's glass on the wall towards the prow: metres along it at the foot and at the top. */
const CUT = [3, 6.4] as const
export function podium(m: Mesher, ctx: Ctx, far = false) {
  const g = Math.min(ctx.ground.at(250, 590, 60).y, ctx.ground.at(190, 640, 60).y) - 0.5, nose = EDGE.slice(6, 13), R = EDGE.slice(1, 6), W = lerp(EDGE[1], EDGE[0], 24 / len(EDGE[0], EDGE[1]))
  if (far) {
    m.look({ tex: TEX.lawn, col: 0x66703a, rough: 0.95, age: 0.2 }).cap(UP, RIM); m.look({ tex: TEX.footpath_tile, col: 0xa8907f, rough: 0.8 }).cap(BODY, TERR)
    green(m, 0x2f3b24); m.wall([EDGE[5], EDGE[6]], g, TERR).wall([EDGE[12], EDGE[13], EDGE[0]], g, TERR).wall([UP[0], UP[2], UP[4], UP[5]], TERR, RIM).wall([nose[0], nose[1], nose[4], nose[6]], UNDER, RIM).wall([EDGE[12], UP[12], UP[0]], TERR, RIM)
    teal(m, 31); m.wall([EDGE[0], EDGE[1], EDGE[3], EDGE[5]], g, TERR, false, 1 / 1.5, 1 / 4); m.look({ col: 0x3b4240, rough: 0.8 }).wall([EDGE[6], EDGE[12]], g, UNDER); return
  }
  // planted roof: a dry shaggy border, the rough lawn a step higher, one dark joint across it
  const inner = inset(UP, -2, true), lip = inset(UP, 0.28, true)
  m.look({ tex: 14, tri: true, col: 0x7b7450, rough: 1, age: 0.2 }).cap(lip, RIM); m.look({ tex: TEX.lawn, col: 0x58662f, rough: 1, age: 0.25 }).cap(inner, RIM + 0.3); green(m, 0x59652f); m.wall(inner, RIM, RIM + 0.3, true)
  m.look({ col: 0x2a2d22, rough: 1 }); on(m, [241.7, 589], [232.1, 580.9], () => m.quad([0, RIM + 0.32, 0.2], [12.5, RIM + 0.32, 0.2], [12.5, RIM + 0.32, -0.2], [0, RIM + 0.32, -0.2]))
  green(m, 0x5a5636); m.wall(lip, RIM - 1.15, RIM, true); m.look({ col: 0x8d8578, rough: 0.9 }).cap(lip, RIM - 1.15, false)
  // loggia under it: dark glass 3.8 m behind the edge, white posts in front, a white end wall towards the drive
  { const F = UP.slice(1, 5), B = inset(F, -3.8); dark(m, 37); m.wall([UP[1], ...B], TERR, HEADY, false, 1 / 1.5, 1 / 4); plaster(m); m.wall([UP[12], UP[0], UP[1]], TERR, HEADY); const E = lerp(UP[4], UP[5], 0.62); m.wall([UP[4], E], TERR, HEADY).wall([E, UP[4]], TERR, HEADY)
    white(m); for (const q of [[235.7, 595.4], [244.3, 589.4], [252.9, 581.8]]) m.box(q[0] - 0.3, TERR, q[1] - 0.1, 0.55, HEADY - TERR, 0.55, 'tb') }
  m.look({ tex: TEX.footpath_tile, col: 0xa8907f, rough: 0.8 }).cap(BODY, TERR)
  // living wall, nearly black green with olive and brown in it. guess: which patch lies where
  const patch = (A: P, B: P, y0: number, y1: number, keep: (x: number, y: number) => boolean) => on(m, A, B, () => { const L = len(A, B), n = Math.max(1, Math.round(L / 1.9)), r = Math.max(1, Math.round((y1 - y0) / 1.5)), w = L / n, h = (y1 - y0) / r; for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) { const q = rnd(i * 7.7 + j * 3.1 + A[0]); if (q < 0.62 || !keep((i + 0.5) * w, y0 + (j + 0.5) * h)) continue; green(m, q < 0.72 ? 0x423f2a : q < 0.86 ? 0x3f4d2a : 0x35472a); m.box((i + 0.5) * w, y0 + j * h + 0.1, 0.05, w * (0.8 + 0.3 * q), h * 0.92, 0.1 + 0.1 * q, 'nb') } })
  const leaf = () => green(m, 0x2f3b24), A = EDGE[5], B = EDGE[6], C = EDGE[7], L = len(A, B), N = len(B, C)
  on(m, A, B, () => { leaf(); m.quad([CUT[0], g, 0], [L, g, 0], [L, FOOT, 0], [CUT[0], FOOT, 0]).quad([CUT[0], FOOT, 0], [L, FOOT, 0], [L, DRUM, 0], [CUT[1], DRUM, 0]).quad([0, DRUM, 0], [L, DRUM, 0], [L, TERR, 0], [0, TERR, 0]) }); patch(A, B, 29.5, TERR, (x, y) => x > 4.4 + (y - FOOT) * 0.34 && x < L - 1)
  { const E = lerp(UP[4], UP[5], 0.62); leaf(); m.wall([E, B], TERR, HEADY) }
  on(m, B, C, () => { leaf(); m.quad([0, UNDER, 0], [N, UNDER, 0], [N, W0, 0], [0, W0, 0]).quad([0, W0, 0], [LEAN[0], W0, 0], [LEAN[1], HEADY, 0], [0, HEADY, 0]); teal(m, 33, 0.7); const u = 1 / 1.4, v = (HEADY - W0) / 4.7; m.quad([LEAN[0], W0, 0], [N, W0, 0], [N, HEADY, 0], [LEAN[1], HEADY, 0], 0, 0, (N - LEAN[0]) * u, v)
    dark(m, 34); for (const [p, q] of WBAND) { const s = (y: number) => LEAN[0] + 1.3 + (LEAN[1] - LEAN[0]) * (y - W0) / (HEADY - W0), x = Math.min(N - 0.05, s(q)); m.quad([s(p), p, 0.04], [N, p, 0.04], [N, q, 0.04], [x, q, 0.04], 0, 0, (N - s(p)) * u, 0.7) }
    white(m); m.bar([LEAN[0], W0, 0.12], [LEAN[1], HEADY, 0.12], 0.17, 0.17, 4) }); patch(B, C, UNDER, HEADY, (x, y) => x < 3.8 + (y - W0) * 0.4 && x > 0.8)
  { const T = EDGE.slice(7, 11); leaf(); m.wall(T, UNDER, W0).wall([EDGE[10], EDGE[11]], UNDER, HEADY); teal(m, 33, 0.7); m.wall(T, W0, HEADY, false, 1 / 1.4, 1 / 4.7); dark(m, 34); for (const [p, q] of WBAND) m.wall(inset(T, 0.04), p, q, false, 1 / 1.4, 1 / 3.4); white(m); m.wall(inset([lerp(B, C, LEAN[0] / N), ...T], 0.14), W0 - 0.22, W0 + 0.1) }
  // drum: teal glass in a fine grid, dark window bands round its nose, white frame that ends in a slant before the living wall; the same glass goes on along the south-east side
  m.look({ col: 0x181b1b, rough: 0.9 }).wall([W, ...R], g, FOOT); on(m, A, B, () => m.quad([0, g, 0], [CUT[0], g, 0], [CUT[0], FOOT, 0], [0, FOOT, 0])); teal(m, 31, 0.6); m.wall([W, ...R], FOOT, DRUM, false, 1 / 1.25, 1 / 3.3)
  on(m, A, B, () => { teal(m, 31, 0.6); m.quad([0, FOOT, 0], [CUT[0], FOOT, 0], [CUT[1], DRUM, 0], [0, DRUM, 0], 0, 0, 4, 3); white(m); m.bar([CUT[0], FOOT, 0.12], [CUT[1], DRUM, 0.12], 0.2, 0.2, 4) })
  dark(m, 32); { const K = [lerp(EDGE[3], EDGE[4], 0.6), EDGE[4], EDGE[5], lerp(A, B, 1.3 / L)]; for (const [p, q] of BANDS) m.wall(inset(K, 0.05), p, q, false, 1 / 1.5, 1 / 3.2); const S = EDGE[1], Z = EDGE[0], D = len(S, Z); for (const [p, q] of [[1.5, 4], [6, 16.6]]) m.wall(inset([lerp(S, Z, q / D), lerp(S, Z, p / D)], 0.05), 37.2, 39.5, false, 1 / 1.2, 1 / 3.2) }
  white(m); m.wall(inset([W, ...R, lerp(A, B, CUT[0] / L)], 0.1), FOOT - 0.12, FOOT + 0.14).wall(inset([W, ...R, lerp(A, B, CUT[1] / L)], 0.12), DRUM - 0.1, DRUM + 0.28); stone(m); m.wall([EDGE[0], W], g, TERR); plaster(m); m.wall([W, ...R], DRUM, TERR).wall([EDGE[13], EDGE[0]], g, TERR)
  // hedge that hangs over the edge of the terrace, glass rail behind it; clipped dome, plant boxes and seats on the terrace
  { const T = [W, ...R, lerp(A, B, 0.95)], o = inset(T, 0.34), i = inset(T, -0.6); green(m, 0x4c5a2e); m.wall(o, DRUM + 0.35, TERR + 0.55).wall([...i].reverse(), TERR, TERR + 0.55).cap([...o, ...[...i].reverse()], TERR + 0.55); railPane(m); m.wall(inset(T, -0.75), TERR + 0.05, TERR + 1.05); steel(m); const r = inset(T, -0.75); for (let k = 0; k + 1 < r.length; k++) m.bar([r[k][0], TERR + 1.08, r[k][1]], [r[k + 1][0], TERR + 1.08, r[k + 1][1]], 0.035, 0.035, 4) }
  m.look({ col: 0x26292a, rough: 0.7 }).lathe(250.2, TERR, 589.4, [[1.7, 0], [1.7, 0.5], [0, 0.5]], 12); green(m, 0x55683a); m.lathe(250.2, TERR + 0.5, 589.4, [[1.5, 0], [1.55, 0.6], [1, 1.2], [0.02, 1.5]], 10)
  for (const [x, z] of [[250.6, 584.6], [247.4, 590.6], [242, 596.4], [238.6, 599.6]]) { m.look({ col: 0x35302b, rough: 0.8 }).push().move(x, TERR, z).turn(-38).box(0, 0, 0, 2, 0.42, 0.8, 'b').box(0, 0.42, -0.32, 2, 0.4, 0.16, 'b').pop() }
  // drop-off under the prow: glazed lobby, lit soffit, one flared column in a dark round planter
  const S: P[] = [...nose, EDGE[12]].filter((q, i, a) => a.indexOf(q) === i); m.look({ tex: TEX.acp_panel, col: 0xc9c3b6, rough: 0.6 }).cap(S, UNDER, false); const [a, b] = [EDGE[6], EDGE[12]]
  m.glass(0x8a9c97, 0.2, 0.95, 39, { rooms: ROOMS.lobby, spandrel: 0.04, joints: 0 }); m.wall([a, b], g, UNDER, false, 1 / 1.6, 1 / 5); on(m, a, b, () => { const L = len(a, b), y = ctx.ground.at(243, 573, 60).y; frame(m); for (let i = 0; i <= 15; i++) m.box(i * L / 15, y - 0.3, 0.06, 0.09, UNDER - y + 0.3, 0.14, 'tb'); m.box(L / 2, y + 2.6, 0.08, L, 0.14, 0.16, ''); white(m); m.box(L * 0.42, y + 2.75, 1.4, 6.4, 0.28, 2.8, ''); m.look({ col: 0x4c3a2c, rough: 0.5 }); for (const x of [-1.05, 1.05]) m.box(L * 0.42 + x, y, 0.1, 1.9, 2.6, 0.1, 'b') })
  { const y = ctx.ground.at(COLUMN[0], COLUMN[1], 60).y; white(m); m.lathe(COLUMN[0], y, COLUMN[1], [[0.52, 0], [0.44, 1.9], [0.55, 3.2], [1.05, 4.3], [2, UNDER - y]], 14); m.look({ tex: TEX.granite_clad, col: 0x33363a, rough: 0.5 }).lathe(COLUMN[0], y - 0.1, COLUMN[1], [[1.75, 0], [1.75, 0.65], [1.45, 0.65], [1.45, 0.5]], 16); green(m); m.lathe(COLUMN[0], y + 0.4, COLUMN[1], [[1.45, 0], [1.1, 0.45], [0.5, 0.5]], 9) }
  m.look({ col: 0xfff0d4, glow: 0.9 }); for (let i = 0; i < 9; i++) { const x = 235 + (i % 3) * 6, z = 571.8 - Math.floor(i / 3) * 3.4 - (i % 3) * 0.8; if (x < 238 && z < 568) continue; m.box(x, UNDER - 0.05, z, 0.3, 0.04, 0.3, 't') }
}
/** Long north side: upright timber slats that swell and fall, over a dark wall. */
export function slats(m: Mesher, ctx: Ctx) {
  const A = EDGE[11], K = EDGE[12], M = UP[12], B = EDGE[13], g = ctx.ground.at(205, 610, 60).y - 1.2; m.look({ col: 0x2f2b27, rough: 0.9 }); m.wall([A, K], UNDER, HEADY).wall([K, M], g, HEADY).wall([M, B], g, TERR); m.look({ col: 0x9a8268, rough: 0.8, age: 0.45 })
  for (const [a, b, y0, k0, top] of [[A, K, UNDER, 0, HEADY], [K, M, g + 0.5, 24, HEADY], [M, B, g + 0.5, 113, TERR]] as const) on(m, a, b, () => { const L = len(a, b), n = Math.round(L / 0.74); for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n, w = (y: number) => 0.34 + 0.24 * Math.sin((i + k0) * 0.21 + y * 0.32), Y = [y0, (y0 + top) / 2, top]; for (let j = 0; j < 2; j++) { const o = w(Y[j]), p = w(Y[j + 1]), l: V3 = [x - 0.13, Y[j], o], r: V3 = [x + 0.13, Y[j], o], R: V3 = [x + 0.13, Y[j + 1], p], q: V3 = [x - 0.13, Y[j + 1], p]; m.quad(l, r, R, q); m.quad(r, [x + 0.13, Y[j], 0], [x + 0.13, Y[j + 1], 0], R); m.quad([x - 0.13, Y[j], 0], l, q, [x - 0.13, Y[j + 1], 0]) } } })
}
