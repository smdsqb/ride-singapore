import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { COPE, GRID, ground, type P, T10, TERRACE, type Tower, TOWERS, uo } from './frame'
import { bays, BOARDS, DEPTH, LOW_WALL, NAMES, rim, SHELTER, WALL_OUT } from './site'
/** What stops a rider: podium, piers and the backs of its bays, low wall, name walls and boards as drawn. The lanes, the drop-offs and the mouths of the car parks stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const lo = 4.5, R = rim(), line = (a: P, b: P, y1: number, y0 = lo) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60), at = (k: number): P => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; for (let i = 0; i < n; i++) { const p = at(i), q = at(i + 1); s.addWall(p[0], p[1], q[0], q[1], y0, y1) } }
  const walk = (t: Tower, p: readonly P[], y1: number, y0 = lo) => { for (let i = 0; i + 1 < p.length; i++) line(uo(t, p[i][0], p[i][1]), uo(t, p[i + 1][0], p[i + 1][1]), y1, y0) }, box = (t: Tower, a: number, b: number, c: number, d: number, y1: number, y0 = lo) => walk(t, [[a, c], [b, c], [b, d], [a, d], [a, c]], y1, y0)
  for (const [i, j] of [[1, 2], [3, 4], [4, 5], [5, 0]]) line(R[i], R[j], TERRACE + 0.35)
  for (const t of TOWERS) { const z = t.front, first = t.id === 10 ? R[0] : R[2], last = t.id === 10 ? R[1] : R[3]; line(first, uo(t, GRID[0] + 0.7, z), TERRACE + 0.35); line(uo(t, GRID[14] - 0.7, z), last, TERRACE + 0.35)
    for (const { k, a, b } of bays(t)) { const d = z - DEPTH[k]; walk(t, k === 'wall' || k === 'bed' ? [[a, z], [b, z]] : [[a, z], [a, d], [b, d], [b, z]], TERRACE); if (k !== 'wall') walk(t, [[b, z], [b + 1.4, z]], TERRACE) } // The pier after every bay: beds left it open until 25 December.
    walk(t, [[0, 0], [t.L, 0], [t.L, -t.W], [0, -t.W], [0, 0]], COPE, TERRACE) }
  const g = (u: number, z: number) => ground(ctx, T10, u, z)
  walk(T10, [[LOW_WALL[0], WALL_OUT], [LOW_WALL[1], WALL_OUT]], Math.max(g(LOW_WALL[0], WALL_OUT), g(LOW_WALL[1], WALL_OUT)) + 1.3)
  for (const [u, z] of BOARDS) walk(T10, [[u - 0.6, z], [u + 0.6, z]], g(u, z) + 4.8)
  for (const { t, u, out } of NAMES) box(t, u - 3.4, u + 3.4, out - 0.35, out, ground(ctx, t, u, out) + 1.5)
  const [a, b, c, d] = SHELTER; for (const u of [a + 0.1, b - 0.1]) for (const z of [c + 0.1, d - 0.1]) { const p = uo(T10, u, z); s.addCircle(p[0], p[1], 0.08, lo, g(u, z) + 2.6) }
}
