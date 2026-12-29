import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { inside, type P, ring } from './frame'
import { RINGS4 } from './campus'
import { BED, LAMPS, ROOMS, TEMPLE, TROUGH } from './forecourt'
import { SIX } from './six'
import { ARCHES, FRAME, PIERS, SQ, WALL } from './site'
/** What stops a rider: the walls as they are drawn; the lanes through the gates stay open. */
const line = (s: Solids, p: readonly P[], y0: number, y1: number, closed = true) => { for (let i = 0; i + 1 < p.length + (closed ? 1 : 0); i++) { const a = p[i], b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) } }
export function campusWalls(s: Solids, ctx: Ctx) {
  line(s, ring('w1299545984'), -1, 112); RINGS4.forEach((r, i) => line(s, r, 1, [64, 64, 51, 90, 74, 75][i]))
  for (const { a, b, y, d, w } of ARCHES) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const x of [0, L - w]) line(s, [inside(a, b, x, 0), inside(a, b, x + w, 0), inside(a, b, x + w, d), inside(a, b, x, d)], -3, y) }
  const { a, b } = ARCHES[0]; for (const x of PIERS) line(s, [[-1.2, 2.8], [1.2, 2.8], [1.2, 6.4], [-1.2, 6.4]].map(([u, v]) => inside(a, b, x + u, v)), -3, 5.8)
  line(s, WALL, -2, 3.2, false)
  // forecourt: bed, trough, guard rooms, temple, lamps
  const box = (p: P, dx: number, dz: number, l: number, d: number, h: number) => { const y = ctx.ground.base(p[0], p[1]), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): P => [p[0] + i * l / 2 * dx - j * d / 2 * dz, p[1] + i * l / 2 * dz + j * d / 2 * dx]); line(s, c, y - 1, y + h) }
  { const [bx, bz] = BED.at, y = ctx.ground.base(bx, bz); s.addCircle(bx, bz, BED.r, y - 0.5, y + 0.45); const [A, B] = TROUGH, l = Math.hypot(B[0] - A[0], B[1] - A[1]); box([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], (B[0] - A[0]) / l, (B[1] - A[1]) / l, l, 1.5, 0.75) }
  { const g = ARCHES[0].a, e = ARCHES[1].b, l = Math.hypot(e[0] - g[0], e[1] - g[1]), dx = (e[0] - g[0]) / l, dz = (e[1] - g[1]) / l; for (const [p, w, d, h] of ROOMS) box(p, dx, dz, w, d, h); const t = 46 * Math.PI / 180; box(TEMPLE, Math.cos(t), Math.sin(t), 4.4, 3.6, 7); for (const [x, z] of LAMPS) s.addCircle(x, z, 0.14, ctx.ground.base(x, z) - 0.5, ctx.ground.base(x, z) + 6) }
  for (const p of ring('w356275112')) s.addCircle(p[0], p[1], 0.25, ctx.ground.base(p[0], p[1]) - 0.5, 5.6)
}
export const sixWalls = (s: Solids) => { for (const k of SIX) line(s, k.r, k.y0, k.yT) }
export const cementWalls = (s: Solids) => { line(s, ring('r5317949'), 20, 34) }
export const squareWalls = (s: Solids) => { line(s, SQ, -4, 25.8); line(s, FRAME, -4, 7) }
