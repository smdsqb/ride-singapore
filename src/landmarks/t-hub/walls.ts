import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { CAMP, CRANES, DECK, HOARD, LANE, ROW, SITE } from './tower'
import { BOXES } from './dallas'
import { type Frame, DALLAS, foot, HUB, type P, TOWER, wd, WORKS } from './frame'
import { BASE } from './hub'
import { CABINS, CANOPY, DOOR, FENCES, PAV, PLANTERS, POSTS, PZ, RAMP, YARD } from './hubsite'
import { PYLON, WK } from './works'
/** Collision follows what one sees: the glass base, not the boxes 15 m up; the undercroft, the portal of T-Works, the drives and the car park stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const line = (f: Frame, x0: number, z0: number, x1: number, z1: number, h: number, abs = false) => { const a = wd(f, x0, z0), b = wd(f, x1, z1), g = Math.min(foot(ctx, f, x0, z0), foot(ctx, f, x1, z1)); s.addWall(a[0], a[1], b[0], b[1], g - 1, abs ? h : Math.max(foot(ctx, f, x0, z0), foot(ctx, f, x1, z1)) + h) }
  const box = (f: Frame, x0: number, x1: number, z0: number, z1: number, h: number, abs = false) => { line(f, x0, z0, x1, z0, h, abs); line(f, x1, z0, x1, z1, h, abs); line(f, x1, z1, x0, z1, h, abs); line(f, x0, z1, x0, z0, h, abs) }
  box(HUB, BASE.x0 - 0.3, BASE.x1 + 0.2, BASE.z0 - 0.3, BASE.z1 + 0.3, 33, true)
  // T-Works: the portal at the S corner is open to its glass back wall
  { const { x0, x1, z0, z1, top, portal: p, depth: d } = WK; for (const [a, b, c, e] of [[x0, z1, p, z1], [p, z1, p, -d], [p, -d, x1, -d], [x1 - 0.9, -d, x1 - 0.9, z1], [x1 - 0.9, z1, x1, z1], [x1, z1, x1, z0], [x1, z0, x0, z0], [x0, z0, x0, z1]]) line(WORKS, a, b, c, e, top, true) }
  { const y = ctx.ground.base(PYLON.x, PYLON.z), f: Frame = { o: [PYLON.x, PYLON.z], t: PYLON.t }, w = PYLON.w / 2 + 0.4, d = PYLON.d / 2 + 0.4; box(f, -w, w, -d, d, y + PYLON.h, true) }
  box(DALLAS, 0.4, 24.1, 1.6, BOXES[3].z1 - 0.4, BOXES[0].y1, true)
  // building site: outer walls of the deck and of the row along the fence; the lane under the deck stays open between its own walls
  { const { x1, z0, z1 } = SITE, x0 = ROW.x0, l = LANE; for (const [a, b, c, e] of [[x0, z0, x1, z0], [x1, z0, x1, l.z0], [x1, l.z0, l.sx1, l.z0], [l.sx1, l.z0, l.sx1, l.send], [l.sx1, l.send, l.sx0, l.send], [l.sx0, l.send, l.sx0, l.z0], [l.sx0, l.z0, l.x1, l.z0], [l.x1, l.z0, l.x1, l.end], [l.x1, l.end, l.x0, l.end], [l.x0, l.end, l.x0, l.z1], [l.x0, l.z1, x1, l.z1], [x1, l.z1, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]) line(TOWER, a, b, c, e, DECK + 1, true) }
  for (const c of CRANES) if (c.y === undefined) box(TOWER, c.x - 1.4, c.x + 1.4, c.z - 1.4, c.z + 1.4, 45, true)
  for (const x of [CANOPY.x0 + 0.4, CANOPY.x1 - 0.4]) for (let k = 0; k < 4; k++) { const z = CANOPY.z0 + 0.4 + k * (CANOPY.z1 - CANOPY.z0 - 0.8) / 3, p = wd(HUB, x, z), g = foot(ctx, HUB, x, z); s.addCircle(p[0], p[1], 0.16, g - 0.5, g + CANOPY.h) }
  // foot of T-Hub: small houses, planters, posts, fences; lawns, bank and car park stay open
  for (const b of [PAV, RAMP, DOOR]) box(HUB, b.x0, b.x1, b.z0, b.z1, b.h); for (const c of CABINS) box(HUB, c.x - c.w / 2, c.x + c.w / 2, c.z - c.d / 2, c.z + c.d / 2, c.h)
  for (const [a, b] of PLANTERS) box(HUB, a + 0.6, b - 0.6, PZ[0], PZ[1], 0.42); box(HUB, YARD.x0, YARD.x1, YARD.z0, YARD.z1, 2.2)
  for (const f of FENCES) for (let k = 1; k < f.length; k++) line(HUB, f[k - 1][0], f[k - 1][1], f[k][0], f[k][1], 2); for (const [x, z] of POSTS) { const p = wd(HUB, x, z), g = foot(ctx, HUB, x, z); s.addCircle(p[0], p[1], 0.1, g - 0.5, g + 4.8) }
  const run = (p: readonly P[], h: number) => { for (let k = 1; k < p.length; k++) { const [A, B] = [p[k - 1], p[k]]; s.addWall(A[0], A[1], B[0], B[1], Math.min(ctx.ground.base(A[0], A[1]), ctx.ground.base(B[0], B[1])) - 1, Math.max(ctx.ground.base(A[0], A[1]), ctx.ground.base(B[0], B[1])) + h) } }
  run(HOARD, 4); for (const [x0, x1, z0, z1, , h] of CAMP) box(TOWER, x0, x1, z0, z1, h)
}
