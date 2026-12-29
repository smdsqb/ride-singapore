import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { dist, foot, type P } from './frame'
import { crest, EAST, outline, WEST } from './rock'
import { BOULDERS, HEAPS } from './stones'
import { BARS, POSTS } from './street'
/** What stops a rider: the faces at their foot, the back of the scrubby top where it stands clear of the ground, walls, booth, towers and stairs of the foot bridge, posts of the gantry. Carriageways, footpaths and the lane beside the bridge stay free. */
export function solids(s: Solids, ctx: Ctx) {
  const wall = (a: P, b: P, h: number) => { const n = Math.max(1, Math.round(dist(a, b) / 12)); for (let i = 0; i < n; i++) { const at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = at(i / n), q = at((i + 1) / n), g = [foot(ctx, p), foot(ctx, q)]; s.addWall(p[0], p[1], q[0], q[1], Math.min(...g) - 1, Math.max(...g) + h) } }
  for (const c of [WEST, EAST]) { const { front, back } = outline(ctx, c), n = front.length - 1; for (let i = 0; i < n; i++) { wall(front[i], front[i + 1], crest(c, c.way.len * (i + 0.5) / n)); wall(back[i], back[i + 1], 1.2) } wall(front[0], back[0], 1.5); wall(front[n], back[n], 1.5) }
  for (const [x, z, a, w, h, t] of BOULDERS) { const g = foot(ctx, [x, z]), c = Math.cos(t * Math.PI / 180), q = Math.sin(t * Math.PI / 180), e = a - w; for (const k of e > 1 ? [-0.8, 0, 0.8] : [0]) s.addCircle(x + c * e * k, z + q * e * k, w * (k ? 0.78 : 0.96), g - 3, g + h * 0.8) }
  for (const [x, z, r, h] of HEAPS) { const g = foot(ctx, [x, z]); s.addCircle(x, z, r * 0.72, g - 2, g + h) }
  for (const [a, b, h] of BARS) wall(a, b, h); for (const [x, z, r, h] of POSTS) { const g = foot(ctx, [x, z]); s.addCircle(x, z, r, g - 0.5, g + h) }
}
