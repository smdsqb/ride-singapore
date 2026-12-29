import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { letters } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { curtain, faces, fine, floors, ground, glassRail, head, on, type P, paint, parapet, punched, q, rnd, slab, spread, tank, under } from './frame'
/**
 * Tanvi Towers. Name down the south side, read on the photo of 6 January 2025 and again on the aerial of 21 August 2026; by then a sixth storey stood on top. Floors measured on the 2025 photo: 5.5, 8.8, 12, 15.2, 18.6, roof 21.9.
 * East front from the left: glass strip, grey pier, glass of two panes, grey frame round two bays of white balconies, glass, grey corner.
 */
export const RING: readonly P[] = [[509.4, 416.5], [539, 418.3], [540, 400.5], [510.5, 398.7]]
export const F = [5.5, 8.8, 12, 15.2, 18.6], TOP = 21.9
const GREY = 0x4c4e52, CREAM = 0xcfcabd, WHITE = 0xe4e2db, GLASS = [0x2d4350, 0.5] as const, BAND = 0x7d868b
export function east(m: Mesher, ctx: Ctx) {
  const [A, B] = faces(RING)[1], g = under(ctx, RING)
  on(m, A, B, L => {
    const pier = (x0: number, x1: number, y1 = F[4]) => { m.look({ tex: 23, col: GREY, rough: 0.6, age: 0.4 }); slab(m, x0, x1, F[0] - 0.4, y1, -0.2, 0.22, 'nb') }
    const field = (x0: number, x1: number, n: number, ys: readonly number[], seed: number) => { curtain(m, x0, x1, ys, (x1 - x0) / n, GLASS, { seed, rooms: ROOMS.flat, mull: 0x34393c, mullOut: 0.05 }); if (!fine()) return; m.look({ tex: 23, col: BAND, rough: 0.6, age: 0.4 }); for (const y of ys.slice(1, -1)) { slab(m, x0, x1, y - 0.42, y + 0.36, 0, 0.07, 'nwe') } }
    field(0, 1.5, 1, F, 11); pier(1.5, 2.3); field(2.3, 6.5, 2, F, 12); field(13, L - 0.4, 2, F, 14); pier(L - 0.4, L, F[4]); field(6.5, 13, 4, [F[3] + 0.36, F[4]], 13)
    // grey frame with two bays of balconies on three floors
    m.look({ tex: 23, col: GREY, rough: 0.6, age: 0.4 }); slab(m, 6.5, 7.05, F[0], F[3] + 0.4, -1.5, 0.3, 'n'); slab(m, 12.45, 13, F[0], F[3] + 0.4, -1.5, 0.3, 'n'); slab(m, 7.05, 12.45, F[3] - 0.45, F[3] + 0.4, -1.5, 0.3, 'nwe')
    for (let k = 0; k < 3; k++) { const y = F[k], t = F[k + 1]; m.look({ tex: 17, col: WHITE, rough: 0.8, age: 0.3 }); slab(m, 7.05, 12.45, y - 0.3, y, -1.5, 0.34, 'nwe'); if (!fine()) { m.glass(GLASS[0], 0.45, 0.5, 21 + k, { rooms: ROOMS.flat }); q(m, 7.05, 12.45, y, t - 0.3, -0.3, 0, k, 4, k + 1); continue }
      q(m, 7.05, 12.45, y, t - 0.3, -1.5); slab(m, 9.1, 9.95, y, t - 0.3, -1.5, 0.05, 'nbt'); slab(m, 11.75, 12.45, y, t - 0.3, -1.5, 0.05, 'nbte'); m.quad([7.05, t - 0.3, -1.5], [12.45, t - 0.3, -1.5], [12.45, t - 0.3, 0.3], [7.05, t - 0.3, 0.3])
      m.glass(GLASS[0], 0.42, 0.5, 21 + k, { rooms: ROOMS.flat, spandrel: 0, joints: 1 }); q(m, 7.15, 9.05, y + 0.02, t - 0.55, -1.46, 1, k, 3, k + 0.95); q(m, 10, 11.7, y + 0.02, t - 0.55, -1.46, 4, k, 6, k + 0.95); glassRail(m, 7.05, 9.1, y, 1.05, 0.12); glassRail(m, 9.95, 11.75, y, 1.05, 0.12) }
    // storey added in 2025: cream wall, wide, narrow, narrow, wide opening (seen from the air)
    punched(m, 0, L, F[4], TOP, [[1.2, 4.8], [6.6, 8.3], [9.6, 11.3], [12.7, 16.4]], [[F[4] + 0.75, F[4] + 2.65]], { col: CREAM, age: 0.35 }, { d: 0.35, frame: 0x3a3e41, panes: 2, seed: 9 }); m.look({ col: GREY, rough: 0.6 }); slab(m, -0.1, L + 0.1, F[4] - 0.12, F[4] + 0.1, 0, 0.32, 'n'); slab(m, -0.15, L + 0.15, TOP - 0.25, TOP, 0, 0.3, 'n')
    // street floor: drive down to the car park at the left, glazed front set back 2.6 m behind it; steps up at the right. guess: what is sold behind the glass
    const gy = ground(ctx, B), fl = Math.max(gy, ground(ctx, A)) + 0.95; m.look({ tex: 20, col: 0x8f8d88, rough: 0.9, age: 0.6 }); q(m, 0, 1.6, g, F[0] - 0.4, 0); slab(m, 0, 4.2, F[0] - 0.4, F[0], -2.6, 0.25, 'n'); slab(m, 4.2, L, F[0] - 0.4, F[0], -2.6, 1.3, 'n')
    m.look({ col: 0x202326, rough: 0.8 }); q(m, 1.6, 6.4, g, F[0] - 0.4, -2.6); m.glass(0x35444b, 0.35, 0.85, 6, { spandrel: 0.1, rooms: ROOMS.shop, joints: 2 }); q(m, 6.4, L - 0.6, fl, F[0] - 0.4, -2.6, 0, 0, 6, 1); if (!fine()) return
    m.look({ tex: 22, col: 0x55585b, rough: 0.35 }); slab(m, 6.4, L, g, fl, -2.6, 0.15, 'n'); for (const x of [1.6, 6.2, 11.4, L - 0.5]) slab(m, x - 0.3, x + 0.3, g, F[0] - 0.4, -0.5, 0.05, 'bt'); m.look({ tex: 20, col: 0xa7a49c, rough: 0.9, age: 0.5 }); const n = 5; for (let i = 0; i < n; i++) slab(m, 8, 16.6, g, fl - (i + 1) * (fl - gy) / (n + 1), 0.15 + i * 0.34, 0.15 + (i + 1) * 0.34, 'nb')
    m.look({ col: 0xb9bcbd, metal: 0.5, rough: 0.4 }); for (const x of [8.1, 12.3, 16.5]) { m.bar([x, fl, 0.1], [x, fl + 0.95, 0.1], 0.025, 0.025, 4); m.bar([x, gy, 1.8], [x, gy + 0.95, 1.8], 0.025, 0.025, 4); m.bar([x, fl + 0.95, 0.1], [x, gy + 0.95, 1.8], 0.025, 0.025, 4) }
    m.look({ col: 0x23282b, rough: 0.5 }); for (const x of [9.6, 11, 12.4]) slab(m, x - 0.04, x + 0.04, fl, fl + 2.5, -2.58, -2.48, 'n'); slab(m, 9.6, 12.4, fl + 2.5, fl + 2.6, -2.58, -2.48, 'n'); m.look({ col: 0xfff2d8, glow: 0.8 }); for (let i = 0; i < 5; i++) { const x = 3 + i * 2.8; m.quad([x - 0.12, F[0] - 0.41, -1.3], [x + 0.12, F[0] - 0.41, -1.3], [x + 0.12, F[0] - 0.41, -0.7], [x - 0.12, F[0] - 0.41, -0.7]) }
  })
}
export function south(m: Mesher, ctx: Ctx) {
  const [A, B] = faces(RING)[0], g = under(ctx, RING), rows = floors(F.slice(0, 4), 0.9, 2.6)
  on(m, A, B, L => {
    paint(m, { col: 0x8f8d88, tex: 20, age: 0.7 }); q(m, 0, L, g, F[0], 0)
    punched(m, 0, 10.4, F[0], F[4], [[1.5, 3.5], [5.2, 7.2]], rows, { col: CREAM, age: 0.5 }, { frame: 0x33383b, seed: 31 }); punched(m, 12.3, 15.8, F[0], F[4], [[13, 14.9]], rows, { col: CREAM, age: 0.4 }, { frame: 0x33383b, seed: 32 }); punched(m, 17.3, 21.1, F[0], F[4], [[18.2, 20.2]], rows, { col: CREAM, age: 0.4 }, { frame: 0x33383b, seed: 33 })
    m.look({ tex: 23, col: GREY, rough: 0.6, age: 0.4 }); if (fine()) for (const y of F.slice(1, 4)) { slab(m, 0, 10.4, y - 0.35, y + 0.35, 0, 0.06, 'nwe') } slab(m, 10.4, 12.3, F[0], F[4], 0, 0.45, 'nb'); m.look({ tex: 17, col: 0x9d9c99, rough: 0.8, age: 0.4 }); slab(m, 15.8, 17.3, F[0], F[4], 0, 0.45, 'nb')
    m.look({ tex: 22, col: 0x3a3c40, rough: 0.45, age: 0.3 }); slab(m, 21.1, 24.6, F[0] - 0.4, F[4], 0, 0.3, 'nb'); curtain(m, 24.6, L, F, 1.7, GLASS, { seed: 34, rooms: ROOMS.flat, mull: 0x34393c, band: GREY, bandH: 0.5 })
    punched(m, 0, L, F[4], TOP, [[1.6, 3.4], [5.3, 7.1], [11, 12.8], [14, 15.8], [19, 20.6], [26.4, 28]], [[F[4] + 0.8, F[4] + 2.5]], { col: CREAM, age: 0.4 }, { d: 0.3, frame: 0x3a3e41, seed: 35 }); m.look({ col: GREY, rough: 0.6 }); slab(m, -0.1, L + 0.1, F[4] - 0.12, F[4] + 0.1, 0, 0.5, 'n'); slab(m, -0.15, L + 0.15, TOP - 0.25, TOP, 0, 0.3, 'n')
    // TANVI TOWERS, one letter under the other
    const T = 'TANVI TOWERS', h = 0.72; m.look({ col: 0xf4f5f4, rough: 0.5, glow: 0.7 }); if (fine()) [...T].forEach((c, i) => { if (c !== ' ') letters(m, c, 22.85, 17.35 - i * 0.98, 0.3, h, 0.1, 0.19) })
  })
}
/** guess: north and west side, seen from nowhere; plain cream with one kind of window. */
export function back(m: Mesher, ctx: Ctx) {
  const g = under(ctx, RING), f = faces(RING); for (const [k, n] of [[2, 7], [3, 4]] as const) on(m, f[k][0], f[k][1], L => { paint(m, { col: 0x8f8d88, tex: 20, age: 0.7 }); q(m, 0, L, g, F[0], 0); punched(m, 0, L, F[0], TOP, spread(0.8, L - 0.8, n, 1.7), floors(F, 0.9, 2.5), { col: CREAM, age: 0.6 }, { frame: 0x33383b, ledge: 0.35, seed: 40 + k, skip: (c, r) => rnd(c * 7 + r * 3 + k) < 0.12 }) })
}
export function roof(m: Mesher) {
  parapet(m, RING, TOP - 0.55, TOP, 0.25, 0xb9b5aa, 0xbdb9ae); head(m, 514.6, TOP - 0.55, 404.3, 6.2, 5, 2.6, 183, { col: 0xb8b2a4, age: 0.6 }, 1.4); if (!fine()) return
  for (const [x, z] of [[511.8, 409.6], [513.4, 409.7], [511.9, 411.2]]) tank(m, x, TOP - 0.55, z, 0.7, 1.5, 0xe9ebe9); tank(m, 515, TOP + 2.25, 403.8, 0.75, 1.5); m.look({ tex: 28, rough: 0.5, metal: 0.5 }); for (const [x, z] of [[524, 404], [526.4, 404.2], [528.8, 404.3]]) m.box(x, TOP - 0.45, z, 1.5, 1.2, 0.8, 'b')
}
