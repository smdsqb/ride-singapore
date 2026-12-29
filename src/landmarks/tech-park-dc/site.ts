import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { BASE, block, EDGE, frame, ground, PLAN, type Pt, sd, TOP2 } from './frame'
const WHITE = { tex: TEX.plaster_stained, col: 0xc6c3bb, rough: 0.85, age: 0.5 }, BLACK = { col: 0x2a2d30, rough: 0.55 }, STEEL = { col: 0x8d9295, rough: 0.6, metal: 0.3, age: 0.3 }, RAIL = { tex: PATTERN.bars, pitch: 0.13, fill: 0.22, col: 0x2a2d30, rough: 0.5 }
/** Picture 07: canopy before the west half of the front, fence along the bed, guard house at the south corner, wall with a railing along the lane beside the vacant plot (its corners from the solve of the plot's builder). */
const CANOPY = [20.6, 36, -8.4], FENCE: readonly Pt[] = [[68, -16.1], [80, -16.4], [98.6, -16.6]], KERB: readonly Pt[] = [[6, -17], [26, -15.9], [45, -15.8], [68, -16.1]], CABIN = [1.6, 5.6, -13.4, -8.8], HUT = [102, 109.8, -16.4, -10.8], YARD: readonly Pt[] = [[120.6, -17], [115, 20.3], [117.1, 50.7], [120.4, 63.6]]
export const canopy = (m: Mesher) => frame(m, () => {
  const [a, b, z] = CANOPY, y = 34.4; m.look({ tex: TEX.corrugated, col: 0x8f948f, rough: 0.7, age: 0.6 }).quad([a, y + 0.22, -z], [b, y + 0.22, -z], [b, y + 0.5, 0.18], [a, y + 0.5, 0.18]); m.look({ col: 0xd2d0ca, rough: 0.7 }).quad([a, y - 0.12, 0.18], [b, y - 0.12, 0.18], [b, y - 0.12, -z], [a, y - 0.12, -z])
  m.look({ col: 0x9a8474, rough: 0.7, age: 0.4 }); m.box((a + b) / 2, y - 0.2, -z, b - a + 0.3, 0.5, 0.2, ''); for (const x of [a, b]) m.box(x, y - 0.2, (0.18 - z) / 2, 0.2, 0.6, -z - 0.2, ''); m.look(STEEL); for (const x of [a + 0.8, (a + b) / 2, b - 0.8]) m.box(x, 29.6, -z - 0.7, 0.3, y - 29.7, 0.3, 'bt')
  m.look({ col: 0xfff2d8, glow: 0.9, rough: 0.4 }); for (let i = 0; i < 5; i++) m.box(a + 1.8 + i * 3, y - 0.16, 4.2, 0.6, 0.05, 0.6, 't')
})
export const fences = (m: Mesher, ctx: Ctx) => frame(m, () => {
  const h = 1.9; for (let i = 0; i + 1 < FENCE.length; i++) { const [p, q] = [FENCE[i], FENCE[i + 1]], a = ground(ctx, p[0], p[1]), b = ground(ctx, q[0], q[1]); m.look(WHITE); wallRun(m, p, q, a - 0.4, b - 0.4, a + 0.5, b + 0.5, 0.22); m.look(RAIL, BUCKET.CUT); sheet(m, p, q, a + 0.5, b + 0.5, h - 0.5); posts(m, p, q, a + 0.5, b + 0.5, h - 0.45) }
  // low wall along the bed from the lane beside Block A to the fence, and the cabin at that lane (01)
  for (let i = 0; i + 1 < KERB.length; i++) { const [p, q] = [KERB[i], KERB[i + 1]], a = ground(ctx, p[0], p[1]), b = ground(ctx, q[0], q[1]); m.look(WHITE); wallRun(m, p, q, a - 0.4, b - 0.4, a + 0.55, b + 0.55, 0.3) }
  const c = ground(ctx, 3.6, -11); m.look(WHITE); block(m, CABIN[0], CABIN[1], CABIN[2], CABIN[3], c - 0.3, c + 2.7); m.look({ tex: TEX.concrete, col: 0xc9c6be, rough: 0.85, age: 0.5 }); block(m, 1.3, 5.9, -13.7, -8.5, c + 2.7, c + 2.95, ''); m.look({ col: 0x1f2a30, rough: 0.15, metal: 0.2, glow: 0.12 }); block(m, 2.4, 4.8, -13.45, -13.4, c + 1, c + 2.1)
  for (let i = 0; i + 1 < YARD.length; i++) { const [p, q] = [YARD[i], YARD[i + 1]], a = ground(ctx, p[0], p[1]), b = ground(ctx, q[0], q[1]); m.look(WHITE); wallRun(m, p, q, a - 0.8, b - 0.8, a + 2, b + 2, 0.25); m.look(RAIL, BUCKET.CUT); sheet(m, p, q, a + 2, b + 2, 1.1); posts(m, p, q, a + 2, b + 2, 1.15) }
  // sliding gate between fence and guard house, black (tech-park.md, section 6: "a black gate marked as restricted")
  const y = ground(ctx, 113, -16.6); m.look({ tex: PATTERN.bars, pitch: 0.15, fill: 0.5, col: 0x25282b, rough: 0.5 }, BUCKET.CUT); sheet(m, [109.9, -16.6], [120.4, -16.8], y + 0.12, y + 0.12, 2); m.look(BLACK); for (const o of [0.12, 1.1, 2.1]) m.box(115.2, y + o, 16.7, 10.4, 0.08, 0.08, 'ew')
})
const wallRun = (m: Mesher, p: Pt, q: Pt, a0: number, b0: number, a1: number, b1: number, w: number) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / L * w / 2, nz = (q[0] - p[0]) / L * w / 2, P = (r: Pt, e: number, y: number) => [r[0] + nx * e, y, -r[1] + nz * e] as const; m.quad(P(p, 1, a0), P(q, 1, b0), P(q, 1, b1), P(p, 1, a1)).quad(P(q, -1, b0), P(p, -1, a0), P(p, -1, a1), P(q, -1, b1)).quad(P(p, 1, a1), P(q, 1, b1), P(q, -1, b1), P(p, -1, a1)) }
const sheet = (m: Mesher, p: Pt, q: Pt, a: number, b: number, h: number) => m.quad([p[0], a, -p[1]], [q[0], b, -q[1]], [q[0], b + h, -q[1]], [p[0], a + h, -p[1]]).quad([q[0], b, -q[1]], [p[0], a, -p[1]], [p[0], a + h, -p[1]], [q[0], b + h, -q[1]])
const posts = (m: Mesher, p: Pt, q: Pt, a: number, b: number, h: number) => { m.look(BLACK); const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(L / 3); for (let i = 0; i <= n; i++) { const t = i / n; m.box(p[0] + (q[0] - p[0]) * t, a + (b - a) * t, -(p[1] + (q[1] - p[1]) * t), 0.07, h, 0.07, 'b') } m.bar([p[0], a + h, -p[1]], [q[0], b + h, -q[1]], 0.03, 0.03, 4) }
export const hut = (m: Mesher, ctx: Ctx) => frame(m, () => {
  const [a, b, c, d] = HUT, y = ground(ctx, 106, -13), t = 33.5; m.look(WHITE); block(m, a + 0.3, b - 0.3, c + 0.4, d - 0.4, y - 0.3, t); m.look({ tex: TEX.concrete, col: 0xc9c6be, rough: 0.85, age: 0.5 }); block(m, a - 0.2, b + 0.2, c - 0.2, d + 0.2, t, t + 0.35, '')
  m.look({ col: 0x1f2a30, rough: 0.15, metal: 0.2, glow: 0.15 }); block(m, a + 1.1, a + 3.4, c + 0.36, c + 0.5, y + 1, y + 2.2); block(m, b - 0.34, b - 0.26, c + 1.2, c + 3.4, y + 1, y + 2.2); m.look({ col: 0x6f7376, rough: 0.6 }); block(m, a + 5, a + 6, c + 0.35, c + 0.5, y, y + 2.1)
  // plant in the yard between the walls. guess: what it is; picture 07 shows dark green machines and pipes there
  for (let i = 0; i < 3; i++) { const g = ground(ctx, 80 + i * 5.6, 24); m.look({ tex: TEX.shutter, col: 0x4d5a52, rough: 0.6, age: 0.4 }); block(m, 79.5 + i * 5.6, 83.5 + i * 5.6, 18, 31, g - 0.2, g + 2.9); m.look(STEEL); block(m, 80.6 + i * 5.6, 82.4 + i * 5.6, 20, 22, g + 2.9, g + 3.7); m.bar([81.5 + i * 5.6, g + 2.9, -28], [81.5 + i * 5.6, g + 5.4, -28], 0.2, 0.2, 6) }
})
export function solids(s: Solids, ctx: Ctx) {
  const lo = 28.4, line = (p: readonly Pt[], y1: number, closed = false) => { for (let i = 0; i + (closed ? 0 : 1) < p.length; i++) { const a = sd(...p[i]), b = sd(...p[(i + 1) % p.length]); s.addWall(a[0], a[1], b[0], b[1], lo, y1) } }, top = (p: Pt, h: number) => ground(ctx, p[0], p[1]) + h
  // the doorway is 3 m deep, its shutter closed
  line([[0, 0], [52.6, 0], [52.6, 3], [61, 3], [61, 0], [101.2, 0]], EDGE); line([...PLAN.slice(1), PLAN[0]], EDGE); void BASE; void TOP2
  line(FENCE, top(FENCE[1], 2)); line(KERB, top(KERB[1], 0.55)); line([[CABIN[0], CABIN[2]], [CABIN[1], CABIN[2]], [CABIN[1], CABIN[3]], [CABIN[0], CABIN[3]]], top([3.6, -11], 2.8), true); line([[109.9, -16.6], [120.4, -16.8]], top([115, -16.6], 2.2)); line(YARD, top(YARD[1], 3.1)); const [a, b, c, d] = HUT; line([[a, c], [b, c], [b, d], [a, d]], 34, true); line([[79.5, 18], [94.7, 18], [94.7, 31], [79.5, 31]], 33.4, true)
  for (const x of [CANOPY[0] + 0.8, (CANOPY[0] + CANOPY[1]) / 2, CANOPY[1] - 0.8]) { const p = sd(x, CANOPY[2] + 0.7); s.addCircle(p[0], p[1], 0.2, lo, 34.4) }
}
