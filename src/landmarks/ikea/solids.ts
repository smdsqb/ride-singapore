// Everything a bike can hit, following what is drawn. The car park under the building stays open between the pillars.
import type { Ctx } from '../../core/types'
import type { Solids } from '../../core/solids'
import { DOCKS, DOCK_W, DOCK_Z } from './block'
import { HALL, S, W, Y, ground, type P } from './frame'
import { BARS_AT, CANOPY_COLUMNS, CORE, END, FRONT_PILLARS, RAMP, pillars, rampY } from './park'
import { BAYS, BAY_Z, WHITE } from './sides'
import { BACK_COLS, SPAN, SW_A, SW_B, SW_C, SW_COLS, TOWER, WALL_STAIRS, swAt } from './west'
import { BED, EDGE, fenceH, runs } from './edge'
import { BACKS, YARD_TREES } from './green'
import { CORNER, FRONT_H, FRONT_WALL, HEDGE, HEDGE_H, RAMP_H, RAMP_W, ROCKS } from './garden'
import { BOARD, BOLLARDS, BOOMS, BOX20, FLAGS, GUARD, LAMPS, PYLON, TROLLEY, YARD, YARD_H, gatePosts } from './site'
export function solids(s: Solids, ctx: Ctx) {
  const g = ground(ctx), wall = (a: P, b: P, lo: number, hi: number) => { const p = W(...a), q = W(...b); s.addWall(p[0], p[1], q[0], q[1], lo, hi) }, post = (a: P, r: number, lo: number, hi: number) => { const p = W(...a); s.addCircle(p[0], p[1], r, lo, hi) }, box = (x: number, z: number, w: number, d: number, lo: number, hi: number) => { const c: P[] = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]; c.forEach((p, i) => wall(p, c[(i + 1) % 4], lo, hi)) }
  // hall: from the floor slab up all round, down to the ground where it stands on it
  HALL.forEach((a, i) => { if (i !== 11 && i !== 12) wall(a, HALL[(i + 1) % HALL.length], i === 0 ? Y.slab : i === 9 || i === 10 ? Y.skirt : 24, Y.roof) }); wall([0, 0], [5.42, 0], 28, Y.slab); wall([0, 0], [0, -9], 28, Y.slab); wall([S.p0, 0], [S.end, 0], 30, Y.slab); wall([S.p0, 1], [S.p1, 1], 30, 40.2); wall([S.p1, 1], [S.p1, 0], 30, 40.2); wall([75.2, 2.6], [98.6, 2.6], 30, 37.9); wall([75.2, 0], [75.2, 2.6], 30, 37.9); wall([98.6, 2.6], [98.6, 0], 30, 37.9)
  // tall block, loading houses closed to the ground
  wall(SW_C, [-40, -9], 24, Y.tall); wall([-40, -9], [0, -9], 24, Y.tall); CORE.forEach((a, i) => wall(a, CORE[(i + 1) % 4], 24, Y.ceil)); for (const a of DOCKS) box(a + DOCK_W / 2, -9 + DOCK_Z / 2, DOCK_W, DOCK_Z, 26, 35.7)
  // south-west side: columns, band over the open bays, outside stairs, height bars; the two bays beside the stair tower are fenced
  const quad = (c: readonly P[], lo: number, hi: number) => c.forEach((p, i) => wall(p, c[(i + 1) % c.length], lo, hi)); SW_COLS.forEach(x => box(...swAt(x, -0.3), 0.66, 0.7, 22, Y.skirt)); BACK_COLS.forEach(x => box(SW_B[0] + x, -33.5, 0.7, 0.66, 22, Y.skirt)); wall(swAt(SW_COLS[1]), swAt(SW_COLS[11]), ...SPAN); wall(SW_B, SW_C, 24, Y.skirt); wall(SW_C, SW_B, 24, Y.skirt)
  for (const [a, b] of WALL_STAIRS) quad([swAt(a, 0.4), swAt(a, 5.6), swAt(b, 5.6), swAt(b, 0.4)], 24, 35.4); quad([[-40 - TOWER.z0, -34 + TOWER.x0], [-40 - TOWER.z1, -34 + TOWER.x0], [-40 - TOWER.z1, -34 + TOWER.x1], [-40 - TOWER.z0, -34 + TOWER.x1]], 24, 45.8); for (const [a, n, w] of BARS_AT) for (const e of [-w, w]) post([a, n + e], 0.12, 22, 30.5)
  for (const [s0, n0] of FLAGS) box(s0, n0, 0.7, 0.7, 30, g(s0, n0) + 0.3)
  // open court: boxes and walls between the loading bays
  for (const [a, b, h, d] of WHITE) box(S.end + (a + b) / 2, S.inner + d / 2, b - a, d, 30, h); for (let i = 0; i < 4; i++) box(S.end + BAYS[i], S.inner + BAY_Z / 2, 0.34, BAY_Z, 30, 39.3); box(S.end + (BAYS[4] + BAYS[5]) / 2, S.inner + BAY_Z / 2, BAYS[5] - BAYS[4], BAY_Z, 30, 39.3)
  wall([-9.1, S.back], [94.4, S.back], 24, Y.ceil); wall([END, -120.8], [END, -4], 26, Y.ceil); wall([END, -4], [S.p0, -4], 28, Y.ceil); wall([END, 0.25], [S.p0, 0.25], 28, 33.8); wall([END, 0.25], [END, -4], 28, 33.8); wall([END, 0.1], [END, 4.6], 28, 34); 
  for (const p of pillars()) post(p, 0.46, 22, Y.ceil); for (const x of FRONT_PILLARS) box(x, -0.42, 1, 0.95, 26, Y.slab)
  // ramp and terrace
  for (let x = RAMP.s0; x < RAMP.s1; x += 10) { const e = Math.min(RAMP.s1, x + 10); wall([x, RAMP.n1], [e, RAMP.n1], 28, rampY(g, e) + 1) } wall([RAMP.s0, RAMP.n0], [RAMP.s0, RAMP.n1], 28, g(12, 5) + 1); wall([RAMP.s0, RAMP.n0], [44, RAMP.n0], 28, 35.6); wall([44, RAMP.n0], [44, 0], 28, 35.6); wall([RAMP.s1 + 0.9, 6.4], [RAMP.s1 + 0.9, 0], 30, Y.gf0)
  // stair in the notch
  box(-2.2, -4.7, 4.2, 8.2, 26, 34); for (const p of CANOPY_COLUMNS) box(p[0], p[1], 0.34, 0.34, 28, 38.5)
  // white gate against the wall to the junction, escape stairs
  box(145.1, -62.9, 3.8, 17.4, 30, 40); for (const x of [56, 78]) box(143.8, S.inner - x - 3.5, 1.8, 7.2, 30, 44)
  // plot
  for (const r of EDGE) runs(r, 12, (a, b, ha, hb) => { const u = g(...a), v = g(...b), f = r.kind === 'plain' ? 0 : r.kind === 'rail' ? 0.95 : fenceH(ha); wall(a, b, Math.min(u, v) - 1, Math.min(u + ha, v + hb) + f); if (r.kind === 'garden') wall([b[0], b[1] - BED], [a[0], a[1] - BED], Math.min(u, v) - 1, Math.min(u + ha, v + hb)) }); { const a = EDGE[2].p[0], b = EDGE[2].p[EDGE[2].p.length - 1]; for (const p of [a, b]) wall(p, [p[0], p[1] - BED], g(...p) - 1, g(...p) + 0.75) }
  // back of the hedges, so that nobody rides through them
  for (const b of BACKS) for (let i = 1; i < b.length; i++) wall(b[i - 1], b[i], g(...b[i]) - 1, g(...b[i]) + 3)
  const P0 = g(PYLON.s, PYLON.n); post([PYLON.s, PYLON.n], 1.15, P0 - 1, P0 + 0.5); post([PYLON.s, PYLON.n], PYLON.r, P0, PYLON.hi); for (const i of [0, 1]) for (const p of gatePosts(i)) box(p[0], p[1], 0.75, 0.75, g(...p) - 1, g(...p) + 2.9)
  box(-75.6, 26.2, 8.4, 0.16, g(-76, 26) - 1, g(-76, 26) + 1.8); for (const b of BOOMS) box(b[0], b[1], 0.4, 0.4, g(...b) - 1, g(...b) + 1.1); for (let i = 1; i < YARD.length; i++) { const a = YARD[i - 1], b = YARD[i], lo = g(...a) - 1, hi = g(...b) + YARD_H; wall(a, b, lo, hi); wall(b, a, lo, hi) } box(BOX20.s, BOX20.n, BOX20.w, BOX20.d, g(BOX20.s, BOX20.n) - 1, g(BOX20.s, BOX20.n) + BOX20.h); post([-69, 24.9], 0.07, g(-69, 24.9) - 0.5, g(-69, 24.9) + 1); wall([-70.9, 25.9], [-69.8, 25.05], g(-70, 25.5) - 1, g(-70, 25.5) + 1.9); wall([-69.8, 25.05], [-70.9, 25.9], g(-70, 25.5) - 1, g(-70, 25.5) + 1.9); box(GUARD[0], GUARD[1], 2, 1.8, g(...GUARD) - 1, g(...GUARD) + 2.5); for (const e of [-1.85, 1.85]) post([BOARD[0] + e * 0.98, BOARD[1] + e * 0.2], 0.13, 24, 34.5)
  for (const t of YARD_TREES) post(t, 0.13, g(...t) - 0.5, g(...t) + 2); for (const p of LAMPS) post([p[0], p[1]], 0.25, g(p[0], p[1]) - 0.5, g(p[0], p[1]) + 8.6); for (const p of BOLLARDS) post(p, 0.1, g(...p) - 0.5, g(...p) + 1); box(TROLLEY[0], TROLLEY[1] + 0.55, 8.2, 1.2, 30, 37)
  // south-west grounds: both sides of parapets, hedge and bed wall; kerbs are low enough to ride over
  for (const [l, h] of [...RAMP_W.map(r => [r, RAMP_H] as const), [HEDGE, HEDGE_H] as const, [CORNER, 0.55] as const, [FRONT_WALL, FRONT_H] as const]) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], lo = Math.min(g(...a), g(...b)) - 1, hi = Math.max(g(...a), g(...b)) + h; wall(a, b, lo, hi); wall(b, a, lo, hi) }
  for (const [s0, n0, r, h] of ROCKS) post([s0, n0], r * 0.85, g(s0, n0) - 1, g(s0, n0) + h * 0.8)
}
