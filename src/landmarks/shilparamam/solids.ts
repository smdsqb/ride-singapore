import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { ARC, BED, CORNER, DESK, DOWN, ISLE, LOW, MID, NORTH, POSTS, SOUTH, STAGE, VENTS, Y } from './bazaar'
import { FENCE, RING, SIGN, TOP } from './broadridge'
import { along, dist, ground, type P } from './frame'
import { GATE, HORSES, PARK } from './gate'
import { STATUE } from './ground'
import { CLOTH, ELEPHANTS, HUTS, plan, PORTICO, ROCKS, row, rowEnd, ROWS, TICKET, VEDIKA } from './village'
import { BAZAAR, FRONT, INNER, LANE, POTS, RAIL, SIDE } from './wall'
const kit = (s: Solids, ctx: Ctx) => {
  const line = (p: readonly P[], y1: number, y0: number) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], y0, y1) }, ring = (p: readonly P[], y1: number, y0: number) => line([...p, p[0]], y1, y0)
  const low = (a: P, b: P, h: number, from = 0, to = dist(a, b)) => { const n = Math.max(1, Math.round((to - from) / 12)); for (let i = 0; i < n; i++) { const p = along(a, b, from + (to - from) * i / n), q = along(a, b, from + (to - from) * (i + 1) / n), g = [ground(ctx, p), ground(ctx, q)]; s.addWall(p[0], p[1], q[0], q[1], Math.min(...g) - 0.5, Math.max(...g) + h) } }
  const box = (x: number, z: number, w: number, d: number, turn: number, h: number) => { const t = turn * Math.PI / 180, c = Math.cos(t), k = Math.sin(t), y = ground(ctx, [x, z]); ring([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w / 2 * c - b * d / 2 * k, z + a * w / 2 * k + b * d / 2 * c] as P), y + h, y - 0.8) }
  const post = (x: number, z: number, r: number, h: number) => { const y = ground(ctx, [x, z]); s.addCircle(x, z, r, y - 0.5, y + h) }
  return { line, ring, low, box, post }
}
/** Walls as drawn. The village gate, the parking arch, the bazaar gate, the lanes of the stalls and the portico stay open. */
export function villageSolids(s: Solids, ctx: Ctx) {
  const { line, ring, low, box, post } = kit(s, ctx); const [g0, g1] = BAZAAR.gate, [f0, f1] = FRONT.gate
  low(BAZAAR.A, BAZAAR.B, 2.4, 0, g0 + 0.8); low(BAZAAR.A, BAZAAR.B, 2.4, g1 - 0.8); for (let i = 0; i < 2; i++) low(CORNER[i], CORNER[i + 1], 2.4)
  low(FRONT.A, FRONT.B, 2.2, 0, f0); low(FRONT.A, FRONT.B, 2.1, f0, f1); low(FRONT.A, FRONT.B, 2.2, f1); for (let i = 0; i < 2; i++) { low(SIDE[i], SIDE[i + 1], 1); low(INNER[i], INNER[i + 1], 2.3) } for (let i = 0; i < 3; i++) low(LANE[i], LANE[i + 1], 1.3); for (const [a, b] of RAIL) low(a, b, 1.02)
  for (const [z, w] of [[-1642.6, 3.5], [-1653.4, 3.5]] as const) box(GATE.A[0] - GATE.d / 2, z, GATE.d, w, 0, 6.9); for (const k of [-1, 1]) { const c = -1682; box(PARK.A[0] - PARK.d / 2, c + k * 2.84, PARK.d, 0.8, 0, 5); box(PARK.A[0] - 0.46, c + k * 5, 0.92, 0.9, 0, 2.9); s.addWall(PARK.A[0] - 0.45, c + k * 3.3, PARK.A[0] - 0.45, c + k * 4.5, PARK.y - 0.5, PARK.y + 2.3) }
  for (const [x, z] of HORSES) post(x, z, 1.6, 4); for (const [x, z] of TICKET) box(x, z, 2.7, 2.9, 0, 3.4); for (const [x, z] of ELEPHANTS) box(x, z, 1.7, 1, 0, 2); for (const [x, z] of POTS) post(x, z, 0.42, 0.7)
  { const { A, B, d } = PORTICO, L = dist(A, B); for (const x of [0.5, L * 0.27, L * 0.73, L - 0.5]) for (const z of [-0.35, -d + 0.35]) { const p = along(A, B, x, z); post(p[0], p[1], 0.42, 3.4) } }
  ring(SOUTH, Y.south + 8.2, 17); ring(MID, Y.mid + 8, 17); ring(NORTH, Y.north + 8.3, 16); ring(LOW, Y.low + 4.8, 17); ring(ARC, Y.arc + 7.2, 17); ring(BED, 23.35, 17); for (let i = 0; i < ISLE.length; i++) low(ISLE[i], ISLE[(i + 1) % ISLE.length], 0.42)
  for (const v of VENTS) post(v[0], v[1], 1.25, 1.9); for (const v of POSTS) post(v[0], v[1], 0.16, 3); box(STAGE[0], STAGE[1], 9.4, 7.4, -15, 0.45); box(DESK.at[0], DESK.at[1], 6.4, 4.2, DESK.turn, 3); { const y = ground(ctx, DOWN.A), p = (x: number, o: number) => along(DOWN.A, DOWN.B, x, o), L = dist(DOWN.A, DOWN.B); line([p(0, 0.2), p(0, -2.4), p(L, -2.4), p(L, 0.2)], y + 3.6, y - 1) }
  ROWS.forEach((_, k) => { const a = row(k), b = rowEnd(k); low(a, b, 2.3) }); for (const h of HUTS) { const p = plan(h), y = ground(ctx, p[0]); ring(p, y + h[4], y - 2) } for (const r of [CLOTH, VEDIKA]) { const y = ground(ctx, r[0]); ring(r, y + 4, y - 2) } for (const [x, z, r] of ROCKS) post(x, z, r * 0.85, r)
  post(STATUE[0], STATUE[1], 1.7, 7); for (const k of [-1, 1]) post(STATUE[0] + k * 4.6, STATUE[1] + k * 6.1, 1.9, 2)
}
export function officeSolids(s: Solids, ctx: Ctx) { const { ring, low } = kit(s, ctx); ring(RING, TOP, 17); low(FENCE[0], FENCE[1], 2); low(SIGN[0], SIGN[1], 1.35) }
