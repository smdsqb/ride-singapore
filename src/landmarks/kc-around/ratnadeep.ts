import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { letters } from '../../build/letters'
import { fine, on, type P, parapet, q, slab } from './frame'
import { ac, punched, room, rows, tank } from './kit'
/** Ratnadeep: supermarket on the ground floor, four office floors above. Cream plaster; the road side and the south-east corner are one dark glass front in a cream frame over a white ledge; a blank stair shaft at the south-west corner. Heights read off picture 04 (+-0.5 m). */
export const RING: readonly P[] = [[522.8, 308.7], [551.8, 310.8], [554.4, 275.3], [525.4, 273.2]]
const LEDGE = 5.75, G0 = 6.8, GT = 18.8, FH = (GT - G0) / 4, BAND = 20.9, RAIL = 22.4, SHAFT = 23.7, CREAM = 0xd8ccb2, WHITE = 0xe6e3da
const cream = (m: Mesher) => () => { m.look({ tex: 18, col: CREAM, rough: 0.88, age: 0.65 }) }
/** Dark glass from x0 to x1 with upright joints, cream band, open slot and rail above it, ledge below. */
function front(m: Mesher, x0: number, x1: number, seed: number) {
  const n = Math.round((x1 - x0) / 1.5); m.glass(...PANE.nearBlack, 0.5, seed, { spandrel: 0.24, joints: 1 }); q(m, x0, x1, G0, GT, -0.12, 0, 0, n, 4)
  if (!fine()) return; m.look({ col: 0x24292c, rough: 0.45, metal: 0.4 }); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; slab(m, x - 0.03, x + 0.03, G0, GT, -0.12, -0.03, 'nbt') } for (let k = 1; k < 4; k++) slab(m, x0, x1, G0 + k * FH - 0.04, G0 + k * FH + 0.04, -0.12, -0.05, 'n')
  cream(m)(); m.quad([x0, GT, -0.12], [x1, GT, -0.12], [x1, GT, 0], [x0, GT, 0])
}
function crown(m: Mesher, L: number, x0 = 0) {
  cream(m)(); q(m, x0, L, GT, BAND, 0, x0, 0); m.look({ tex: 18, col: WHITE, rough: 0.8, age: 0.6 }); slab(m, x0, L + 0.25, BAND - 0.25, BAND, 0, 0.25, 'n'); slab(m, x0, L + 0.15, RAIL - 0.4, RAIL, -0.35, 0.15, '')
  const n = Math.round((L - x0) / 4.6); for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.2, x0 + 0.2 + (L - x0 - 0.4) * i / n); slab(m, x - 0.2, x + 0.2, BAND, RAIL - 0.4, -0.35, 0, 'bt') }
}
export function east(m: Mesher) {
  on(m, RING[1], RING[2], L => {
    cream(m)(); slab(m, 0, 0.55, G0, GT, -0.12, 0, 'nbtw'); slab(m, L - 0.55, L, G0, GT, -0.12, 0, 'nbte'); front(m, 0.55, L - 0.55, 31); crown(m, L)
    m.look({ tex: 18, col: WHITE, rough: 0.75, age: 0.6 }); slab(m, -0.3, L + 0.3, LEDGE, G0, -0.12, 1.1, 'n')
    // supermarket: glass set back behind square piers, a long board with the name
    m.glass(0x3a484c, 0.28, 1, 41, { spandrel: 0, rooms: ROOMS.shop, joints: 0 }); q(m, 5, L - 5.4, 1.6, 5, -1.6, 0, 0, 9, 0.95); m.look({ tex: 26, col: 0x99a0a2, rough: 0.5, metal: 0.4, age: 0.6 }); q(m, 0, 5, 1.6, 5, -1.6); q(m, L - 5.4, L, 1.6, 5, -1.6)
    cream(m)(); q(m, 0, L, 5, LEDGE, -1.6); m.look({ tex: 18, col: 0xbab6ab, rough: 0.9, age: 0.7 }).quad([0, LEDGE, -1.6], [L, LEDGE, -1.6], [L, LEDGE, -0.12], [0, LEDGE, -0.12]); m.look({ tex: 24, col: 0x8f887c, rough: 0.6, age: 0.8 }); slab(m, 0.05, L - 0.05, 0.4, 1.7, -1.6, 0.9, 'n')
    m.look({ tex: 22, col: 0x6b655d, rough: 0.35 }); for (let i = 0; i <= 6; i++) { const x = Math.min(L - 0.35, 0.35 + (L - 0.7) * i / 6); slab(m, x - 0.35, x + 0.35, 0.2, LEDGE, -0.7, 0, 'bt') }
    m.look({ col: 0xf1efe8, rough: 0.5, glow: 0.3 }); slab(m, 8, 27.5, LEDGE - 0.12, LEDGE + 1.18, 1.1, 1.24, 'n'); m.look({ col: 0xb5202b, rough: 0.5, glow: 0.9 }); letters(m, 'RATNADEEP', 17.75, LEDGE + 0.14, 1.24, 0.8, 0.06, 0.16, 0.5)
    if (fine()) { m.look({ col: 0x2d3133, rough: 0.5, metal: 0.4 }); for (let x = 5; x <= L - 5.3; x += 1.7) slab(m, x - 0.035, x + 0.035, 1.6, 5, -1.6, -1.53, 'nbt'); slab(m, 5, L - 5.4, 4.2, 4.28, -1.6, -1.53, 'n') }
    // the boards on the roof edge: blue panels on posts, writing not readable
    m.look({ tex: 30, col: 0x2f5f94, rough: 0.6, age: 0.7 }); for (const [a, b] of [[3, 9.5], [11, 16.5], [19, 24.5], [26, 31.5]]) { slab(m, a, b, RAIL + 0.15, RAIL + 1.75, -0.5, -0.4, ''); if (fine()) { m.look({ col: 0xd9e2ea, rough: 0.6 }); slab(m, a + 0.5, b - 0.8, RAIL + 0.75, RAIL + 1.2, -0.4, -0.37, 'nb'); m.look({ col: 0x6a6e70, rough: 0.6, metal: 0.4 }); for (const x of [a + 0.4, b - 0.4]) slab(m, x - 0.04, x + 0.04, RAIL - 0.2, RAIL + 1.7, -0.62, -0.5, 't'); m.look({ tex: 30, col: 0x2f5f94, rough: 0.6, age: 0.7 }) } }
  })
}
export function south(m: Mesher) {
  on(m, RING[0], RING[1], L => {
    cream(m)(); slab(m, -0.05, 6.5, 0.5, SHAFT, -0.4, 0.45, 'nb')
    punched(m, 6.5, 16.6, 0.5, GT, [[7.3, 8.1], [8.4, 9.2], [12, 12.8], [13.2, 14]], rows(2.9, 3.15, 5, 1.05, 1.3), cream(m), { seed: 21, rooms: ROOMS.office })
    cream(m)(); slab(m, 16.35, 16.75, G0, GT, -0.12, 0.06, 'nbt'); slab(m, L - 0.55, L, G0, GT, -0.12, 0, 'nbte'); front(m, 16.7, L - 0.55, 23); crown(m, L, 6.5); m.look({ tex: 18, col: WHITE, rough: 0.75, age: 0.6 }); slab(m, 16.5, L + 1.1, LEDGE, G0, -0.12, 0.9, 'n')
    m.look({ tex: 18, col: 0xa9a193, rough: 0.9, age: 0.8 }); q(m, 16.6, L, 0.5, LEDGE, -0.1, 16.6, 0); m.look({ tex: 26, col: 0x7f8789, rough: 0.5, metal: 0.4, age: 0.8 }); q(m, 18, 21.5, 1.7, 5, -0.05); q(m, 23, 26.5, 1.7, 5, -0.05)
    if (fine()) { m.look({ col: 0xc2b69c, rough: 0.85, age: 0.7 }); slab(m, 10.55, 10.7, 1, BAND, 0, 0.05, 'nbt'); for (const [x, k] of [[10.2, 1], [15.2, 2], [15.2, 3], [10.2, 3]]) ac(m, x, G0 + k * FH + 0.2); m.look({ col: 0x8c8f8c, rough: 0.6 }); m.bar([6.75, 1, 0.12], [6.75, BAND, 0.12], 0.06, 0.06, 5).bar([16.1, 1, 0.1], [16.1, BAND, 0.1], 0.05, 0.05, 5) }
  })
}
/** guess: north and west are not in any picture; plain plaster with office windows like the visible part of the south side. */
export function back(m: Mesher) {
  const ys = rows(2.9, 3.15, 5, 1.05, 1.3), xs = (L: number, n: number): P[] => Array.from({ length: n }, (_, i) => { const x = L * (i + 0.5) / n; return [x - 0.8, x + 0.8] as P })
  for (const [a, b, n] of [[2, 3, 6], [3, 0, 7]] as const) on(m, RING[a], RING[b], L => { punched(m, 0, L, 0.5, GT, xs(L, n), ys, cream(m), { seed: 25 + a, rooms: ROOMS.office }); crown(m, L); if (fine()) for (let k = 1; k < 5; k++) ac(m, L * (k + 0.02) / n, G0 + (k - 1) * FH + 0.2) })
}
export function roof(m: Mesher) {
  parapet(m, RING, BAND - 0.5, BAND, 0.3, CREAM, 0x8a867e, WHITE); const [w, s] = [RING[0], RING[1]], t = Math.atan2(s[1] - w[1], s[0] - w[0]) * 180 / Math.PI, F = BAND - 0.5
  m.push().move(RING[3][0], F, RING[3][1]).turn(t)
  // white sheet roof over the set-back top floor, open on the road side
  m.look({ tex: 18, col: CREAM, rough: 0.88, age: 0.7 }).box(15, 0, 17.5, 15, 2.7, 23, 'b'); m.look({ tex: 25, col: 0xe9eae7, rough: 0.5, metal: 0.2, age: 0.5 }); m.quad([6.6, 3.1, 30], [24.2, 2.75, 30], [24.2, 2.75, 5.2], [6.6, 3.1, 5.2]); m.look({ col: 0xb9bcb9, rough: 0.6 }).box(15.4, 2.62, 30, 17.6, 0.3, 0.1, '').box(24.2, 2.6, 17.6, 0.1, 0.25, 24.8, '').box(15.4, 2.7, 5.2, 17.6, 0.3, 0.1, '')
  if (fine()) { m.glass(0x3a484c, 0.35, 0.6, 44, { spandrel: 0, joints: 1 }); m.quad([22.52, 0.4, 28], [22.52, 0.4, 7], [22.52, 2.3, 7], [22.52, 2.3, 28], 0, 0, 12, 0.9); m.look({ col: 0x9da19e, rough: 0.5, metal: 0.4 }); for (let i = 0; i < 6; i++) m.bar([24, 0, 6 + i * 4.7], [24, 2.7, 6 + i * 4.7], 0.05, 0.05, 6) }
  m.pop()
  room(m, RING[0][0] + 3.6, F, RING[0][1] - 4.6, 6, 5.4, 8, CREAM, t); if (fine()) { tank(m, 531, F, 279); tank(m, 533, F, 279.2); tank(m, 528.5, F, 283, 0.6, 1.4, 0xe8e8e4); m.look({ tex: 28, rough: 0.5, metal: 0.5 }); for (let i = 0; i < 5; i++) m.box(547.5 + (i % 2), F, 279 + i * 1.6, 1, 0.9, 0.5, 'b') }
}
