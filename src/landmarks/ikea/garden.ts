// South-west grounds: car park of concrete with its bays and clipped hedge, the ramp of the first bay between white parapets, the two gardens between the
// lanes, the bed at the corner of the hall, and the long forecourt with its parapet. Read in the owner's aerial 19 (numbers only): camera solved on ten corners
// of the building, 1 to 2 m off; where a mapped lane runs beside an edge, the edge keeps 2.5 m from its middle. Everything lies on the ground as it is baked.
// The real ramp climbs to the upper deck (y 31.6); the ground of the game has one level, so it runs in at the level of the lane.
// guess: number and width of the bays, heights of hedge, kerbs and parapets, sizes of the boulders.
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { AT, C, W, ground, local, rnd, type P, type Piece } from './frame'
import { curb, pave, steps, stripe } from './pave'
const world = (m: Mesher, ctx: Ctx, y: number, f: (h: (x: number, z: number) => number) => void) => { m.push().move(-AT[0], -y, -AT[1]); f((x, z) => ctx.ground.base(x, z)); m.pop() }
const lay = (m: Mesher, ctx: Ctx, y: number, r: readonly P[], lift = 0.06) => world(m, ctx, y, h => pave(m, h, r.map(p => W(p[0], p[1])), lift, 42))
const slab = (m: Mesher, k = 0) => m.look({ tex: TEX.concrete_road, col: [0x9b9890, 0x918e86, 0xa3a097][k], rough: 0.88, age: 0.55 }), white = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0xd6d4cb, rough: 0.88, age: 0.75 }), lawn = (m: Mesher) => m.look({ tex: TEX.lawn, col: 0x5b6f36, rough: 0.95, age: 0.3 }), dry = (m: Mesher) => m.look({ tex: TEX.grass_dry, col: 0x8d7d55, rough: 0.97, age: 0.4 })
const yb = (m: Mesher) => (i: number) => { m.look({ tex: TEX.kerb_paint, col: i & 1 ? 0xd8b021 : 0x26272a, rough: 0.8, age: 0.6 }) }
/** Edge of the car park and the outer edge of the bed round it, point for point. */
export const RIM: readonly P[] = [[-61.5, -94], [-68.6, -92.2], [-71.2, -87.4], [-75, -85.4], [-82.6, -72.4], [-88, -70.7], [-88.4, -51.5], [-84.4, -50.7], [-78.8, -42], [-70.2, -41.9]]
const OUT: readonly P[] = [[-61.5, -97.5], [-66.2, -97.9], [-71.6, -93.3], [-76.3, -89], [-86.9, -76.3], [-91.6, -70.2], [-92, -50.5], [-86.4, -47], [-80.6, -39.4], [-70.6, -33.8]]
export const HEDGE: readonly P[] = RIM.map((p, i) => [p[0] * 0.45 + OUT[i][0] * 0.55, p[1] * 0.45 + OUT[i][1] * 0.55] as P), HEDGE_H = 0.75
const LOT: readonly P[] = [...RIM, [-63.2, -42.1], [-58.6, -42.6], [-58.9, -94]]
/** White parapets of the ramp, left and right of the mapped lane into the first bay. */
export const RAMP_W: readonly (readonly P[])[] = [[[-64.73, -119.78], [-71.62, -115.49], [-83.56, -102.23], [-91.5, -90.4]], [[-61.6, -114.2], [-67, -110.7], [-78.8, -98], [-86.5, -87.2]]], RAMP_H = 0.95
const RAMP_FLOOR: readonly P[] = [[-59.4, -119.6], ...RAMP_W[0], ...[...RAMP_W[1]].reverse(), [-59.4, -114.6]]
/** Bed at the corner of the hall, with a white wall round it. */
export const CORNER: readonly P[] = [[-58.8, -41.9], [-62.5, -39.7], [-63.2, -27.3], [-57.7, -24.2], [-51.6, -28.7], [-51.6, -33]]
/** Gardens between the lanes: north of the lane to the car park (lawn), and the dry one towards the main road. */
export const MID: readonly P[] = [[-66.9, -6.6], [-64.9, -13.6], [-70.3, -20.9], [-83.8, -31.6], [-94, -38.8], [-102.5, -48.6], [-108, -47.8], [-111.4, -42], [-107.9, -31.8], [-102.6, -20], [-99.5, -16.6], [-93.5, -13.9], [-86.2, -12.9], [-78, -8]]
export const DRY: readonly P[] = [[-69.3, -1], [-69.3, 16.8], [-76.8, 17.2], [-77.2, 22.2], [-95, 23.2], [-111.5, 21.6], [-109.6, 12.5], [-108.6, 2], [-109.3, -7.6], [-103, -5.9], [-98, -4.8], [-80, -1.9]]
const closed = (r: readonly P[]): P[] => [...r, r[0]]
/** Long parapet between forecourt and service lane, closed at its south end. */
export const FRONT_WALL: readonly P[] = [[1.6, 9.8], [1.6, 13.1], [30, 12.9], [62, 12.5]], FRONT_H = 0.9
const COURT: readonly (readonly P[])[] = [[[-45.4, -10], [-42, -2.8], [-39.4, 1.3], [-36.3, 4.9], [-33, 7.3], [-29.3, 8.8], [-17, 9.7], [-0.4, 9.7], [-0.4, -8.8], [-39.8, -8.8]], [[-0.4, 0.4], [-0.4, 9.7], [1.6, 13], [11.9, 13], [11.9, 0.4]], [[11.9, 6.5], [11.9, 13], [62, 12.5], [150, 12.5], [150, 6.5]]]
/** Boulders of the dry garden: s, n, radius, height. */
export const ROCKS: readonly (readonly [number, number, number, number])[] = [[-74, 10, 1.1, 1.2], [-72.2, 12.6, 0.7, 0.7], [-76, 12.4, 0.9, 0.8], [-73.2, 7.4, 0.6, 0.55], [-78.4, 9, 1.2, 0.9]]
/** Clipped hedge: five faces over a line, a little uneven. */
const hedge = (m: Mesher, g: (s: number, n: number) => number, line: readonly P[], h: number, w: number, col: number) => { const p = steps(line, 1.1); m.look({ tex: TEX.lawn, tri: true, col, rough: 0.95, age: 0.1 }); let l: [number, number, number][] = []
  p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / L, z = (b[0] - a[0]) / L, y = g(...q), H = h + 0.14 * (rnd(i * 1.7 + q[0]) - 0.5), k = w / 2 + 0.12 * (rnd(i * 2.9 + q[1]) - 0.5), r = ([[1, -0.2], [1.08, H * 0.65], [0.72, H], [-0.72, H], [-1.08, H * 0.65], [-1, -0.2]] as const).map(([e, v]): [number, number, number] => [q[0] + x * k * e, y + v, q[1] + z * k * e])
    if (i) for (let j = 0; j < 5; j++) m.quad(l[j], r[j], r[j + 1], l[j + 1]); else m.quad(r[5], r[0], r[1], r[4]).quad(r[4], r[1], r[2], r[3]); if (i === p.length - 1) m.quad(r[0], r[5], r[4], r[1]).quad(r[1], r[4], r[3], r[2]); l = r }) }
const lot: Piece = (m, ctx, y) => { slab(m); lay(m, ctx, y, LOT); slab(m, 1); lay(m, ctx, y, RAMP_FLOOR, 0.05) }
const beds: Piece = (m, ctx, y) => { lawn(m); for (let i = 1; i < RIM.length; i++) lay(m, ctx, y, [RIM[i - 1], RIM[i], OUT[i], OUT[i - 1]], 0.09); lay(m, ctx, y, CORNER, 0.09)
  local(m, y, () => { const g = ground(ctx); curb(m, g, RIM, 0.16, 0.24, 3, () => white(m)); curb(m, g, OUT, 0.16, 0.16, 3, () => white(m)); curb(m, g, CORNER, 0.2, 0.55, 3, () => white(m)); hedge(m, g, HEDGE, HEDGE_H, 1.25, 0x6f8536); hedge(m, g, [[-60.6, -38.4], [-61.4, -29.2], [-57.8, -26.4]], 0.6, 0.9, 0x5f7a38) }) }
const paint: Piece = (m, ctx, y) => local(m, y, () => { const g = ground(ctx), l = (a: P, b: P) => stripe(m, g, a, b, 0.1, 0.075); m.look({ col: 0xe4e2d8, rough: 0.85, age: 0.85 })
  // two rows back to back, one row along the south rim, one along the hedge's straight north part
  l([-73.9, -74.4], [-73.9, -41.9 - 2]); for (let n = -74.4; n < -43; n += 2.54) l([-78.4, n], [-69.4, n]); for (let n = -69.9; n < -51.5; n += 2.55) l([-87.9, n], [-83.1, n]); for (const n of [-80.4, -77.8]) l([-67.4, n], [-62.8, n]) })
const parapets: Piece = (m, ctx, y) => local(m, y, () => { const g = ground(ctx); for (const p of RAMP_W) { curb(m, g, p, 0.22, RAMP_H, 3, () => white(m)); m.look({ tex: TEX.concrete, col: 0xe2dfd6, rough: 0.85, age: 0.5 }); const c = steps(p, 3); for (let i = 0; i < c.length; i += 2) m.box(c[i][0], g(...c[i]) - 0.3, c[i][1], 0.32, RAMP_H + 0.42, 0.32, 'b') }
  curb(m, g, [[-65.6, -119.2], [-72, -115], [-83.7, -102.3]], 0.16, 0.18, 0.5, yb(m)); curb(m, g, FRONT_WALL, 0.22, FRONT_H, 4, () => white(m)) })
const gardens: Piece = (m, ctx, y) => { lawn(m); lay(m, ctx, y, MID, 0.09); dry(m); lay(m, ctx, y, DRY, 0.09) }
const kerbs = (r: readonly P[]): Piece => (m, ctx, y) => local(m, y, () => curb(m, ground(ctx), closed(r), 0.15, 0.17, 0.5, yb(m)))
const planting: Piece = (m, ctx, y) => local(m, y, () => { const g = ground(ctx); hedge(m, g, [[-71.5, -17.6], [-84.6, -28.2], [-93.6, -34.9]], 0.55, 0.8, 0x627c36); hedge(m, g, [[-79.2, 18.4], [-95, 21.2], [-108.6, 19.8]], 0.7, 0.9, 0x5f7535)
  for (const [s, n, r, h] of ROCKS) { const v = g(s, n), k = rnd(s * 3); m.look({ tex: TEX.granite_rock, tri: true, col: 0xa08a74, rough: 0.95, age: 0.2 }).push().move(s, v, n).turn(k * 360).lathe(0, -0.3, 0, [[r * 0.96, 0], [r, 0.3 + h * 0.25], [r * 0.86, 0.3 + h * 0.62], [r * 0.5, 0.3 + h * 0.92], [0, 0.3 + h]], 7).pop() } })
const court: Piece = (m, ctx, y) => { COURT.forEach((r, i) => { slab(m, i === 2 ? 1 : 2); lay(m, ctx, y, r) }) }
export const GARDEN: Piece[] = [lot, beds, paint, parapets, gardens, kerbs(MID), kerbs(DRY), planting, court]
/** From afar: the pale fields and the green ones, no kerbs. */
export const farGarden: Piece = (m, ctx, y) => local(m, y, () => { const g = ground(ctx), flat = (r: readonly P[], col: number) => { m.look({ col, rough: 0.95 }); for (let i = 1; i < r.length; i++) m.quad([r[i - 1][0], g(...r[i - 1]) + 0.1, r[i - 1][1]], [r[i][0], g(...r[i]) + 0.1, r[i][1]], [r[i][0], g(...r[i]) + 0.8, r[i][1]], [r[i - 1][0], g(...r[i - 1]) + 0.8, r[i - 1][1]]) }; flat(HEDGE, 0x5d7434); for (const r of RAMP_W) flat(r, 0xc9c7be) })
