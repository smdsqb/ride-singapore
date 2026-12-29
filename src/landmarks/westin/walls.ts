import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { BAR, DECK_RIM, ga, LOW_WALL, POOL_Y, ROW, SAILS, UMBRELLAS } from './garden'
import { type P, POD_E, POD_N, so, TW, WING_E, WING_N, YP } from './frame'
import { COL_O, COLS, FLAGS, PORCH } from './porch'
import { ANNEX, B21 } from './quadrant'
import { SHEDS } from './sheds'
import { boardEnds, EASTWALL, FENCE, GATEWALL, HOUSE, PILLAR, PLANTER } from './street'
/** What stops a rider: the walls as they are drawn and the columns of the porch, its planters and desk, flagpoles, pool platform, garden wall, posts, street edge. Both drives, the back lane and the ground under the porch stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const line = (p: readonly P[], hi: number, lo = 11) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], lo, hi) }, ring = (p: readonly P[], hi: number) => line([...p, p[0]], hi), hot = (p: readonly P[], hi: number) => line(p.map(q => so(q[0], q[1])), hi)
  hot([[0, POD_N], [0, 0], [TW, 0]], 78); hot([[TW, 0], [WING_E, 0], [WING_E, WING_N], [POD_E, WING_N], [POD_E, POD_N], [0, POD_N]], YP + 1)
  for (const c of COLS) { const p = so(c, COL_O); s.addCircle(p[0], p[1], 0.66, 11, PORCH.low) }
  ring(B21, 41); for (const w of SHEDS) ring(w.r, Math.max(...w.r.map(p => ctx.ground.base(p[0], p[1]))) + w.h)
  const [a, b] = B21, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, at = (x: number, z: number): P => [a[0] + ux * x - uz * z, a[1] + uz * x + ux * z]
  line([at(ANNEX.x0, 0), at(ANNEX.x0, ANNEX.d), at(ANNEX.x1, ANNEX.d), at(ANNEX.x1, 0)], 22)
  // low things: each wall ends `h` over its own ground
  const g = (p: P) => ctx.ground.base(p[0], p[1]), low = (p: readonly P[], h: number) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], Math.min(g(p[i]), g(p[i + 1])) - 0.6, Math.max(g(p[i]), g(p[i + 1])) + h) }, post = (p: P, r: number, h: number) => s.addCircle(p[0], p[1], r, g(p) - 0.5, g(p) + h)
  const box = (c: P, x: P, w: number, d: number, h: number) => { const q = (i: number, k: number): P => [c[0] + x[0] * i * w / 2 - x[1] * k * d / 2, c[1] + x[1] * i * w / 2 + x[0] * k * d / 2]; low([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), q(-1, -1)], h) }, HX: P = [0.98346, 0.18116]
  for (const [p, q] of [[17.95, 24.1], [25.4, 31.6], [32.85, 38.1]] as const) box(so((p + q) / 2, 14.75), HX, q - p, 1, 0.62); box(so(20.6, 3.2), HX, 1.45, 0.75, 1.1); for (const [a, o] of FLAGS) post(so(a, o), 0.25, 9)
  // garden: platform of the pool and the bar, wall along the lane, masts of the sails, umbrellas, loungers
  { const r = DECK_RIM.map(p => ga(p[0], p[1])); line([...r, r[0]], POOL_Y + 0.2); const { a, w, s: k } = BAR, c = [ga(a - k, w - k), ga(a - k, w + k), ga(a + k, w + k), ga(a + k, w - k)]; line([...c, c[0]], POOL_Y + 2.7) }
  low(LOW_WALL, 1); for (const c of SAILS) for (const p of c) post(p, 0.1, 3); for (const p of UMBRELLAS) post(ga(p[0], p[1]), 0.12, 2.8); for (const p of ROW) post(ga(p[0], p[1]), 0.4, 0.6)
  // street edge
  low(boardEnds(), 3); low(GATEWALL, 3.4); low(PLANTER, 0.55); low(FENCE, 2.3); low(EASTWALL, 2.6); box(PILLAR, [1, 0], 0.64, 0.64, 3); box(HOUSE.at, [0.156, 0.988], HOUSE.w, HOUSE.d, HOUSE.h)
}
