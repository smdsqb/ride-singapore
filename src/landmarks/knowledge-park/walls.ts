import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { BACK, E1, E2, E3, EDGE, even, G, out, plaza, SOFFIT, stretch, type Pt } from './frame'
import { beside, BOOMS, CABINS, DEEP, HEDGE, HEDGES, LEGS, NAME1, NAME2, PORTAL, PTOP, WALL, wallTop } from './forecourt'
import { BEDS } from './podium'
import { PETALS, TREES } from './steel'
import { RELIEF, RTOP } from './yard'
/** What stops a rider: podium walls, back of the drop-off, planted beds, foot of the deck, trunks. The drop-off lane and the lanes round the podium stay open; the deck is closed. */
export function solids(s: Solids, ctx: Ctx) {
  const run = (q: readonly Pt[], o: number, h?: number) => { for (let i = 0; i + 1 < q.length; i++) { const a = out(q[i], o, 0), b = out(q[i + 1], o, 0), g = Math.min(G(ctx, a[0], a[2]), G(ctx, b[0], b[2])) - 1; s.addWall(a[0], a[2], b[0], b[2], g, h === undefined ? 36 : g + 1 + h) } }
  const every = (a: number, b: number) => { const q = stretch(EDGE, a, b); return q.filter((_, i) => i % 3 === 0 || i === q.length - 1) }
  run(every(0, E1), -6); run(every(E1, E2), 0.2); const front = every(E2, E3), low = front.filter(p => G(ctx, p.x, p.z) < SOFFIT - 1.1), high = front.filter(p => p.z > low[low.length - 1].z - 0.1)
  run(low, -9); run(high, -1.4); for (const p of [low[0], low[low.length - 1]]) { const a = out(p, -9, 0), b = out(p, -1.4, 0); s.addWall(a[0], a[2], b[0], b[2], 20, 36) }
  for (const [a, b] of BEDS) { const q = stretch(EDGE, a, b).filter((_, i, l) => i % 3 === 0 || i === l.length - 1); run(q, -0.4, 0.45); for (const e of [q[0], q[q.length - 1]]) { const c = out(e, -0.4, 0), d = out(e, -3.4, 0), g = G(ctx, c[0], c[2]); s.addWall(c[0], c[2], d[0], d[2], g - 1, g + 0.45) } }
  // guess: the gates on the north-east road are shut, because the deck behind them cannot be ridden on
  const B = even(BACK, 8); for (let i = 0; i + 1 < B.length; i++) s.addWall(B[i][0], B[i][1], B[i + 1][0], B[i + 1][1], 26, Math.max(plaza(B[i][0]), G(ctx, B[i][0], B[i][1])) + 1.1)
  for (const [x, z] of TREES.slice(0, 4)) s.addCircle(x, z, 0.85, 18, 34); for (const [x, z] of PETALS.slice(0, 2)) s.addCircle(x, z, 0.5, 18, 34)
  // forecourt: hedges, both names, cabins, boom posts, stone walls, portal with a way in, legs of the north canopy. All gates stay open
  const g = (x: number, z: number) => G(ctx, x, z), wall = (a: readonly [number, number], b: readonly [number, number], h: number, top?: number) => { const lo = Math.min(g(...a), g(...b)) - 0.6; s.addWall(a[0], a[1], b[0], b[1], lo, top ?? Math.max(g(...a), g(...b)) + h) }
  const along = (z0: number, z1: number, o: number, h: (z: number) => number, top = false) => { const q = beside(z0, z1).filter((_, i, l) => i % 4 === 0 || i === l.length - 1).map(p => { const v = out(p, -o, 0); return [v[0], v[2]] as const }); for (let i = 0; i + 1 < q.length; i++) wall(q[i], q[i + 1], h(q[i][1]), top ? h(q[i][1]) : undefined); return q }
  for (const [a, b] of HEDGES) { const p = along(a, b, HEDGE[0], () => 0.75), q = along(a, b, HEDGE[1], () => 0.75); wall(p[0], q[0], 0.75); wall(p[p.length - 1], q[q.length - 1], 0.75) }
  { const p = along(883, 898.6, 11, () => 1.5), q = along(883, 898.6, 12.6, () => 1.5); wall(p[0], q[0], 1.5); wall(p[p.length - 1], q[q.length - 1], 1.5) } along(WALL[0], WALL[1], WALL[2], z => wallTop(z) + 2.2, true)
  wall(...NAME1, 2.4); wall(...NAME2, 2.8); for (const q of BOOMS.flat()) s.addCircle(q[0], q[1], 0.25, g(...q) - 1, g(...q) + 1.1); for (const [x, z] of LEGS) s.addCircle(x, z, 0.5, 18, 31)
  for (const c of CABINS) { const a = c.turn * Math.PI / 180, u = [Math.cos(a) * c.w / 2, Math.sin(a) * c.w / 2], v = [-Math.sin(a) * c.d / 2, Math.cos(a) * c.d / 2], k = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => [c.x + u[0] * i + v[0] * j, c.z + u[1] * i + v[1] * j] as const); k.forEach((p, i) => wall(p, k[(i + 1) % 4], c.h)) }
  { const [A, B] = PORTAL, L = Math.hypot(B[0] - A[0], B[1] - A[1]), x = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], P = (t: number, d: number) => [A[0] + x[0] * t + x[1] * d, A[1] + x[1] * t - x[0] * d] as const
    for (const t of [0, 1.6, L - 1.6, L]) wall(P(t, 0), P(t, DEEP), 0, PTOP); for (const [a, b] of [[0, 1.6], [L - 1.6, L]]) wall(P(a, 0), P(b, 0), 0, PTOP); wall(P(0, DEEP - 0.6), P(L, DEEP - 0.6), 0, PTOP) }
  RELIEF.forEach((p, i) => wall(p, RELIEF[(i + 1) % RELIEF.length], 0, RTOP))
}
