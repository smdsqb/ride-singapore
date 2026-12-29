import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { dist, GT, along, type P, wp, YP } from './frame'
import { BARS, BED_N, BOARD, EDGE, FRAME, HOUSE, SIGN } from './grounds'
import { MAR, MT } from './maritan'
import { RING, TOP } from './medicover'
import { BOX_N, BOX_S, BOX_W, FE, FS, FW, POOL } from './podium'
import { OE, PAV, RAMP, YT } from './wing'
/** What stops a rider: walls as drawn. The gate lanes, the service drive along the front and the internal road behind stay open. */
const low = (s: Solids, ctx: Ctx, a: P, b: P, h: number) => { const L = dist(a, b), n = Math.max(1, Math.round(L / 12)); for (let i = 0; i < n; i++) { const p = along(a, b, L * i / n), q = along(a, b, L * (i + 1) / n), g = [ctx.ground.base(p[0], p[1]), ctx.ground.base(q[0], q[1])]; s.addWall(p[0], p[1], q[0], q[1], Math.min(...g) - 0.5, Math.max(...g) + h) } }
export function hotelSolids(s: Solids, ctx: Ctx) {
  const ring = (r: readonly P[], y0: number, y1: number) => r.forEach((p, i) => { const a = wp(...p), b = wp(...r[(i + 1) % r.length]); s.addWall(a[0], a[1], b[0], b[1], y0, y1) }), rect = (u0: number, u1: number, o0: number, o1: number, y0: number, y1: number) => ring([[u0, o0], [u1, o0], [u1, o1], [u0, o1]], y0, y1)
  ring([[3.5, FW], [54, FW], [54, -25], [81.6, -25], [81.6, -19.8], [104, -19.8], [104, FS], [44.4, FS], [44.4, FE], [9.4, FE], [9.4, -3], [4.5, -3], [4.5, -20.5], [3.5, -20.5]], 28, YP); ring([[0, 0], [51.6, 0], [51.6, 9.1], [102, 9.1], [102, -9], [76.8, -9], [76.8, -20.5], [0, -20.5]], 47.8, GT)
  rect(25.4, 44.4, FE, 5.3, 28, 50); rect(POOL.u0, POOL.u1, POOL.o0, POOL.o1, 45.6, 48.4); for (const b of [BOX_N, BOX_S, BOX_W]) rect(b.u0, b.u1, Math.min(b.back, b.front), Math.max(b.back, b.front), b.y0, b.y1)
  ring([[174.5, -0.5], [174.5, -35.6], [211, -35.6], [211, -0.5], [203, 0], [203, 26], [109, 25.6], [109, -0.5]], 28, 50); ring([[109.6, -0.9], [174.5, -0.9], [174.5, -35.6], [211, -35.6], [211, -0.9], [202, -0.9], [202, OE], [109.6, OE]], 50, YT); rect(PAV.u0, PAV.u1, PAV.o0, PAV.o1, 28, PAV.y1)
  for (let i = 0; i + 1 < RAMP.length; i++) low(s, ctx, wp(RAMP[i][0], RAMP[i][1]), wp(RAMP[i + 1][0], RAMP[i + 1][1]), 6)
  for (let i = 0; i + 1 < EDGE.length; i++) low(s, ctx, wp(...EDGE[i]), wp(...EDGE[i + 1]), 1.4)
  MAR.forEach((p, i) => { const b = MAR[(i + 1) % 4]; s.addWall(p[0], p[1], b[0], b[1], 20, MT) }); ring([[66.4, 14], [66.8, 18.2], [103, 19.4], [103, 19.6], [109, 19.6], [109, 11], [66.4, 11]], 28, 34.6); for (let i = 0; i + 1 < BED_N.length; i++) low(s, ctx, wp(...BED_N[i]), wp(...BED_N[i + 1]), 0.9)
  const gy = (p: P) => ctx.ground.base(p[0], p[1]), h = gy(wp(-14, 5)); rect(HOUSE.u0, HOUSE.u1, HOUSE.o0, HOUSE.o1, h - 1.5, HOUSE.y); rect(FRAME.u - 2.3, FRAME.u + 2.3, FRAME.o - 1.9, FRAME.o + 1.9, h - 3, h + 7.6)
  rect(SIGN.u - 0.25, SIGN.u + 0.25, SIGN.o - 1.1, SIGN.o + 1.1, h - 3, h + 5); rect(BOARD.u - 0.2, BOARD.u + 0.2, BOARD.o - 0.7, BOARD.o + 0.7, h - 3, h + 3); for (const [p] of BARS) { const w = wp(...p); s.addCircle(w[0], w[1], 0.25, gy(w) - 0.5, gy(w) + 1.1) }
}
export function clinicSolids(s: Solids, _ctx: Ctx) { RING.forEach((p, i) => { const q = RING[(i + 1) % 4]; s.addWall(p[0], p[1], q[0], q[1], 20, TOP) }) }
