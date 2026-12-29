import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { along, BAY, dist, EAST_M, EAST_N, EAST_NM, FLANK_M, FLANK_N, FLANK_NM, FLANK_S, FOOT, FOOT_TOP, ground, mix, NOTCH, type P, PROW, ROOF, SAN, SEEC, SEEC_TOP, shift, TERRACE, TERRACE_Y, UNDER } from './frame'
import { LEGS } from './bridge'
import { walls } from './dome'
import { CABINS, GLOBES, MALL, RAMP, PIERS_N, PIERS_S, SLOPE_A, SLOPE_B } from './site'
/** What stops a rider, as it is drawn: walls, columns, cabins, piers. Gates, drives and the open floor under the round south end stay open. */
export function solids(s: Solids, c: Ctx) {
  const line = (p: readonly P[], y0: number | null, y1: number) => { for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1]; s.addWall(a[0], a[1], b[0], b[1], y0 ?? Math.min(ground(c, a), ground(c, b)) - 0.6, y1) } }, loop = (p: readonly P[], y0: number | null, y1: number) => line([...p, p[0]], y0, y1)
  // iLabs Centre
  line([...FLANK_N, ...FLANK_NM.slice(1), NOTCH[3], ...FLANK_M.slice(1), ...FLANK_S.slice(1)], null, ROOF.mTop); line(BAY, null, ROOF.mTop); line([...EAST_NM, ...EAST_N.slice(1)], null, ROOF.nmTop); line(UNDER, 22.3, ROOF.mTop)
  const under = [...UNDER], back = shift(under, -4.2); line([under[0], ...back, under[under.length - 1]], null, 22.3); for (const { p } of along(shift(under, -0.75), 6.4)) s.addCircle(p[0], p[1], 0.36, ground(c, p) - 0.5, 22.3)
  const A = FLANK_M[4], B = FLANK_S[2], n = shift([A, B], 0.75), o = shift([A, B], 2.25), L = dist(A, B); loop([mix(n[0], n[1], 0.95 / L), mix(o[0], o[1], 0.95 / L), mix(o[0], o[1], 8.7 / L), mix(n[0], n[1], 8.7 / L)], null, ground(c, A) + 2.2)
  loop(TERRACE, null, TERRACE_Y + 0.95); line(RAMP.map(q => q.p), null, 14)
  // Sanali Spazio, the low white building with its stair box, the dome with its deck
  loop(FOOT, null, FOOT_TOP); loop([SAN.S, SAN.E, SAN.N, SAN.W], FOOT_TOP, 80); loop(SEEC, null, SEEC_TOP); { const a = mix(SEEC[0], SEEC[2], 0.36), b = mix(SEEC[0], SEEC[2], 0.69), q = shift([a, b], 1.1); line([a, q[0], q[1], b], null, SEEC_TOP) }
  const w = walls(5); for (let i = 0; i < w.length; i += 6) { if (Number.isNaN(w[i + 2])) s.addCircle(w[i], w[i + 1], w[i + 3], w[i + 4], w[i + 5]); else s.addWall(w[i], w[i + 1], w[i + 2], w[i + 3], w[i + 4], w[i + 5]) }
  for (const p of LEGS) s.addCircle(p[0], p[1], 0.14, ground(c, p) - 0.4, ground(c, p) + 6)
  // grounds: every length of wall ends 2 m over its own ground
  for (const [p, h] of [[SLOPE_A, 2.1], [SLOPE_B, 1.85], [MALL, 1.9]] as const) for (let i = 0; i + 1 < p.length; i++) line([p[i], p[i + 1]], null, Math.max(ground(c, p[i]), ground(c, p[i + 1])) + h)
  for (const p of [...PIERS_N, ...PIERS_S]) { const g = ground(c, p); loop([[p[0] - 0.4, p[1] - 0.4], [p[0] + 0.4, p[1] - 0.4], [p[0] + 0.4, p[1] + 0.4], [p[0] - 0.4, p[1] + 0.4]], g - 0.5, g + 2.8) }
  for (const { p, w: W, d: D, turn } of CABINS) { const g = ground(c, p), a = turn * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), q = (x: number, z: number): P => [p[0] + x * C - z * S, p[1] + x * S + z * C], x = W / 2 + 0.15, z = D / 2 + 0.15; loop([q(-x, -z), q(x, -z), q(x, z), q(-x, z)], g - 0.6, g + 2.7) }
  for (const { p } of GLOBES) s.addCircle(p[0], p[1], 0.7, ground(c, p) - 0.6, ground(c, p) + 2)
}
