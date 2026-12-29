import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { fine, on, type P, q, slab } from './frame'
/**
 * Hotel Maritan across the main road: plain box of grey-beige plaster, four guest storeys hanging over a dark slot and a base wall, white roof edge, stair shaft on the north side. The map has no outline of it.
 * Corners and height solved in the owner's picture 28 (two corners meet foot and roof within 1 px, +-1.5 m), windows counted there on the north and east side. guess: road and south side, which no picture shows.
 */
export const MAR: readonly P[] = [[-353, -1222.4], [-370.5, -1225.9], [-373.5, -1211.4], [-356, -1207.9]], MT = 43.7
const Y = 30.2, FL = 3.3, WALL = 0x9b978f
const plaster = (m: Mesher, col = WALL) => m.look({ tex: 18, col, rough: 0.9, age: 0.75 })
const low = (ctx: Ctx) => Math.min(...MAR.map(p => ctx.ground.base(p[0], p[1]))) - 0.5
/** Window in a white frame with a middle bar, sill under it, sometimes the outdoor unit of an air conditioner. */
function win(m: Mesher, x0: number, x1: number, y0: number, y1: number, seed: number, o: { ac?: boolean; panes?: number } = {}) {
  m.glass(0x222a2e, 0.35, 0.4, seed, { rooms: ROOMS.flat, spandrel: 0, joints: 0 }); q(m, x0, x1, y0, y1, 0.03, seed % 7, 0, seed % 7 + 1, 1); if (!fine()) return
  m.look({ col: 0xd9d9d4, rough: 0.5 }); const n = o.panes ?? 2; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; q(m, x - 0.035, x + 0.035, y0, y1, 0.06) } for (const y of [y0, y1 - 0.45, y1]) q(m, x0, x1, y - 0.03, y + 0.03, 0.062); plaster(m, 0x8d877d); slab(m, x0 - 0.1, x1 + 0.1, y0 - 0.14, y0 - 0.06, 0, 0.14)
  if (o.ac) { m.look({ col: 0xd6d6d0, rough: 0.55, age: 0.5 }); slab(m, x0, x0 + 0.85, y0 - 0.85, y0 - 0.25, 0.08, 0.4) }
}
export const maritan = (m: Mesher, ctx: Ctx) => {
  const g = low(ctx), [NE, NW, SW, SE] = MAR, body = (L: number) => { plaster(m); q(m, 0, L, Y, MT, 0); plaster(m, 0x8e8a80); q(m, 0, L, g, Y - 1, 0); m.look({ col: 0x1c1d1d, rough: 0.9 }); q(m, 0, L, Y - 1, Y, -0.5); plaster(m, 0x7a766d); m.quad([0, Y, -0.5], [L, Y, -0.5], [L, Y, 0], [0, Y, 0]); m.quad([0, Y - 1, 0], [L, Y - 1, 0], [L, Y - 1, -0.5], [0, Y - 1, -0.5]); m.look({ col: 0xd8d6cf, rough: 0.7, age: 0.5 }); slab(m, -0.06, L + 0.06, MT - 0.12, MT + 0.06, -0.3, 0.06, '') }
  on(m, NE, NW, L => { body(L); plaster(m, 0x9a968c); slab(m, 9, 11.2, g, MT + 0.9, 0, 0.9, 'nb')
    for (let k = 0; k < 4; k++) { const y = Y + k * FL + 1; [[0.45, 1.5], [3.6, 4.8], [7, 8.2], [11.5, 12.5], [15, 16.2]].forEach(([a, b], i) => win(m, a, b, y, y + 1.35, 200 + k * 7 + i, { ac: (k * 3 + i) % 4 !== 1 && k < 3 })); if (fine()) { m.look({ col: 0x1f2426, rough: 0.6 }); for (const x of [2.2, 5.7, 13.1, 16.9]) q(m, x, x + 0.5, y + 0.8, y + 1.3, 0.02) } }
    if (fine()) { plaster(m, 0x87827a); for (const x of [2.9, 6.4, 14.2]) slab(m, x, x + 0.1, g, MT - 0.2, 0, 0.1, 'nb') } })
  on(m, SE, NE, L => { body(L); for (let k = 0; k < 4; k++) { const y = Y + k * FL + 1; if (k === 3) { win(m, 5.6, 7.1, y, y + 1.4, 231); win(m, 7.5, 9, y, y + 1.4, 232) } else win(m, 5.7, 9.2, y - 0.1, y + 1.5, 233 + k, { panes: 4, ac: true }); if (k === 3 || k === 0) win(m, 2.7, 4.2, y, y + 1.4, 240 + k); if (k === 3) win(m, 10.4, 11.9, y, y + 1.4, 244); else if (fine()) { plaster(m, 0x938d82); slab(m, 10.4, 11.9, y, y + 1.4, 0, 0.05) } } })
  on(m, SW, SE, L => { body(L); for (let k = 0; k < 4; k++) for (const x of [2, 6.4, 10.6, 14.6]) win(m, x, x + 1.2, Y + k * FL + 1, Y + k * FL + 2.35, 250 + k * 4 + x, { ac: k % 2 === 0 }) })
}
/** Road front with the entrance and a shop, and the roof with the stair room and its long sheet roof. */
export const maritanFront = (m: Mesher, ctx: Ctx) => {
  const g = low(ctx), [, NW, SW] = MAR; on(m, NW, SW, L => {
    const f = Math.max(ctx.ground.base(NW[0], NW[1]), ctx.ground.base(SW[0], SW[1])), t = Y + 1.1; plaster(m, 0xb4ada0); q(m, 0, L, t, MT, 0); q(m, 0, L, g, f + 0.05, 0); m.look({ col: 0xd8d6cf, rough: 0.7, age: 0.5 }); slab(m, -0.06, L + 0.06, MT - 0.12, MT + 0.06, -0.3, 0.06, ''); plaster(m, 0x8e8a80); for (const [a, b] of [[0, 0.5], [6.6, 7.1], [L - 0.5, L]]) slab(m, a, b, f, t, -0.4, 0, 'ntb'); slab(m, 0, L, f + 2.7, t, -0.4, 0)
    m.glass(0x2a3134, 0.3, 0.9, 281, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); q(m, 0.5, 6.6, f + 0.05, f + 2.7, -0.35, 0, 0, 4, 1); m.glass(0x2a3134, 0.3, 0.9, 282, { rooms: ROOMS.shop, spandrel: 0, joints: 1 }); q(m, 7.1, L - 0.5, f + 0.05, f + 2.7, -0.35, 0, 0, 5, 1); for (let k = 0; k < 4; k++) for (const x of [1.4, 4.6, 8, 11.6]) if (Y + k * FL + 1 > t + 0.3) win(m, x, x + 1.7, Y + k * FL + 1, Y + k * FL + 2.4, 260 + k * 4 + x)
    m.look({ col: 0x3c3f45, rough: 0.6 }); slab(m, 2.4, 12.4, MT + 0.2, MT + 1.5, -0.3, -0.12, ''); if (fine()) { m.look({ col: 0xf2efe6, rough: 0.5, glow: 0.8 }); words(m, 'HOTEL MARITAN', 7.4, MT + 0.5, -0.11, 0.7, { mid: true, d: 0.05, w: 0.17 }) } })
  on(m, MAR[0], NW, L => { m.look({ tex: 20, col: 0xd9d6cc, rough: 0.9, age: 0.6 }); q(m, 0, 0.01, MT - 0.01, MT, 0); m.quad([0, MT - 0.5, 0], [L, MT - 0.5, 0], [L, MT - 0.5, -14.8], [0, MT - 0.5, -14.8]); plaster(m, 0x8b8a86); slab(m, 7, L - 0.4, MT - 0.5, MT + 2.1, -10, -3, 'b'); m.look({ tex: 25, col: 0x8d979f, rough: 0.6, age: 0.5 }); slab(m, 6.7, L, MT + 2.1, MT + 2.25, -10.3, -2.7, ''); m.look({ col: 0x1e2224, rough: 0.5 }).lathe(4, MT - 0.5, -11, [[0.7, 0], [0.7, 1.2], [0.2, 1.5], [0, 1.5]], 8) })
}
