import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { COURT, HOLD, HOLD_D, RING as AK, TREEBOX } from './akan'
import { RING as BR, TOP as BT } from './brown'
import { CU, LP, WB } from './flats'
import { along, dist, ground, type P } from './frame'
import { CABIN, FENCE, LINES, PLOT } from './grounds'
import { EDGE, HUT, RING as KS, TOP as KT } from './kshana'
import { GR, LB, LF, VS, WH } from './offices'
import { RING as TA, TOP as TT } from './tanvi'
/** What stops a rider: outer walls as drawn, open ground floors at their back wall and columns, fences and low walls with their gaps. */
export function solids(s: Solids, ctx: Ctx) {
  const ring = (p: readonly P[], y1: number, y0 = -4) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) })
  /** Along the ground, h high, in pieces of 6 m. */
  const low = (a: P, b: P, h: number) => { const L = dist(a, b), n = Math.max(1, Math.round(L / 6)); for (let i = 0; i < n; i++) { const p = along(a, b, L * i / n), q = along(a, b, L * (i + 1) / n), g = [ground(ctx, p), ground(ctx, q)]; s.addWall(p[0], p[1], q[0], q[1], Math.min(...g) - 0.5, Math.max(...g) + h) } }
  ring(AK, 18.9); ring(TA, TT); ring(BR, BT); ring(KS, KT); ring([[LF[0][0], LF[0][1]], LB[1], LB[2], LF[3]], 26.7); ring(VS, 27); ring(GR, 25.2); ring(WH, 17); ring(WB, 26.1); ring(LP, 24.6); ring(CU, 25.2)
  // glass tower of the new house and Akan's entrance stand in front of their rings
  { const [a, b] = [KS[1], KS[2]]; const p = [along(a, b, 2.3), along(a, b, 2.3, 0.95), along(a, b, 11.2, 0.95), along(a, b, 11.2)]; for (let i = 0; i < 3; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], -4, 25) } { const L = dist(AK[0], AK[1]), p = [along(AK[0], AK[1], 24.4), along(AK[0], AK[1], 24.4, 1.2), along(AK[0], AK[1], L, 1.2)]; for (let i = 0; i < 2; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], -4, 10.6); s.addWall(p[2][0], p[2][1], AK[1][0], AK[1][1], -4, 10.6) }
  // brick planter before Akan's first arch, and the box round the tree on the slope
  for (const [a, b, top] of HOLD) { const p = [along(AK[0], AK[1], a, HOLD_D), along(AK[0], AK[1], b, HOLD_D), along(AK[0], AK[1], b)]; for (let i = 0; i < 2; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], -4, top) } TREEBOX.forEach((p, i) => low(p, TREEBOX[(i + 1) % 4], 0.3))
  // pavilion: posts and the closed core below, whole box above
  for (const [x, z] of [[527.1, 453.2], [533, 453.4], [533, 461], [527.1, 461], [527.1, 468.4]]) s.addCircle(x, z, 0.25, -4, 5.2); s.addWall(530, 466.6, 530, 454.6, -4, 5.2); ring(HUT, 9.9, 5.2)
  for (const [a, b] of FENCE) low(a, b, 2.2); for (const [a, b] of PLOT) low(a, b, 1.15); for (const [a, b, h] of LINES) low(a, b, h); for (const [a, b] of COURT) low(a, b, 0.75); for (const [a, b] of EDGE) low(a, b, 1.25); { const [x, z, w, d] = CABIN; ring([[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]], 6) }
  for (const [x, z] of [[532.4, 511.2], [533.6, 497]]) s.addCircle(x, z, 0.5, -2, 8)
}
