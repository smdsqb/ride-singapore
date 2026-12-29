import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { TOPS } from './blocks'
import { foot, inset, NEW, NOVA, ORWELL, ROCK, sc, TWIN, uw, type P } from './frame'
import { frontSolids } from './front-rest'
import { WIDE } from './road'
import { crest, HOARD, hoardAt, lean, reach, rise } from './rock'
import { LEGS, PLANTER } from './median'
import { STEMS } from './canopy'
import { CLOUDS, GATES, PICKET, SEVEN, SHEDS, SIDE, WALL } from './site'
/** Collision follows what stands there: glass lines, sheds, terraces and railing, gate posts and cabins, hoarding, rock. Gates and lanes stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const lo = 12, ring = (p: readonly P[], hi: number, y0 = lo) => p.forEach((A, i) => { const B = p[(i + 1) % p.length]; s.addWall(A[0], A[1], B[0], B[1], y0, hi) })
  for (const [p, top, lob] of [[NOVA, TOPS.nova, 26], [ORWELL, TOPS.orwell, 31.3], [TWIN, TOPS.twin, 22.2], [NEW, TOPS.fresh, 23]] as [readonly P[], number, number][]) { ring(inset(p, 1.1), top); ring(p, top, lob) }
  for (const q of SHEDS) if (q.kind === 'walk') { const [A, B, C, D] = q.p; for (const [a, b] of [[A, B], [C, D]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 8) for (let x = 1; x < L; x += 4.8) s.addCircle(a[0] + (b[0] - a[0]) * x / L, a[1] + (b[1] - a[1]) * x / L, 0.12, lo, foot(ctx, a) + 4.8) } } else ring(q.p, Math.min(...q.p.map(c => foot(ctx, c))) + q.h)
  const wall = (s0: number, c0: number, s1: number, c1: number, h: number) => { const A = sc(s0, c0), B = sc(s1, c1), y = Math.max(foot(ctx, A), foot(ctx, B)); s.addWall(A[0], A[1], B[0], B[1], y - 2, y + h) }, box = (s0: number, s1: number, c0: number, c1: number, h: number) => { wall(s0, c0, s1, c0, h); wall(s1, c0, s1, c1, h); wall(s1, c1, s0, c1, h); wall(s0, c1, s0, c0, h) }
  if (!WIDE) {
  for (const [a, b] of WALL.runs) for (let x = a; x < b; x += 20) { const e = Math.min(b, x + 20); wall(x, WALL.front, e, WALL.front, 0.66); wall(x, WALL.c, e, WALL.c, 1.4) }
  for (const [a, b] of WALL.low) wall(a, WALL.front, b, WALL.front, 0.66)
  for (const [a, c] of CLOUDS) { const p = sc(a, c); s.addCircle(p[0], p[1], 0.12, lo, foot(ctx, p) + 2) }
  for (const G of GATES) if (G.cab === G.cab) for (const q of [-1, 1]) { const p = sc(G.w > 13 ? G.s + q * 1.9 : G.s + q * (G.w / 2 - 0.75), 13.4); s.addCircle(p[0], p[1], 0.22, lo, foot(ctx, p) + 1.1) }
  for (const G of GATES) if (G.cab === G.cab) box(G.cab - 1.2, G.cab + 1.2, 13.1, 15.7, 2.7)
  for (const [s0, s1, c0, c1, h] of [[72, 73.2, 13.3, 19.5, 5], [94.8, 96, 13.3, 19.5, 5], [231.8, 233, 14, 21.2, 7], [261, 262.2, 14, 21.2, 7], [113, 113.8, 13.4, 16.6, 5], [123.8, 124.6, 13.4, 16.6, 5], [50, 63, 14.5, 20.5, 5], [100.3, 110.8, 13.9, 17.4, 4], [218.2, 227.2, 16.2, 16.6, 3.8]]) box(s0, s1, c0, c1, h)
  for (const [x, c0] of [[84, 16.4], [237.6, 17.6], [256.4, 17.6]]) for (const q of [-1, 1]) { const p = sc(x, c0 + q * (x === 84 ? 2 : 2.5)); s.addCircle(p[0], p[1], 0.3, lo, foot(ctx, p) + 5) }
  for (const [a, b, c] of [[222, 239, 6.3], [254, 260, 6.3]]) wall(a, c, b, c, 1.1)
  } else frontSolids(s, ctx)
  for (const [A, B] of LEGS) wall(A[0], A[1], B[0], B[1], PLANTER.h)
  for (const x of SEVEN.posts) for (const q of [-1.8, 1.8]) { const d = x - SEVEN.len / 2, p: P = [SEVEN.at[0] + SEVEN.u[0] * d - SEVEN.u[1] * q, SEVEN.at[1] + SEVEN.u[1] * d + SEVEN.u[0] * q]; s.addCircle(p[0], p[1], 0.3, lo, foot(ctx, p) + 5) }
  for (const [x, z] of STEMS) s.addCircle(x, z, 0.5, lo, foot(ctx, [x, z]) + 5)
  s.addWall(SIDE[0][0], SIDE[0][1], SIDE[1][0], SIDE[1][1], lo, 34)
  s.addWall(PICKET[0][0], PICKET[0][1], PICKET[1][0], PICKET[1][1], lo, 34)
  // the rock: its face, the line behind where the hill is still 1.2 m high, and both ends as high as the rock is drawn there
  const lift = (A: P, B: P, h: number) => s.addWall(A[0], A[1], B[0], B[1], Math.min(foot(ctx, A), foot(ctx, B)) - 3, Math.max(foot(ctx, A), foot(ctx, B)) + h)
  for (let u = 0; u < ROCK.len; u += 12) { const v = Math.min(ROCK.len, u + 12), a = reach(u, 1.2), b = reach(v, 1.2); lift(uw(u, -0.6), uw(v, -0.6), Math.max(1, crest(u))); if (a && b) lift(uw(u, a), uw(v, b), 2.5) }
  for (const u of [0, ROCK.len]) for (let w = -0.6, R = reach(u, 0.5); w < R - 0.1; w += 8) { const e = Math.min(w + 8, R), t = Math.min(e, Math.max(w, lean(u))); lift(uw(u, w), uw(u, e), Math.max(rise(u, w), rise(u, e), rise(u, t))) }
  for (let u = HOARD.u0; u < HOARD.u1; u += 14.5) { const A = hoardAt(u), B = hoardAt(Math.min(HOARD.u1, u + 14.5)), y = Math.max(foot(ctx, A), foot(ctx, B)); s.addWall(A[0], A[1], B[0], B[1], y - 2, y + HOARD.h) }
}
