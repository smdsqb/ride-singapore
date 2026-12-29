import { type Mesher, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { block, D, E, face, g, mode, N, off, on, PLAT, S, SOF, W } from './frame'
import { DARKS } from './tower'
/** Openings of the two-storey concrete frames at the foot, metres along each face. South-west 3 + 6 + 3 between the pale strips; north-east twenty of 9.75 m (about 10 m in the picture); at the ends one left and one right of a glazed middle. */
const BAYS = { sw: DARKS.flatMap(([a, b]) => Array.from({ length: Math.round((b - a) / 9.75) }, (_, i) => [a + i * 9.75, a + (i + 1) * 9.75] as const)), ne: Array.from({ length: 20 }, (_, i) => [i * 9.75, (i + 1) * 9.75] as const), end: [[0, 13.3], [25.3, D]] as const }
/** The foot of Galaxy: level platform at 28.0, glass 2.6 m behind the frames, underside of the tower. The game's ground falls from 29.2 at the north corner to 22.2 at the south, so a plain base wall goes down to it. */
export const foot = (m: Mesher, ctx: Ctx) => {
  for (const [a, b, bays] of [[W, S, BAYS.sw], [S, E, BAYS.end], [E, N, BAYS.ne], [N, W, BAYS.end]] as const) on(m, a, b, l => {
    const near = mode.near, d = -2.6; m.glass(0x55636a, 0.45, 0.7, 5, { rooms: ROOMS.lobby, spandrel: 0.12, joints: near ? 2 : 1 }); face(m, 2.6, l - 2.6, PLAT, SOF, d, 0, 0, l / 2.4, 2)
    m.look({ col: 0x55524e, rough: 0.8, glow: 0.06 }); m.quad([0, SOF, d], [l, SOF, d], [l, SOF, 0], [0, SOF, 0])
    m.look({ tex: TEX.concrete, col: 0xb4b2ab, rough: 0.9 }); for (const [p, q] of bays) { block(m, p, p + 0.55, -0.9, 0.35, PLAT, SOF, near ? 'nb' : 'nbew'); block(m, q - 0.55, q, -0.9, 0.35, PLAT, SOF, near ? 'nb' : 'nbew'); block(m, p + 0.55, q - 0.55, -0.9, 0.35, SOF - 0.95, SOF, near ? 'n' : 'nb'); if (near) block(m, p + 0.55, q - 0.55, -1.6, -0.5, PLAT + 3.45, PLAT + 3.95, 'new') }
    // base wall 1 m out, its top level, its foot below the ground
    m.look({ tex: TEX.granite_clad, col: 0x7a6a5c, rough: 0.75, age: 0.4 }); const n = near ? 12 : 3
    for (let i = 0; i < n; i++) { const p = i ? l * i / n : -1, q = i < n - 1 ? l * (i + 1) / n : l + 1, y0 = Math.min(g(ctx, off(a, b, p, 1.1)), g(ctx, off(a, b, q, 1.1))) - 0.5; if (y0 < PLAT - 0.6) face(m, p, q, y0, PLAT + 0.02, 1, p) }
    m.look({ tex: TEX.footpath_tile, col: 0x9d9a92, rough: 0.9 }); m.quad([-1, PLAT + 0.02, 1], [l + 1, PLAT + 0.02, 1], [l + 1, PLAT + 0.02, d], [-1, PLAT + 0.02, d])
  })
}
