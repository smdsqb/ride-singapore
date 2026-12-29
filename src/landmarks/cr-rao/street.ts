import type { Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { along, dist, fine, ground, inset, low, on, type P, pane, parapet, plot, q, slab, walls } from './frame'
import { board, panel, plaster, sheet, shops, tanks, trim, windows } from './shops'
/** West side of the road: Shah Ghouse, ICICI, the grey house behind, Pakwan Grand, the square house on the slope and its sheds. Shapes, storeys and colours from picture 23, places from the mapped outlines (dossier: they may stand 8 m nearer to the road). */
export const SHAH = plot([-673.6, 1268.2], [-716, 1229], 14), SHT = 19.3
export function shah(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, SHAH), g = ground(ctx, along(SHAH[0], SHAH[1], 28, 1)); walls(m, SHAH, (i, L) => {
    if (i === 0) {
      const y = 7.6; panel(m, 0x3b3f45); q(m, 0, L, y, SHT, 0); shops(m, 3.4, L - 3, lo, g, y, 6.4, 3, 0x4a4e53); panel(m, 0x34383d); slab(m, 0, 3.4, lo, SHT + 0.5, 0, 0.3); slab(m, L - 3, L, lo, SHT + 0.3, 0, 0.3); trim(m); slab(m, 2, 3.2, 8.4, 17.6, 0.3, 0.4)
      m.glass(...PANE.petrol, 0.5, 5, { spandrel: 0.12, joints: 1 }); pane(m, 3.8, 35, 13, 18, 0.06, 1.5, 7.9, 3.4); pane(m, 3.8, 26, 8.9, 12.2, 0.06, 1.5, 7.9, 3.4); pane(m, 36.4, L - 3.4, 9.2, 18, 0.06, 1.5, 7.9, 3.4)
      trim(m, 0xd3d6d6); slab(m, 3.6, L - 3.2, 18.05, 18.5, 0, 0.55); slab(m, 3.6, 35.2, 12.3, 12.75, 0, 0.4); slab(m, 35.2, 36.2, 8.9, 18.05, 0, 0.35); if (fine()) for (let i = 0; i < 7; i++) slab(m, 27 + i * 1.25, 27.35 + i * 1.25, 8.9, 12.3, 0, 0.45, 'nbt')
      board(m, 27, 53, 7.55, 8.8, 'SHAH GHOUSE CAFE & RESTAURANT', 0x7a1f22); board(m, 4, 17, 7.6, 8.7, 'RAMANA FIRE WORKS', 0xa8321c, 0xffe9a8); board(m, 18, 26, 7.75, 8.7, '', 0x2d3c55); trim(m, 0x8d9296); slab(m, 3.4, L - 3, 7.2, 7.5, 0, 1.3)
    } else if (i === 3) { panel(m, 0x3b3f45); q(m, 0, L, lo, SHT, 0); trim(m); slab(m, L - 3.6, L - 2.4, 15.2, 18.6, 0, 0.1); windows(m, [L - 4.4], [5.2, 8.3, 11.4, 14.2], 1.3, 1.5, 7, 0xeeeeea); if (fine()) { trim(m, 0xc9d3d6); for (const y of [5.2, 8.3, 11.4, 14.2]) q(m, L - 5, L - 3.8, y + 0.75, y + 1.45, 0.04) } }
    else { plaster(m, 0xa7a49c); q(m, 0, L, lo, SHT, 0); if (fine()) windows(m, i === 2 ? Array.from({ length: 9 }, (_, k) => 5 + k * 6) : [4, 10], [5, 8.6, 12, 15.2], 1.4, 1.3, 9 + i) }
  })
  parapet(m, SHAH, SHT - 1.1, SHT, 0.25, 0x9fa09c, 0x9c9890); on(m, SHAH[0], SHAH[1], () => { sheet(m, 7, 24, -6, -10.5, SHT + 1.2, SHT + 1.9, 0xa9a69c, 0xc7c4ba); sheet(m, 25, 33, -8, -13, SHT + 1.3, SHT + 1.9, 0x3f86c4); sheet(m, 40, 54, -5, -12, SHT + 1.2, SHT + 2, 0x4a8fc9, 0xb5b2a8); tanks(m, [[3, -8], [36, -7], [38, -7]], SHT - 1.1) })
}
/** OSM way 356275332: near-black glass between ten white fins, ground floor and five storeys, blue sheds on the roof. "Full Stack Academy" is read off the picture, the bank from OpenStreetMap. */
export const ICICI: readonly P[] = [[-632.8, 1305.4], [-656.3, 1288.6], [-661, 1295], [-637.5, 1311.8]], IT = 22.6
export function icici(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, ICICI), g = ground(ctx, along(ICICI[0], ICICI[1], 14, 1)); walls(m, ICICI, (i, L) => {
    if (i === 0) {
      m.glass(...PANE.nearBlack, 0.5, 13, { spandrel: 0.12, joints: 1 }); pane(m, 0, L, 7.6, IT - 0.6, 0, 1.4, 7.6, 3); shops(m, 0.62, L - 0.62, lo, g, 7, 5.6, 21, 0x2c2f33); panel(m, 0x25282c); slab(m, 0, 0.6, lo, IT - 0.02, -0.2, 0.25, 'nb'); slab(m, L - 0.6, L, lo, IT - 0.02, -0.2, 0.25, 'nb'); slab(m, 0.6, L - 0.6, IT - 0.6, IT - 0.02, -0.2, 0.25); slab(m, 0, L, 7, 7.62, 0, 0.9)
      trim(m, 0xe9ebea); if (fine()) for (let k = 0; k < 10; k++) slab(m, 3.4 + k * 2.6, 3.52 + k * 2.6, 7.62, IT - 0.6, 0, 0.3, 'nbt'); if (fine()) for (let k = 0; k < 8; k++) { const x = 1.6 + k * 1.15; m.quad([x, IT - 2.6, 0.34], [x + 0.4, IT - 2.6, 0.34], [x + 1.3, IT - 0.7, 0.34], [x + 0.9, IT - 0.7, 0.34]) }
      board(m, 12, 28, IT - 2.4, IT - 0.9, 'FULL STACK ACADEMY', 0x1d2023, 0xf4f4f0, 0.32); board(m, 8, 20.5, 7.72, 9.1, 'ICICI BANK', 0x8f3a1c, 0xfbf3e4, 0.32)
    } else if (i === 3) { plaster(m, 0xd8d2c5, 0.5); q(m, 0, L - 3.4, lo, IT, 0); panel(m, 0x25282c); slab(m, L - 3.4, L, lo, IT - 0.02, 0, 0.15); m.push().move(0, 0, 0.15); windows(m, [L - 1.7], [5, 8.6, 11.7, 14.8, 17.9], 1.4, 1.5, 15, 0xeeeeea); m.pop() }
    else { plaster(m, 0xc9c4b8); q(m, 0, L, lo, IT, 0); if (fine()) windows(m, i === 2 ? [4, 9, 14, 19, 24] : [4], [8.6, 11.7, 14.8, 17.9], 1.3, 1.2, 17 + i) }
  })
  parapet(m, ICICI, IT - 1.2, IT, 0.25, 0xb9b6ad, 0x8f8c85); on(m, ICICI[0], ICICI[1], () => { sheet(m, 3.5, 22, -3, -7.4, IT + 0.9, IT + 1.6, 0x4f93d1, 0xc2beb3); sheet(m, 22.5, 28, -1.2, -6, IT + 0.7, IT + 1.1, 0xa5a6a2) })
}
/** OSM way 356275204, the three-storey house behind the bank. */
export const GREY: readonly P[] = [[-646.4, 1319.3], [-675.3, 1297.1], [-687.5, 1312.8], [-658.5, 1335]], GT = 13.6
export function grey(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, GREY); walls(m, GREY, (i, L) => { plaster(m, 0xb9b5aa); q(m, 0, L, lo, GT, 0); windows(m, Array.from({ length: Math.floor(L / 4) }, (_, k) => 2.6 + k * 4), [5.4, 8.3, 11.1], 1.6, 1.3, 23 + i); if (fine()) { trim(m, 0xa7a398); for (const y of [7.4, 10.3]) slab(m, 0, L, y, y + 0.25, 0, 0.25) } })
  parapet(m, GREY, GT - 1, GT, 0.25, 0xb3afa4, 0xa8a49a); if (fine()) on(m, GREY[0], GREY[1], () => { plaster(m, 0xaaa69b); m.box(24, GT - 1, -6, 6, 3.4, 5); m.box(8, GT - 1, -13, 3, 1.4, 2.4); tanks(m, [[30, -5], [32, -5]], GT - 1) })
}
/** Pakwan Grand (OpenStreetMap) and Zafrani Mandi (label of the picture) in one low house: panels, a strip of windows, a big framed square on the south-east end, green roof there. */
export const PAK = plot([-617.3, 1324.3], [-636.2, 1310.8], 10.7), PT = 11.4
export function pakwan(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, PAK), g = ground(ctx, along(PAK[0], PAK[1], 10, 1)); walls(m, PAK, (i, L) => {
    if (i === 0) { panel(m, 0x8a8780); q(m, 0, L, 6.4, PT, 0); shops(m, 0.8, L - 0.6, lo, g, 6.4, 5.5, 31, 0x6d6a64); panel(m, 0x55575a); slab(m, 0, 0.8, lo, PT, 0, 0.25); slab(m, L - 0.6, L, lo, PT, -0.1, 0.2, 'nb'); m.glass(0x2f434b, 0.45, 0.6, 33, { spandrel: 0, rooms: ROOMS.shop }); pane(m, 1.6, L - 1.4, 7.6, 9.3, 0.05, 1.5, 7.6, 1.7); board(m, 7, 22, 9.7, 11.1, 'PAKWAN GRAND', 0x4a4c4e); board(m, 1.4, 12.5, 6.3, 7.4, 'ZAFRANI MANDI', 0x5d2a1a, 0xf6d9a0); trim(m, 0xc6cfcd); slab(m, 0.8, L - 0.6, 5.9, 6.15, 0, 2.2) }
    else { plaster(m, i === 3 ? 0x77756f : 0xb7b3a9); q(m, 0, L, lo, PT, 0); if (i === 3) { trim(m, 0xcfc7b4); slab(m, L / 2 - 2.3, L / 2 + 2.3, 5.4, 10, 0, 0.18); m.look({ col: 0x6d5a45, rough: 0.7 }); q(m, L / 2 - 1.9, L / 2 + 1.9, 5.8, 9.6, 0.2); trim(m, 0xcfc7b4); if (fine()) m.push().move(L / 2, 7.7, 0.22).roll(45).box(0, -1, 0, 2, 2, 0.06, 'nb').pop() } }
  })
  parapet(m, PAK, PT - 0.9, PT, 0.22, 0xa9a69c, 0x97938a); on(m, PAK[0], PAK[1], () => { sheet(m, 0.6, 7.4, -0.8, -9.8, PT + 0.25, PT + 0.55, 0x7fa883); if (fine()) { plaster(m, 0xaaa69b); m.box(19, PT - 0.9, -7, 5, 2.6, 4) } })
}
/** OSM way 356275108: square house in two steps on the slope, solar panels on the roof (label "Tatwa Masi Yoga Kendra" in the picture). */
export const TAT: readonly P[] = [[-737.7, 1301.7], [-722.1, 1271.3], [-750, 1257.1], [-765.6, 1287.5]], TL = 14.8, TT = 19
export function tatwa(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, TAT), up = inset(TAT, 2.8); walls(m, TAT, (i, L) => { plaster(m, 0xb1aca2); q(m, 0, L, lo, TL, 0); windows(m, Array.from({ length: 6 }, (_, k) => 3.4 + k * (L - 6.8) / 5), [7.6, 11], 2.4, 1.5, 41 + i); if (fine()) { trim(m, 0xc7c3b8); slab(m, 0, L, 9.9, 10.2, 0, 0.5); slab(m, 0, L, TL - 0.4, TL, 0, 0.5) } })
  parapet(m, TAT, TL - 0.7, TL, 0.3, 0xb1aca2, 0xb4b0a6); walls(m, up, (i, L) => { plaster(m, 0xbbb7ad); q(m, 0, L, TL - 0.7, TT, 0); windows(m, Array.from({ length: 5 }, (_, k) => 3 + k * (L - 6) / 4), [16], 2.6, 1.3, 47 + i) }); parapet(m, up, TT - 0.6, TT, 0.3, 0xbbb7ad, 0xc4c0b6)
  on(m, TAT[0], TAT[1], () => { m.look({ col: 0x39414a, rough: 0.35, metal: 0.2 }); for (let i = 0; i < (fine() ? 6 : 1); i++) { const w = fine() ? 2.3 : 15; m.quad([9 + i * 2.6, TT + 0.2, -9], [9 + i * 2.6 + w, TT + 0.2, -9], [9 + i * 2.6 + w, TT + 2, -21], [9 + i * 2.6, TT + 2, -21]) } })
}
/** Yard between them: two blue gable roofs and a flat white one; mapped by the height raster. */
export const SHED: readonly P[] = [[-695.9, 1291.4], [-705.3, 1287.2], [-710.7, 1299.1], [-701.3, 1303.4]], FLAT: readonly P[] = [[-707.6, 1286.6], [-713.1, 1284.1], [-720.9, 1301.4], [-715.4, 1303.9]], LEAN: readonly P[] = [[-707.4, 1299.6], [-713, 1297], [-715.4, 1303.9], [-708.8, 1306.9]]
export function sheds(m: Mesher, ctx: Ctx) {
  for (const [r, top, col] of [[SHED, 9.3, 0xc6c2b7], [FLAT, 11.4, 0xbfbbb1], [LEAN, 9.6, 0x8b8a84]] as const) { const lo = low(ctx, r); walls(m, r, (i, L) => { plaster(m, col); q(m, 0, L, lo, top, 0); if (fine() && L > 6) windows(m, [L * 0.3, L * 0.7], [top - 2.4], 1.2, 1.1, 53 + i) }) }
  plaster(m, 0xe0ddd3).cap(FLAT, 11.42); const L = dist(SHED[0], SHED[1]), D = dist(SHED[1], SHED[2]); on(m, SHED[0], SHED[1], () => { m.look({ tex: TEX.corrugated, col: 0x3f86c4, rough: 0.5, age: 0.4 }).quad([-0.5, 9.3, 0.5], [L / 2, 10.9, 0.5], [L / 2, 10.9, -D - 0.5], [-0.5, 9.3, -D - 0.5]).quad([L / 2, 10.9, 0.5], [L + 0.5, 9.3, 0.5], [L + 0.5, 9.3, -D - 0.5], [L / 2, 10.9, -D - 0.5]); plaster(m, 0xc6c2b7); m.quad([0, 9.3, 0], [L, 9.3, 0], [L / 2, 10.85, 0], [L / 2, 10.85, 0]) }); m.look({ tex: TEX.corrugated, col: 0x4a90cf, rough: 0.5, age: 0.5 }).cap(LEAN, 9.65)
}
