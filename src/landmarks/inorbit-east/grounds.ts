import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { dist, fence, fine, ground, on, type P, slab } from './frame'
/** Forecourts, fences and the empty plot along Inorbit Mall Road, read off the owner's picture and the aerial of 21 August 2026 (cameras solved, 1 to 3 m). The road, its kerb and the footpath belong to the world bake; everything here ends in front of them. */
/** Paving laid on the ground: corners south-west, south-east, north-east, north-west. */
function floor(m: Mesher, ctx: Ctx, r: readonly P[], step: number, lift: number) {
  const n = Math.max(1, Math.ceil(Math.max(dist(r[0], r[1]), dist(r[3], r[2])) / step)), k = Math.max(1, Math.ceil(Math.max(dist(r[1], r[2]), dist(r[0], r[3])) / step)), p = (i: number, j: number) => { const u = i / n, v = j / k, c = (a: 0 | 1) => (r[0][a] * (1 - u) + r[1][a] * u) * (1 - v) + (r[3][a] * (1 - u) + r[2][a] * u) * v, x = c(0), z = c(1); return [x, ctx.ground.base(x, z) + lift, z] as const }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) m.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), i * step, j * step, (i + 1) * step, (j + 1) * step)
}
/** [name, corners, texture, colour] */
export const YARDS: readonly (readonly [string, readonly P[], number, number])[] = [
  ['Tanvi', [[539.2, 418], [547.6, 418.2], [548.4, 401.2], [540.2, 400.8]], 5, 0xa9a49b],
  ['brown house', [[542.8, 374.8], [552.6, 375.6], [553.6, 359.4], [544.1, 358.6]], 5, 0x9b8f86],
  ['Kshana', [[524, 470.6], [538.8, 471.2], [539.2, 453], [533.8, 452.6]], 20, 0xb0ada5],
  ['Akan court', [[523.6, 519.4], [531, 515.2], [533.4, 497.6], [529, 494.4]], 6, 0xa58f7d],
]
export function paving(m: Mesher, ctx: Ctx) { for (const [, r, tex, col] of YARDS) { m.look({ tex, col, rough: 0.9, age: 0.6 }); floor(m, ctx, r, 2.5, 0.026) } }
/** Blue sheet fence of the parking ground between the new house and Tanvi Towers, with a gap for cars; a guard's cabin at its south end. */
export const FENCE: readonly (readonly [P, P])[] = [[[541.4, 420.4], [542, 429.6]], [[542.4, 436], [543, 449.6]]]
export const CABIN = [540, 451.2, 1.9, 1.7] as const
export function parking(m: Mesher, ctx: Ctx) {
  for (const [a, b] of FENCE) for (const [p, r] of [[a, b], [b, a]] as const) fence(m, ctx, p, r, 2.2, 0.05, { col: 0x3f6f9c, tex: 25, step: 3, age: 0.55 })
  const [x, z, w, d] = CABIN, y = ground(ctx, [x, z]); m.look({ tex: 23, col: 0x9aa0a4, rough: 0.6, age: 0.5 }).box(x, y - 0.3, z, w, 2.7, d, 'b'); if (!fine()) return; m.look({ col: 0x6b7074, rough: 0.7 }).box(x, y + 2.4, z, w + 0.3, 0.1, d + 0.3, ''); m.look({ col: 0x1e2529, rough: 0.2 }); m.box(x + w / 2, y + 1.1, z, 0.04, 0.8, 0.9, 'w'); m.box(x, y + 1.1, z + d / 2, 0.9, 0.8, 0.04, 'n')
  m.look({ col: 0x55595c, metal: 0.4, rough: 0.6 }); for (const [a, b] of FENCE) { const L = dist(a, b), n = Math.round(L / 2.4); for (let i = 0; i <= n; i++) { const px = a[0] + (b[0] - a[0]) * i / n - 0.12, pz = a[1] + (b[1] - a[1]) * i / n, g = ground(ctx, [px, pz]); m.bar([px, g - 0.2, pz], [px, g + 2.3, pz], 0.035, 0.035, 5) } }
}
/** Empty plot between Tanvi Towers and the brown house: low wall to the footpath, black board on two posts, rubble. guess: what the board says (left blank). */
export const PLOT: readonly (readonly [P, P])[] = [[[547.8, 386.2], [549.2, 398.6]], [[551.6, 377.6], [548.6, 382]]]
export function plot(m: Mesher, ctx: Ctx) {
  m.look({ tex: 10, col: 0x9c6446, rough: 0.95, age: 0.3 }); floor(m, ctx, [[512, 396], [546.6, 398], [548.4, 378.2], [515, 375.4]], 2.6, 0.02); for (const [a, b] of PLOT) fence(m, ctx, a, b, 1.1, 0.23, { col: 0xb8b3a6, cop: 0xa19c90, step: 4, age: 0.85 }); if (!fine()) return
  const y = ground(ctx, [546, 391]); m.look({ col: 0x2b2d2f, metal: 0.4, rough: 0.6 }); for (const z of [389.6, 392.6]) m.bar([546.4, y - 0.3, z], [546.4, y + 4.2, z], 0.06, 0.06, 6); m.box(546.4, y + 2.4, 391.1, 0.08, 1.8, 3.6, ''); m.look({ tex: 16, col: 0x8f7462, rough: 0.95 }); for (let i = 0; i < 14; i++) { const x = 522 + (i * 37 % 20), z = 380 + (i * 23 % 14), h = 0.18 + (i % 4) * 0.08; m.box(x, ground(ctx, [x, z]) - 0.05, z, h * 2.4, h, h * 1.9, 'b') }
}
/** Side walls between the plots (hollow block, plastered). Read off the pictures where they meet the road; guess: how far back they run. */
export const LINES: readonly (readonly [P, P, number])[] = [[[510.6, 397.6], [540.6, 399.6], 1.6], [[514.2, 374.6], [543.4, 376.9], 1.6], [[509.8, 419.4], [539.8, 420.4], 1.7], [[487.6, 442.2], [488.6, 455.6], 1.8]]
export function walls(m: Mesher, ctx: Ctx) { for (const [a, b, h] of LINES) for (const [p, r] of [[a, b]] as const) { fence(m, ctx, p, r, h, 0.2, { col: 0xb5afa2, cop: 0x9d978a, step: 5, age: 0.85 }) } if (fine()) { m.look({ tex: PATTERN.mesh, pitch: 0.1, fill: 0.14, col: 0x5a5f62 }, BUCKET.CUT); on(m, LINES[3][0], LINES[3][1], L => { const y = ground(ctx, LINES[3][0]) + 1.8; m.quad([0, y, 0], [L, y, 0], [L, y + 0.8, 0], [0, y + 0.8, 0]) }) } void slab }
