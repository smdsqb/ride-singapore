import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { LE, LS, NE, RING, SE, SW, along, ground, type P } from './frame'
import { E, S } from './facade'
import { BARS, BAROUT, BOLLARDS, BOUT, bedWalls } from './court'
/** What stops a rider: the walls of the ground storey, set back 2.6 m under the overhang of the two fronts, and the round posts before them. */
export function solids(s: Solids, ctx: Ctx) {
  const line = (p: readonly P[], hi = 70, lo = 30) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], lo, hi) }
  const inner: P = along(SE, NE, 2.6, -2.6); line([RING[0], along(SW, SE, 0, -2.6), inner, along(SE, NE, LE, -2.6), NE, ...RING.slice(3), RING[0]])
  for (const [A, B, L, door] of [[SW, SE, LS, S.door], [SE, NE, LE, E.door]] as const) { const n = Math.round(L / 7.5); for (let i = 0; i < n; i++) { const a = L * i / n; if (L * (i + 1) / n > door[0] - 1 && a < door[1] + 1) continue; const p = along(A, B, a + 0.3, -0.6), g = ground(ctx, p); s.addCircle(p[0], p[1], 0.38, g - 0.5, 39) }
    for (const x of [door[0], door[1]]) { const p = along(A, B, x, 0), q = along(A, B, x, L === LE ? 3.2 : 1.4); s.addWall(p[0], p[1], q[0], q[1], 30, 50) } }
  for (const [a, b] of bedWalls()) s.addWall(a[0], a[1], b[0], b[1], Math.min(ground(ctx, a), ground(ctx, b)) - 0.5, Math.max(ground(ctx, a), ground(ctx, b)) + 0.6)
  for (const x of BOLLARDS) { const p = along(SE, NE, x, BOUT), g = ground(ctx, p); s.addCircle(p[0], p[1], 0.1, g - 0.3, g + 0.96) }
  for (const [a, b] of BARS) { const p = along(SW, SE, a, BAROUT), q = along(SW, SE, b, BAROUT); s.addWall(p[0], p[1], q[0], q[1], ground(ctx, p) - 0.3, ground(ctx, p) + 1.3) }
}
