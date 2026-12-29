import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { letters } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { ac, along, dist, faces, fine, floors, glassRail, green, head, inset, on, type P, paint, parapet, punched, q, rail, rnd, slab, spread, tank, under } from './frame'
/** White flats on the back lane (way 746947571). Outline 4.5 m north of the map's, as solved from three pictures. */
export const WB: readonly P[] = [[471.2, 354.2], [494.7, 358.2], [497.2, 343.7], [473.7, 339.8]]
const WY = [9.8, 13, 16.2, 19.4, 22.6], WT = 26.1, WHITE = { col: 0xdedcd5, age: 0.7 }
export function white(m: Mesher, ctx: Ctx) {
  const f = faces(WB), g = under(ctx, WB); for (let k = 0; k < 4; k++) on(m, f[k][0], f[k][1], L => {
    const n = k % 2 ? 4 : 6, c = spread(0.8, L - 0.8, n, 1.45), bal = (i: number, r: number) => (k === 1 ? i === 1 || i === 2 : i % 3 === 1) && r >= 0; punched(m, 0, L, g, WT, c, floors(WY, 0.85, 2.35), WHITE, { frame: k < 2 ? 0x55595b : undefined, seed: 130 + k, ledge: k < 2 ? 0.4 : 0, skip: (i, r) => k !== 1 && i % 3 === 2 && r === 1 })
    m.look({ tex: 18, col: 0xcfccc4, rough: 0.85, age: 0.7 }); for (const y of WY) if (fine()) slab(m, 0, L, y - 0.16, y, 0, 0.1, 'n'); WY.forEach((y, r) => c.forEach((w, i) => { if (!bal(i, r) || !fine() && k > 1) return; m.look({ tex: 18, col: 0xe2e0d9, rough: 0.85, age: 0.6 }); if (!fine()) { q(m, w[0] - 0.6, w[1] + 0.6, y - 0.16, y + 0.1, 1.2); return } slab(m, w[0] - 0.6, w[1] + 0.6, y - 0.16, y, 0, 1.2, 'n'); rail(m, w[0] - 0.6, w[1] + 0.6, y, 1, 1.15, 0x5a5e60); m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.16, col: 0x5a5e60, rough: 0.5 }, BUCKET.CUT); for (const x of [w[0] - 0.57, w[1] + 0.57]) m.quad([x, y, 0], [x, y, 1.15], [x, y + 1, 1.15], [x, y + 1, 0]) }))
    if (fine()) WY.forEach((y, r) => { if (rnd(r * 7 + k) > 0.35) ac(m, c[(r + k) % n][1] + 0.75, y + 0.5) })
  })
  // street floor of the lane side: shutters and a door. guess
  if (fine()) on(m, f[1][0], f[1][1], L => { const y = under(ctx, WB) + 0.55; for (const x of [1, 5.2, 11]) { m.look({ tex: 26, col: x > 5 && x < 6 ? 0x6b7f93 : 0x9b9d9c, rough: 0.6, age: 0.6 }); q(m, x, x + 2.8, y, 9.1, 0.02); m.look({ tex: 18, col: 0xc6c3ba, rough: 0.85, age: 0.7 }); slab(m, x - 0.15, x + 2.95, 9.1, 9.3, 0, 0.6, 'n') } m.look({ col: 0x4b3a2e, rough: 0.6 }); q(m, 8.9, 10, y, 8.9, 0.02); void L })
  parapet(m, WB, WT - 0.9, WT, 0.2, WHITE.col, 0xb3ada1); head(m, 480.5, WT - 0.9, 348.6, 5.4, 4, 3.7, 80, WHITE); if (!fine()) return
  // solar heater, tanks, washing-line posts, plants at the south-east corner
  m.look({ col: 0x1c2733, rough: 0.2 }); m.quad([487, WT - 0.5, 353.2], [489.4, WT - 0.5, 353.6], [489.7, WT + 0.6, 351.9], [487.3, WT + 0.6, 351.5]); m.look({ col: 0xd4d7d8, metal: 0.5, rough: 0.35 }); m.bar([487.2, WT + 0.75, 351.5], [489.8, WT + 0.75, 351.9], 0.24, 0.24, 8, true); for (const [x, z] of [[476, 351.6], [477.6, 351.9], [476.3, 350]]) tank(m, x, WT - 0.9, z); tank(m, 479.8, WT + 2.98, 348.4, 0.7, 1.4)
  on(m, along(WB[0], WB[1], 15, -0.9), along(WB[0], WB[1], 22.6, -0.9), L => green(m, 0, L, WT - 0.8, 0, 1.3, 0x4d6f33, 131))
}
/** LA PALAZZO Apartments B (OpenStreetMap way 746947572; the name can also be read in the photo of January 2025). */
export const LP: readonly P[] = [[477.8, 336.2], [499, 339.5], [501.4, 324.7], [480.1, 321.3]]
const LY = [10.1, 13.4, 16.8, 20.2], LT = 24.6, CREAM = { col: 0xd8cfb8, age: 0.55 }, FRAME = 0x74777d, TERRA = 0xa85f42
export function palazzo(m: Mesher, ctx: Ctx) {
  const f = faces(LP), g = under(ctx, LP); on(m, f[1][0], f[1][1], L => {
    // stilts for the cars, then cream floors with a grey-blue field, grey and terracotta frames above
    m.look({ col: 0x3a3a3a, rough: 0.9 }); q(m, 0, L, g, LY[0] - 0.3, -4.5); m.look({ tex: 17, col: 0xc9c3b2, rough: 0.85, age: 0.5 }); slab(m, 0, L, LY[0] - 0.4, LY[0], -4.5, 0.12, 'n'); if (fine()) for (const x of [0.3, 3.9, 7.5, 11.1, L - 0.3]) slab(m, x - 0.25, x + 0.25, g, LY[0] - 0.4, -0.7, 0, 'bt')
    punched(m, 0, L, LY[0], LY[2], [[1.2, 3], [5, 6.9], [10.9, 13.1]], [[LY[0] + 0.9, LY[0] + 2.5], [LY[1] + 0.9, LY[1] + 2.5]], CREAM, { frame: 0x3b3f42, seed: 141, ledge: 0.35 }); m.look({ tex: 17, col: 0x6d7f92, rough: 0.8, age: 0.4 }); slab(m, 7.4, 10.3, LY[0], LY[2] - 0.15, 0, 0.12, 'nb')
    punched(m, 0, 8.6, LY[2], LT, [[0.7, 3.7], [4.7, 7.7]], [[LY[2] + 0.5, LY[2] + 2.8], [LY[3] + 0.5, LY[3] + 2.8]], { col: 0xc4c2bd, age: 0.4 }, { d: 0.4, frame: 0xe8e9e7, panes: 3, seed: 142 }); m.look({ tex: 17, col: FRAME, rough: 0.8, age: 0.4 }); for (const [a, b, c, d] of [[-0.05, 8.6, LY[2] - 0.2, LY[2] + 0.25], [-0.05, 8.6, LT - 0.75, LT + 0.05], [-0.05, 0.4, LY[2], LT], [4, 4.45, LY[2], LT]]) slab(m, a, b, c, d, 0, 0.55, 'n')
    // terracotta frame round two balconies at the north end
    m.look({ tex: 17, col: 0xb4b0a6, rough: 0.85 }); q(m, 8.6, L, LY[2], LT, -1.4); m.glass(0x3c484d, 0.4, 0.55, 143, { spandrel: 0, joints: 1, rooms: ROOMS.flat }); for (const y of [LY[2], LY[3]]) q(m, 9.6, L - 0.8, y + 0.05, y + 2.4, -1.36, 0, 0, 3, 1); m.look({ tex: 17, col: TERRA, rough: 0.8, age: 0.35 }); for (const [a, b, c, d] of [[8.6, L + 0.05, LY[2] - 0.35, LY[2] + 0.02], [8.6, L + 0.05, LT - 0.7, LT + 0.1], [8.6, 9.1, LY[2], LT], [L - 0.45, L + 0.05, LY[2], LT]]) slab(m, a, b, c, d, -1.4, 0.7, 'n'); m.look({ tex: 17, col: 0xd9d6cd }); slab(m, 9.1, L - 0.45, LY[3] - 0.16, LY[3], -1.4, 0.4, 'n'); for (const y of [LY[2], LY[3]]) glassRail(m, 9.1, L - 0.45, y + 0.02, 1, 0.35)
    if (!fine()) return; m.look({ col: 0x2f3336, rough: 0.5, glow: 0.3 }); letters(m, 'LA PALAZZO', 4.3, LT - 0.62, 0.55, 0.5, 0.06, 0.16)
  })
  for (const k of [0, 2, 3]) on(m, f[k][0], f[k][1], L => { const n = k === 3 ? 3 : 5, c = spread(0.8, L - 0.8, n, 1.5); punched(m, 0, L, g, LT, c, floors(LY, 0.9, 2.4), CREAM, { frame: k ? undefined : 0x3b3f42, seed: 144 + k, ledge: k ? 0 : 0.4 }); if (!fine()) return; m.look({ tex: 17, col: FRAME, rough: 0.8, age: 0.4 }); for (const y of LY) slab(m, 0, L, y - 0.14, y, 0, 0.09, 'n'); LY.forEach((y, r) => { if (r % 2 === k % 2) ac(m, c[r % n][1] + 0.7, y + 0.5) }) }) // guess: these three sides
  parapet(m, LP, LT - 0.5, LT, 0.2, 0xc9c5ba, 0xb0aa9d); head(m, 486, LT - 0.5, 330.4, 5.2, 4, 2.7, 80, CREAM); if (!fine()) return; const i = inset(LP, 0.35); for (const [a, b] of faces(i)) on(m, a, b, L => rail(m, 0, L, LT, 1.05, 0, 0x6f7476)); for (const [x, z] of [[482, 325.4], [483.6, 325.7], [482.2, 327]]) tank(m, x, LT - 0.5, z, 0.68, 1.4, 0x25282a); green(m, 490, 498, LT - 0.4, 336.6, 0.9, 0x55763a, 146)
}
/** House with white balcony bands in S curves before dark glass (raster outline v3413c1165e), seen from the lake and from the air. */
export const CU: readonly P[] = [[488, 316.8], [501.8, 317.6], [502.6, 304.8], [488.8, 304]]
const CY = [8.2, 11.4, 14.6, 17.9, 21.2], CT = 24.6
/** How far the band stands out at x along a wall L long, floor k. */
const wave = (x: number, L: number, k: number) => 0.95 + 0.55 * Math.sin(x / L * Math.PI * 2 + (k % 2 ? Math.PI : 0))
export function curved(m: Mesher, ctx: Ctx) {
  const f = faces(CU), g = under(ctx, CU); for (const k of [0, 1]) on(m, f[k][0], f[k][1], L => {
    m.glass(0x2a363c, 0.48, 0.5, 151 + k, { spandrel: 0, joints: 1, rooms: ROOMS.flat }); q(m, 0, L, CY[0], CT, 0, 0, 0, 9, 5); m.look({ tex: 17, col: 0x8a8883, rough: 0.85, age: 0.6 }); q(m, 0, L, g, CY[0], 0); const n = fine() ? 18 : 4
    for (let r = 0; r < 5; r++) for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, za = wave(a, L, r), zb = wave(b, L, r), y = CY[r] - 0.35, t = y + 1.15; m.look({ tex: 17, col: 0xe9e8e3, rough: 0.75, age: 0.35 }); m.quad([a, y, za], [b, y, zb], [b, t, zb], [a, t, za]); if (!fine()) continue; m.quad([a, t, za], [b, t, zb], [b, t, zb - 0.16], [a, t, za - 0.16]); m.quad([a, y, 0], [b, y, 0], [b, y, zb], [a, y, za]); if (fine()) { m.quad([b, y, zb - 0.16], [a, y, za - 0.16], [a, t, za - 0.16], [b, t, zb - 0.16]); m.quad([a, y + 0.35, za - 0.16], [b, y + 0.35, zb - 0.16], [b, y + 0.35, 0], [a, y + 0.35, 0]) } }
    m.look({ tex: 17, col: 0xe9e8e3, rough: 0.75, age: 0.35 }); for (let r = 0; r < 5; r++) { const y = CY[r] - 0.35, t = y + 1.15, u = wave(0, L, r), v = wave(L, L, r); m.quad([0, y, 0], [0, y, u], [0, t, u], [0, t, 0]); m.quad([L, y, v], [L, y, 0], [L, t, 0], [L, t, v]) } slab(m, -0.2, L + 0.2, CT - 0.3, CT + 0.5, 0, 1.1, 'n')
  })
  for (const k of [2, 3]) on(m, f[k][0], f[k][1], L => punched(m, 0, L, g, CT, spread(0.8, L - 0.8, 4, 1.4), floors(CY.slice(0, 5), 0.8, 2.3), { col: 0xd9d7d0, age: 0.65 }, { frame: 0x4a4e50, ledge: 0.35, seed: 153 + k })) // guess: north and west side
  parapet(m, CU, CT - 0.4, CT + 0.5, 0.2, 0xe0dfd9, 0xb0aa9d); m.look({ tex: 25, col: 0x9aa3a8, rough: 0.6, age: 0.6 }).box(495.6, CT + 1.9, 310.6, 9, 0.12, 8, ''); if (!fine()) return; m.look({ col: 0x6c7173, metal: 0.4, rough: 0.5 }); for (const x of [491.4, 499.8]) for (const z of [307, 314.2]) m.bar([x, CT - 0.4, z], [x, CT + 1.9, z], 0.06, 0.06, 5); tank(m, 490.4, CT - 0.4, 306, 0.7, 1.4); void dist; void paint
}
