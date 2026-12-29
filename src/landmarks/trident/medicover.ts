import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { fine, on, type P, q, slab } from './frame'
/**
 * Medicover's cancer institute on the main road: off-white panel piers with four bays of gridded glass, a blue sign band in front of the attic and a second one between the upper storeys, open ground floor under them.
 * Map outline; roof 47.7 from the height raster; four bays and the bands from one listing photo and three street frames (2020, before the blue bands). Sides and back are seen on no picture: guess.
 */
export const RING: readonly P[] = [[-506.1, -984.7], [-524.3, -952.3], [-502, -939], [-483.6, -972.2]], D = RING[0], A = RING[1], TOP = 47.7
const WHITE = 0xdcdcd8, BLUE = 0x2f3a7a, L = 37.16, DEEP = 25.8, PIER = [[0, 1.9], [9.35, 10.5], [18, 19.15], [26.65, 27.8], [36.1, L]] as const
const Y1 = 32.6, B0 = 37.2, B1 = 38.4, F0 = 42.6
const white = (m: Mesher) => m.look({ tex: 23, col: WHITE, rough: 0.5, age: 0.4 })
export const low = (ctx: Ctx) => Math.min(...RING.map(p => ctx.ground.base(p[0], p[1]))) - 0.6
export const front = (m: Mesher, ctx: Ctx) => on(m, D, A, () => {
  const g = low(ctx); white(m); for (const [a, b] of PIER) slab(m, a, b, Y1, F0, -1.5, 0, 'ntb')
  slab(m, 0, L, Y1 - 0.45, Y1, -3, 0); m.look({ col: 0x30343a, rough: 0.7 }); for (let i = 0; i < 4; i++) { const a = PIER[i][1], b = PIER[i + 1][0]; q(m, a, b, F0 - 0.5, F0, -0.7); q(m, a, b, B0 - 0.35, B0, -0.45) }
  for (let i = 0; i < 4; i++) { const a = PIER[i][1], b = PIER[i + 1][0]; for (const [y0, y1] of [[Y1, B0 - 0.35], [B1, F0 - 0.5]]) { m.glass(0x46544f, 0.42, 0.7, 131 + i, { rooms: ROOMS.office, spandrel: 0.06, joints: 1 }); q(m, a, b, y0, y1, -0.55, 0, 0, 8, 1); if (fine()) { m.look({ col: 0xaeb3b2, rough: 0.45, metal: 0.4 }); for (let k = 1; k < 8; k++) { const x = a + (b - a) * k / 8; q(m, x - 0.03, x + 0.03, y0, y1, -0.5) } for (let k = 1; k < 5; k++) { const y = y0 + (y1 - y0) * k / 5; q(m, a, b, y - 0.03, y + 0.03, -0.49) } } } }
  m.look({ tex: 23, col: BLUE, rough: 0.45, age: 0.25 }); slab(m, -0.15, L + 0.15, F0, TOP - 0.35, -1.6, 0.25, 'nt'); slab(m, PIER[0][1], L, B0, B1, -0.6, 0.12); m.look({ col: 0xa9acac, rough: 0.6 }); slab(m, -0.9, L + 0.6, TOP - 0.35, TOP, -3.2, 0.9)
  // ground floor set back 3 m, round-the-corner steps at the north end
  m.look({ tex: 22, col: 0x8a8781, rough: 0.6 }); slab(m, 0, L, g, 28.75, -6, 0.1); m.look({ col: 0x2b3034, rough: 0.6 }); q(m, 0, L, 28.75, Y1 - 0.45, -6); white(m); for (const [a, b] of PIER) slab(m, a + 0.2, b, 28.75, Y1 - 0.45, -1.3, -0.1, 'ntb')
  if (!fine()) return; m.look({ tex: 22, col: 0x77746f, rough: 0.6 }); for (let i = 0; i < 3; i++) slab(m, 0.6, 8.8, g, 28.6 - i * 0.16, 0.1, 0.45 + i * 0.34)
})
export const shops = (m: Mesher) => on(m, D, A, () => {
  for (let i = 0; i < 4; i++) { const a = PIER[i][1], b = PIER[i + 1][0]; m.glass(0x30383a, 0.3, 0.9, 140 + i, { rooms: i ? ROOMS.shop : ROOMS.lobby, spandrel: 0, joints: 0 }); q(m, a, b, 28.75, 31.5, -5.9, 0, 0, 5, 1); m.look({ col: 0x9da2a3, rough: 0.4, metal: 0.6 }); for (let k = 0; k <= 5; k++) { const x = a + (b - a) * k / 5; slab(m, x - 0.035, x + 0.035, 28.75, 31.5, -5.9, -5.82) } slab(m, a, b, 31.44, 31.52, -5.9, -5.8); slab(m, a, b, 30.9, 30.96, -5.9, -5.82)
    m.look({ col: i ? 0x7a1f30 : BLUE, rough: 0.5, glow: 0.4 }); slab(m, a + 0.1, b - 0.1, 31.55, 32.1, -5.95, -5.7) }
})
export const names = (m: Mesher) => on(m, D, A, () => {
  m.look({ col: 0xf1f3f6, rough: 0.5, glow: 0.9 }); words(m, 'MEDICOVER HOSPITALS', L / 2 + 1, 45.1, 0.27, 1.45, { mid: true, d: 0.1, w: 0.19, gap: 0.24 }); words(m, 'CANCER INSTITUTE', L / 2 + 1, 43.4, 0.27, 0.95, { mid: true, d: 0.08, w: 0.18, gap: 0.26 }); words(m, 'CANCER INSTITUTE', 8.6, 37.5, 0.14, 0.66, { mid: true, d: 0.05, w: 0.18, gap: 0.26 })
  words(m, 'CANCER INSTITUTE', 5.4, 31.68, -5.68, 0.3, { mid: true, d: 0.02, w: 0.16 }) // guess: wording over the door
})
/** The other three sides: white wall to the north as in the listing photo, windows towards the back. guess: all of it but the plain north wall. */
export const sides = (m: Mesher, ctx: Ctx) => {
  const g = low(ctx), strip = (a: P, b: P, n: number) => on(m, a, b, len => { white(m); q(m, 0, len, g, TOP - 0.35, 0); if (!n) return; const w = len / n; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const y = 29.8 + k * 4.4; if (fine()) { m.look({ col: 0x9b9e9c, rough: 0.6 }); slab(m, i * w + w * 0.2 - 0.1, i * w + w * 0.8 + 0.1, y - 0.12, y, 0, 0.12) } m.glass(0x3f4a4a, 0.4, 0.5, 150 + i * 5 + k, { rooms: ROOMS.office, spandrel: 0, joints: 1 }); q(m, i * w + w * 0.2, i * w + w * 0.8, y, y + 1.9, 0.02, 0, 0, 3, 1) } })
  strip(RING[3], D, 0); strip(RING[2], RING[3], 6); strip(A, RING[2], 4); m.look({ tex: 20, col: 0x9a9791, rough: 0.9, age: 0.7 }).cap(RING.map(p => [p[0], p[1]]), TOP - 0.4)
  on(m, D, A, () => { white(m); slab(m, 3, 10, TOP - 0.4, TOP + 2.4, -20, -12, 'b'); m.look({ tex: 23, col: WHITE, rough: 0.6, age: 0.5 }); for (const [x0, x1, z0, z1] of [[0, L, -DEEP, -DEEP + 0.2], [0, 0.2, -DEEP, -3], [L - 0.2, L, -DEEP, -3]]) slab(m, x0, x1, TOP - 0.4, TOP + 0.6, z0, z1, 'b'); if (!fine()) return
    m.look({ col: 0xa4aaad, rough: 0.5, metal: 0.4, age: 0.5 }); for (let i = 0; i < 5; i++) slab(m, 14 + i * 3.6, 16.4 + i * 3.6, TOP - 0.2, TOP + 1.2, -18, -16.6, 'b'); m.look({ col: 0x23282c, rough: 0.6 }).lathe(6, TOP + 2.4, -16, [[1, 0], [1, 1.7], [0.3, 2.1], [0, 2.1]], 10) }) // guess: roof plant
}
