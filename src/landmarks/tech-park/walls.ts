import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { S0, S1, SO, STOP, W1, W2 } from './forecourt'
import { PLAZA } from './foot'
import { type P, uo, W, Y } from './frame'
/** What stops a rider: walls, steps, cabins and piers as they are drawn. The drive of gate 2, both garage mouths, the lane and gate 1 stay open. */
export function solids(s: Solids, _ctx: Ctx) {
  const lo = 28.8, line = (p: readonly P[], y1: number, y0 = lo) => { for (let i = 0; i + 1 < p.length; i++) { const a = uo(p[i][0], p[i][1]), b = uo(p[i + 1][0], p[i + 1][1]); s.addWall(a[0], a[1], b[0], b[1], y0, y1) } }, box = (u0: number, u1: number, o0: number, o1: number, y1: number, y0 = lo) => line([[u0, o0], [u1, o0], [u1, o1], [u0, o1], [u0, o0]], y1, y0)
  const T = Y(62)
  // steps and plaza
  line([[S0 - 0.35, -20.8], [S0 - 0.35, SO + 0.3]], PLAZA + 1.25); line([[S0 - 0.35, SO], [S1, SO], [S1, STOP]], PLAZA)
  box(20.7, 25.2, 6.5, 9.7, 35); line([[25.2, 9], [28, 9]], PLAZA + 0.75); box(28, 35, 3.6, 8.6, 34.2); line([[35.5, 9], [35.5, 0]], PLAZA + 0.4); line([[35, 9], [35.5, 9]], PLAZA + 0.4)
  // tower: road front with the garage mouths left out, garage inside, other three sides
  line([[35.5, 0], [36.3, 0], [36.3, -17], [50.2, -17], [50.2, 0]], T); box(42.2, 43.2, -0.6, 0, T); box(42.3, 43.1, -5.9, -5.1, 40); box(42.3, 43.1, -11.4, -10.6, 40); line([[36.3, 0], [50.2, 0]], T, Y(4.83)); line([[0, 0], [33, 0]], T, Y(9.9))
  line([[50.2, 0], [180.4, 0], [180.4, -W], [0, -W], [0, -20.8]], T); line([[0, -20.8], [S0 - 0.35, -20.8]], PLAZA + 1.25); line([[33, 0], [21.5, -13.2], [2, -20.8]], T)
  // cabin 2, steps and vent box, wall of the lane, planters
  box(50.4, 54.7, 6.5, 9.7, 34.7); line([[54.7, 9.3], [58.3, 9.3]], 30.7); box(58.3, 61.4, 7.3, 9.5, 34.3); line([[61.4, 9.2], [62, 9.2], [62, 9], [89, 9]], W1 + 1.1); line([[89, 9], [174.2, 9]], W2 + 1.2); box(28, 35.4, 13.2, 17.6, 30.5); box(50.3, 56.6, 13.4, 15.8, 30.5)
  // gate 1
  box(174, 180, 9.5, 14.5, 38); box(192, 194.6, 9.5, 14.5, 38)
  for (const [u, o] of [[41.3, 19.6], [42.9, 17], [44.7, 14.4], [45.8, 11.8], [47.2, 9.6], [35.9, 6], [43.1, 6], [49.7, 6], [181, 12.8], [186, 12.8]]) { const p = uo(u, o); s.addCircle(p[0], p[1], 0.14, lo, 31.3) }
  for (const [u, o] of [[52.2, 16.1], [22.4, 14.3], [172, 15], [154, 15]]) { const a = uo(u - 0.5, o), b = uo(u + 0.5, o); s.addWall(a[0], a[1], b[0], b[1], lo, 33) }
}
