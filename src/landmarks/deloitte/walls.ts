import type { Ctx } from '../../core/types'
import type { Solids } from '../../core/solids'
import { gnd, low, type P, PH, T1, T2, toWorld, type Frame, FR } from './frame'
import { FPLAN } from './other'
import { APRON } from './tower'
import { BEAM, BENCH, FRONT, LODGE, OVALPOSTS, STATUE, WEDGE } from './site'
import { OUT } from './white'
/** What stops a rider: the feet of the buildings as drawn. The court, the gates and the way under the skywalk stay open; under the bare frame only the core and its edge are closed. */
export function solids(s: Solids, ctx: Ctx) {
  const ring = (f: Frame | null, p: readonly P[], y1: number, closed = true) => { const lo = low(ctx, f, p) - 1; for (let i = 0; i < p.length - (closed ? 0 : 1); i++) { const q = p[(i + 1) % p.length], a = f ? toWorld(f, p[i][0], p[i][1]) : p[i], b = f ? toWorld(f, q[0], q[1]) : q; s.addWall(a[0], a[1], b[0], b[1], lo, y1) } }
  for (const f of [T1, T2]) { ring(f, [...APRON, [-17.25, 49.5], [-14, 49.5], [-14, 57], [-17, 63], [-14, 70.5], [-20.9, 70.5], [-20.9, 180], [-15, 188.5], [15, 188.5], [20.9, 180], [20.9, 70.5], [14, 70.5], [17, 63], [14, 57], [14, 49.5], [17.25, 49.5]], 112) }
  // court and gates: benches, wedges, planted walls, cabins, posts, island. The lanes, the paths and the forecourt stay open.
  const line = (p: readonly P[], h: number, shut = false) => { for (let i = 0; i + 1 < p.length + (shut ? 1 : 0); i++) { const a = p[i], b = p[(i + 1) % p.length], c = toWorld(T1, a[0], a[1]), d = toWorld(T1, b[0], b[1]), g = gnd(ctx, T1, a[0], a[1]), k = gnd(ctx, T1, b[0], b[1]); s.addWall(c[0], c[1], d[0], d[1], Math.min(g, k) - 0.5, Math.max(g, k) + h) } }, dot = (f: Frame, p: P, r: number, h: number) => { const q = toWorld(f, p[0], p[1]), g = gnd(ctx, f, p[0], p[1]); s.addCircle(q[0], q[1], r, g - 0.5, g + h) }
  for (const [a, b] of BENCH) line([a, b], 0.45); for (const w of WEDGE) line(w, 1.2, true); for (const l of FRONT) line(l, 0.9)
  for (const q of LODGE) { line([[q[4], q[6]], [q[5], q[6]], [q[5], q[7]], [q[4], q[7]]], 3.6, true); for (const x of [q[0] + 0.5, q[1] - 0.5]) for (const z of [q[2] + 0.8, (q[2] + q[3]) / 2, q[3] - 0.8]) dot(T1, [x, z], 0.18, 3.6) }
  for (const x of BEAM.posts) dot(T1, [x, BEAM.z], 0.5, 5.4); for (const [f, p] of OVALPOSTS) dot(f, p, 0.28, 3.7); dot(T1, STATUE, 3, 1.5)
  ring(null, OUT, 100); ring(null, PH, 70); ring(FR, FPLAN, 125)
}
