import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { BEDS, GARDEN, HEDGEWALL, POSTS, RONDEL, SEATS, ZIGZAG } from './court'
import { along, dist, ground, type P, W } from './frame'
import { DISC, PORCHES, TOP } from './disc'
import { AMAHA, ATOP, BARE, KFC, KTOP } from './lane'
import { arc, FAN, RAMP, STAGE, TERRACE, TOWERS } from './hall'
import { BOARDS, GATE, MAINWALL, SIDEWALL } from './wall'
/** Outline of the hall at the ground. */
export const HALL: readonly P[] = [[-30.8, -0.6], [-24.3, -0.6], TOWERS[0][1], arc(FAN.r + FAN.n * FAN.tread, 1)[0]]
export const BACK: readonly P[] = [arc(FAN.r + FAN.n * FAN.tread, 1)[1], TOWERS[1][1], [20.7, 1.1], [23, -1.1], [29, -1.1], [29, -10.8]]
export const REAR: readonly P[] = [[37.2, -39.6], [35.5, -42.3], [35.5, -50], [27.6, -50], [27.6, -67], [14.6, -67], [14.6, -65], [-18.6, -65], [-18.6, -53], [-15.2, -53], [-16.7, -46.8], [-26.3, -46.8], [-25.8, -36], [-25.5, -26.2], [-28.8, -26.2], [-28.8, -16.5], [-30.8, -16.5], [-30.8, -0.6]]
export function solids(s: Solids, ctx: Ctx) {
  const line = (p: readonly P[], y1: number, y0 = 22) => { for (let i = 0; i + 1 < p.length; i++) { const a = W(...p[i]), b = W(...p[i + 1]); s.addWall(a[0], a[1], b[0], b[1], y0, y1) } }, ring = (p: readonly P[], y1: number) => line([...p, p[0]], y1)
  line(HALL, TERRACE); line(arc(FAN.r + FAN.n * FAN.tread, 9), 28.2); line(BACK, TERRACE); line(RAMP, 27.5); line(REAR, STAGE); ring(DISC, TOP); for (const p of PORCHES) ring(p, 27.4)
  ring(KFC, KTOP); ring(AMAHA, ATOP); ring(BARE, 36)
  /** Along the ground, h high, in pieces of about 8 m. */
  const low = (p: readonly P[], h: number) => { for (let i = 0; i + 1 < p.length; i++) { const L = dist(p[i], p[i + 1]), n = Math.max(1, Math.round(L / 8)); for (let k = 0; k < n; k++) { const a = along(p[i], p[i + 1], L * k / n), b = along(p[i], p[i + 1], L * (k + 1) / n), g = [ground(ctx, ...a), ground(ctx, ...b)], u = W(...a), v = W(...b); s.addWall(u[0], u[1], v[0], v[1], Math.min(...g) - 0.5, Math.max(...g) + h) } } }
  low(MAINWALL, 1.75); low(SIDEWALL, 1.75); low(GATE, 1.85); low([[55, 85.2], [59.4, 83.6]], 1.9); low([[59.4, 84.4], [61.6, 83.6], [61, 81.8], [58.8, 82.6], [59.4, 84.4]], 2.8); for (const [a, b, , h] of BOARDS) low([a, b], h)
  for (const { r, h } of BEDS) low([...r, r[0]], h); low(HEDGEWALL, 1.15); for (const g of GARDEN) low(g, 0.65); for (const g of ZIGZAG.slice(0, 2)) low(g, 1.4); low(ZIGZAG[2], 0.6)
  for (const [x, z] of SEATS) { const p = W(x, z), y = ground(ctx, x, z); s.addCircle(p[0], p[1], 1.9, y - 0.5, y + 0.5) } { const p = W(...RONDEL), y = ground(ctx, ...RONDEL); s.addCircle(p[0], p[1], 1.75, y - 0.5, y + 0.3) } for (const [x, z] of POSTS) { const p = W(x, z), y = ground(ctx, x, z); s.addCircle(p[0], p[1], 0.14, y - 0.5, y + 4.6) }
}
