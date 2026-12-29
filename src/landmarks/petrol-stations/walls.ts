// What stops a wheel: columns, islands with their pumps, office, board, air post. Between the islands and round them the way is free.
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { officeFloor } from './model'
import { columns, ISLAND, islands, length, pumps, rect, spot, stand, topOf, uv, type P, type Station } from './stations'
export function walls(s: Solids, ctx: Ctx, t: Station) {
  const g = (p: P) => stand(ctx.ground, p[0], p[1]), ring = (r: readonly P[], hi: number) => { const lo = Math.min(...r.map(g)) - 0.5; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; s.addWall(a[0], a[1], b[0], b[1], lo, hi) }) }, top = topOf(t, ctx.ground)
  const block = (a: number, b: number, la: number, lb: number, hi: (y: number) => number) => { const [u, v] = uv(t, a, b), [w, d] = uv(t, la, lb), r = rect(t, u, v, w, d); ring(r, hi(Math.max(...r.map(g)))) }
  for (const i of islands(t)) block(i.a, i.b, length(t), ISLAND, y => y + 0.17); for (const p of pumps(t)) block(p.a, p.b, 1.02, 0.58, y => y + 2.1); for (const c of columns(t)) block(c.a, c.b, 0.4, 0.4, () => top)
  if (t.office) ring(rect(t, t.office.u, t.office.v, t.office.w, t.office.d), officeFloor(ctx, t) + 3.2)
  if (t.board) { const c = spot({ ...t, x: t.board[0], z: t.board[1] }, 0, 0.95), d = spot({ ...t, x: t.board[0], z: t.board[1] }, 0, -0.95), y = g(t.board); s.addWall(c[0], c[1], d[0], d[1], y - 0.5, y + 4.9) }
  if (t.air) { const y = g(t.air); s.addCircle(t.air[0], t.air[1], 0.32, y - 0.5, y + 1.3) }
}
