import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { AR } from './arete'
import { CLUB, CLUBTOP, ringOf, ROOF } from './dsr'
import { HOUSES, ringOf as houseRing } from './east'
import { along, dist, ground, low, type P } from './frame'
import { POLES, STALL, WALLS } from './grounds'
import { DOORS, HP } from './entrances'
import { PR, QR, Y, YQ } from './profound'
import { FLAT, GREY, GT, ICICI, IT, LEAN, PAK, PT, SHAH, SHED, SHT, TAT, TT } from './street'
/** What stops a rider: the walls as drawn; recessed shop floors are closed at the front line. */
export function solids(s: Solids, ctx: Ctx) {
  const ring = (r: readonly P[], top: number) => { const lo = low(ctx, r); r.forEach((p, i) => { const n = r[(i + 1) % r.length]; s.addWall(p[0], p[1], n[0], n[1], lo, top) }) }
  ring(ringOf(0), ROOF); ring(ringOf(1), ROOF); ring(CLUB, CLUBTOP); ring(PR, Y(16)); ring(QR, YQ(9)); ring(AR, 57.8); ring(SHAH, SHT); ring(ICICI, IT); ring(GREY, GT); ring(PAK, PT); ring(TAT, TT); ring(SHED, 9.3); ring(FLAT, 11.4); ring(LEAN, 9.6); for (const h of HOUSES) ring(houseRing(h), h.top)
  for (const [x, z] of POLES) { const g = ground(ctx, [x, z]); s.addCircle(x, z, 0.12, g - 0.5, g + 5) } ring(STALL, ground(ctx, STALL[0]) + 2.6)
  for (const [a, b] of WALLS) { const L = dist(a, b), n = Math.max(1, Math.round(L / 5)); for (let i = 0; i < n; i++) { const p = along(a, b, L * i / n), q = along(a, b, L * (i + 1) / n), g = Math.min(ground(ctx, p), ground(ctx, q)); s.addWall(p[0], p[1], q[0], q[1], g - 0.5, g + 1.9) } }
  for (const [x, z] of [...DOORS, ...HP]) { const g = ground(ctx, [x, z]); s.addCircle(x, z, 0.28, g - 0.5, g + 4.5) }
  for (const [x, z] of [[-789.4, 1184.6], [-786, 1181.8], [-782.6, 1179.1]]) { const g = ctx.ground.base(x, z); s.addCircle(x, z, 1.5, g - 0.5, g + 11) }
}
