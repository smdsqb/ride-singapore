import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { dist, ground, type P, along } from './frame'
import { CANOPY, CORNER, GARDEN, INNER, IVY, MURAL, ROADWALL, SHED, SOUTH, WAY, WEST } from './grounds'
import { NRING, YT } from './niloufer'
import { KERBS, RETURN, SHELTER } from './plot'
import { CON, CT, GIS, GT, PT, PUMP, ST, STO } from './station'
import { RING, TOP } from './tower'
import { T1, TNE, TNW, TSE, TSW } from './twitza'
import { MASTS, WALLS } from './yard'
/** What stops a rider: walls as drawn. Both substation gates, the way in beside the cafe, the drives round Twitza and the lane under the canopy stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const line = (p: readonly P[], y1: number, y0 = 8) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], y0, y1) }, ring = (p: readonly P[], y1: number, y0 = 8) => line([...p, p[0]], y1, y0)
  /** Along the ground, h high, in pieces of 12 m. */
  const low = (a: P, b: P, h: number) => { const L = dist(a, b), n = Math.max(1, Math.round(L / 12)); for (let i = 0; i < n; i++) { const p = along(a, b, L * i / n), q = along(a, b, L * (i + 1) / n), g = [ground(ctx, p), ground(ctx, q)]; s.addWall(p[0], p[1], q[0], q[1], Math.min(...g) - 0.5, Math.max(...g) + h) } }
  const box = (x: number, z: number, w: number, d: number, turn: number, y0: number, y1: number) => { const t = turn * Math.PI / 180, c = Math.cos(t), k = Math.sin(t), p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w / 2 * c - b * d / 2 * k, z + a * w / 2 * k + b * d / 2 * c] as P); ring(p, y1, y0) }
  ring(RING, TOP); ring([TSW, TSE, TNE, TNW], T1); ring(NRING, YT); ring(CON, CT); ring([[-854.6, 316.9], [-850.1, 316.4], [-854.6, 271.9]], 19.6); ring(GIS, GT); ring(PUMP, PT); ring(STO, ST); ring([[-764.3, 276.4], [-758.7, 275.6], [-759.5, 270.2], [-765.1, 271]], 34.4); ring([[-720.9, 332], [-711, 330.5], [-712.7, 318.8], [-722.6, 320.2]], 24.1); ring([[-731.5, 305.4], [-727.3, 304.8], [-727.9, 300.9], [-732.1, 301.5]], ST)
  for (const [a, b] of ROADWALL) low(a, b, 1.9); line(MURAL, 25.7); line(IVY, 21.6); for (let i = 0; i < 2; i++) { low(WEST[i], WEST[i + 1], 3.7); low(SOUTH[i], SOUTH[i + 1], 2.6) }
  for (const [a, b] of GARDEN) low(a, b, 1.05); for (const [a, b] of INNER) low(a, b, 1.9); for (let i = 0; i + 1 < CORNER.length; i++) low(CORNER[i], CORNER[i + 1], 0.75); low(RETURN[0], RETURN[1], 1.9); for (const [a, b] of KERBS) low(a, b, 1.6); low(GARDEN[0][1], INNER[0][1], 1.05); low(GARDEN[1][0], INNER[1][0], 1.05); { const L = dist(WAY[1], WAY[0]); low(WAY[1], along(WAY[1], WAY[0], L - 4.4), 1.1) }
  for (const [a, b, h] of WALLS) low(a, b, h); for (const z of [339, 313]) box(-823.5, z, 9, 6.8, 6, 13, 22); for (const [x, z] of MASTS) box(x, z, 4.6, 4.6, 20, 15, 60)
  for (const z of [245.6, 247.4, 257.2, 259]) box(-889.6, z, 1, 0.8, 0, 14, 24); box(-842.4, 253.2, 5, 5.6, 0, 15, 24); box(-846.3, 267, 3, 4.2, 0, 15, 19.3); box(-619.6, 395, 3.2, 2.4, 43, 15, 20); box(-579.6, 431.2, 1.8, 1.8, 35, 17, 25); box(-857.4, 476, 4.4, 0.7, -38, 8, 20); box(-869.3, 387, 3.6, 2.6, -7, 10, 16)
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const t = SHELTER.turn * Math.PI / 180, x = a * (SHELTER.w / 2 - 0.3), z = b * (SHELTER.d / 2 - 0.3); s.addCircle(SHELTER.at[0] + x * Math.cos(t) - z * Math.sin(t), SHELTER.at[1] + x * Math.sin(t) + z * Math.cos(t), 0.12, 14, 20) }
  const { A, B, d, y } = CANOPY, L = dist(A, B), p = (x: number, o: number) => along(A, B, x, o); line([p(0.2, -d + 0.5), p(6.6, -d + 0.5)], y); line([p(L - 13.7, -d + 0.6), p(L - 0.3, -d + 0.6)], y); line([p(11, -d + 0.9), p(16.6, -d + 0.9)], y); for (const x of [0.8, 11.5, 17.6]) { const q = p(x, -0.7); s.addCircle(q[0], q[1], 0.35, 14, y) } { const q = p(6.2, -d / 2 - 1); s.addCircle(q[0], q[1], 0.7, 14, y) }
  for (let i = 0; i < 6; i++) for (const o of [-4, 4]) { const t = -7 * Math.PI / 180, a = -10 + i * 4; s.addCircle(SHED[0] + a * Math.cos(t) - o * Math.sin(t), SHED[1] + a * Math.sin(t) + o * Math.cos(t), 0.1, 14, 19) } for (const [x, z] of [[-794.6, 367.6], [-785, 366.2]]) s.addCircle(x, z, 1, 12, 17)
}
