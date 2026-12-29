import { type Mesher, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import { type P, DECK, MS, ROOF, SE, UE, UW, WS, beg, end, plaster, plasterIn, pos, ring, slab, stone, strip, teal } from './frame'
import type { Ctx } from '../../core/types'
import { C1, C2, CABINS, GARDEN, ISLAND, LAKE, LEG, PLANTERS, POTS, RAMPS, SLAB, WEST, YARD } from './forecourt'
import { BODY, EDGE, RIM, UNDER } from './podium'
import { FLOOR, RING } from './terrace'
import { type Op, zone } from './tower'
/** Ground floor as mapped (way/499025233), wall on the left hand; from P6 at the E tip round the N side to the W end. */
export const FOOT: readonly P[] = [[272.4, 618.1], [265.7, 614.7], [238.4, 644.6], [193.6, 644.6], [181.8, 644.2], [152.6, 677.9], [163.1, 697.6], [177.4, 684.5], [196.4, 663.5]]
/** Bottom of all walls, below the lowest ground of the plot. */
export const LOW = 22
/** Lower storeys under the slab. SE side: windows of the entrance floor between columns, a ledge, small windows and the staff door below. */
export function foot(m: Mesher, far = false) {
  const lobby: Op[] = [[7.3, 11.7], [13.3, 17.6], [19.3, 23.6], [25.3, 29.6], [31, 35.6], [37.2, 47.6], [49, 52.4]].map(([a, b]) => ({ a, b, y0: 35, y1: 37.1, k: 'G' }))
  const low: Op[] = far ? [] : [...[6.9, 13, 19.1, 25, 31.1].flatMap(a => [{ a, b: a + 2, y0: 30, y1: 30.95, k: 's' }, { a: a + 2.3, b: a + 4.3, y0: 30, y1: 30.95, k: 's' }]), { a: 42.4, b: 45.6, y0: 27.4, y1: 30.4, k: 'x' }]
  zone(m, SE, 5.5, 52.8, LOW + 4, UE, [...low, ...lobby]); if (!far) { plaster(m); for (const d of [6.3, 12.2, 18.3, 30.5, 36.5, 48.5]) slab(m, SE, d - 0.42, d + 0.42, 0, 0.55, LOW + 4, 34.6); slab(m, SE, 5.5, 52.8, 0, 0.35, 33.5, 34.5, 'rtb') }
  // round the bend: teal glass over a plain wall
  for (const [f, a, b] of [[SE, beg(), 5.5], [MS, 37.7, end()]] as const) { plaster(m); strip(m, f, a, b, 0, LOW + 4, 0, 34.3); teal(m, 5); strip(m, f, a, b, 0, 34.3, 0, UE, { bay: 1.6, v0: 0, v1: 1 }) }
  // S side of the middle and the W arm: garden storey of dark glass set back under the slab
  for (const [f, a, b, o] of [[MS, beg(), 37.7, -3], [WS, beg(), end(), -2.5]] as const) { plasterIn(m); strip(m, f, a, b, o, LOW, o, 36.8); m.glass(0x2f3c3e, 0.35, 0.7, 21, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 1 }); strip(m, f, a, b, o, 36.8, o, UW, { bay: 1.5, v0: 0, v1: 1 })
    // pale posts that curve outwards to the underside of the slab (aerial view 31)
    if (!far) for (let d = f === WS ? 3 : 4; d < (f === WS ? 46 : 36); d += 5.7) { m.look({ col: 0xaebfc0, rough: 0.5, age: 0.3 }); const H = [[36.8, o + 0.2], [39.4, o + 0.45], [41.2, o + 1], [UW, o + 1.9]]; for (let i = 0; i < 3; i++) m.bar(pos(f, d, H[i][1], H[i][0]), pos(f, d, H[i + 1][1], H[i + 1][0]), 0.22, 0.22, 5) } }
  // garden wall in front of the staff doors, falling to the garage (aerial view 31)
  if (!far) { stone(m); const w = (d: number, y: number, o: number) => pos(SE, d, o, y); m.quad(w(9, LOW + 4, 1.7), w(37, LOW + 4, 1.7), w(37, 28.3, 1.7), w(9, 31, 1.7)).quad(w(37, LOW + 4, 1.4), w(9, LOW + 4, 1.4), w(9, 31, 1.4), w(37, 28.3, 1.4)).quad(w(9, 31, 1.7), w(37, 28.3, 1.7), w(37, 28.3, 1.4), w(9, 31, 1.4)) }
  plaster(m); m.wall(FOOT.slice(0, 3), LOW, 30.2).wall(FOOT.slice(2, 7), LOW, UW); m.glass(0x2f3c3e, 0.35, 0.7, 8, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 1 }); m.wall(FOOT.slice(0, 3), 30.2, UE, false, 1 / 1.6, 1 / 3.7)
}
export function roof(m: Mesher) { m.look({ tex: TEX.concrete, col: 0x5f5d59, rough: 0.95, age: 0.8 }); m.cap(ring(ROOF, 0.6), DECK) }
/** What stops a rider. The drives, both canopies, the drop-off under the prow and the way under the E tip of the slab stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const g = (p: P) => ctx.ground.at(p[0], p[1], 60).y, over = (h: number) => (a: P, b: P) => Math.max(g(a), g(b)) + h
  const run = (r: readonly P[], hi: number | ((a: P, b: P) => number), closed = false, lo?: number) => { for (let i = 0; i + (closed ? 0 : 1) < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s.addWall(a[0], a[1], b[0], b[1], lo ?? Math.min(g(a), g(b)) - 0.6, typeof hi === 'number' ? hi : hi(a, b)) } }
  run([...FOOT, [239.9, 659.7]], ROOF, true, LOW); run(BODY, RIM, true, LOW); run(EDGE.slice(6, 13), RIM, false, UNDER); run(RING.slice(0, 8), FLOOR + 1.2, false, LOW); { const a = pos(SE, 9, 1.55, 0), b = pos(SE, 37, 1.55, 0); run([[a[0], a[2]], [b[0], b[2]]], 29.8) }
  run(LAKE, over(2.6)); run(WEST, over(2)); run(GARDEN, over(1.6)); run(YARD, over(2.4), true); run(ISLAND, over(0.16), true); for (const r of RAMPS) run(r, over(1.05))
  for (const [a, b] of PLANTERS) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / l * 0.45, z = (a[0] - b[0]) / l * 0.45; run([[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]], over(1.1), true) }
  run(SLAB, over(2.4)); for (const p of POTS) s.addCircle(p[0], p[1], 0.52, g(p) - 1, g(p) + 1.5); s.addCircle(245.6, 564.7, 1.75, g([245.6, 564.7]) - 1, UNDER)
  for (const [i, [a, b]] of [C1, C2].entries()) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, c: P = [a[0] + x * LEG[i], a[1] + z * LEG[i]]; run([[c[0] - z * 1.5, c[1] + x * 1.5], [c[0] + z * 1.5, c[1] - x * 1.5]], 36); s.addCircle(a[0], a[1], 1.5, g(a) - 1, g(a) + 3); run([[a[0] + x * 1.3, a[1] + z * 1.3], [a[0] + x * 5.5, a[1] + z * 5.5]], 33.3) }
  for (const c of CABINS) { const a = c.turn * Math.PI / 180, x = [Math.cos(a) * c.w / 2, Math.sin(a) * c.w / 2], z = [-Math.sin(a) * c.d / 2, Math.cos(a) * c.d / 2]; run([[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => [c.x + x[0] * i + z[0] * j, c.z + x[1] * i + z[1] * j] as P), over(2.6), true) }
}
