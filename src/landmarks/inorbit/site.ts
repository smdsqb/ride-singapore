// Inorbit Mall: plan, levels and small building helpers shared by the parts.
// Plan from OSM way 68871414 (local metres, x east, z south). Levels hang on the main road at the west gate.
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
export type P2 = readonly [number, number]
export type V3 = [number, number, number]
export const AT: P2 = [350, 396]
export const NW: P2 = [387.1, 270.4], NE: P2 = [463.6, 293.1], SE: P2 = [419.1, 460.8]
/** West wall, north to south, in three straight parts. */
export const WEST: P2[] = [NW, [362.9, 352.4], [344.2, 416.3], [326.4, 468]]
/** White convex wall, from the cylinder to the entrance. Both ends and the bulge from the owner's aerials 03 and 07 (two solved cameras, 0.5 m apart); photo 55908 solved again agrees. */
export const CONVEX: P2[] = [[330.1, 489.2], [333.7, 489.1], [338.2, 489.2], [345, 490.3], [351.6, 490.9], [359.8, 490.3], [367, 488.7], [374.7, 486.4]]
/** White wing at the south-east corner, from the entrance round to the east wall. */
export const WING: P2[] = [[395, 478.3], [398.5, 479.9], [403, 481.1], [406.2, 480.8], [408.8, 479.8], [411, 478.3], [413.8, 474], [416.2, 469.3], [417.2, 465.8], SE]
/** Cylinder at the south-west corner: the mapped round corner is its foot canopy. Centre and radius from aerials 03, 04 and 07 (within 0.8 m) and from photo 55908 (4.5 m). */
export const CYL = { x: 326.8, z: 486.3, r: 4.55 }
/** Full-height wall from the lane side straight into the cylinder, and the narrow strip beside it towards the mapped line, which is only a low awning. */
export const CORNER: P2[] = [[326.4, 468], [325.7, 482.2], [330.1, 489.2]], AWNING: P2[] = [[326.2, 470], [322.6, 479.6], [321.5, 483], [322.4, 486], [325.7, 482.2]]
/** Edge of the entrance canopy, west to east: this is the line OpenStreetMap has as the mall's outline. */
export const DOOR: [P2, P2] = [[377.6, 483.6], [395.2, 477.4]]
/** Glazed front with the Telugu sign, 2.4 to 4 m behind that line, the two curved white flanks beside its roof, north to south, and the wall between them at
 *  the back. Camera solve of the 2026 aerial of the cable bridge (4 px rms), +-1 m; photo 55908 agrees: it sees the wing's flank past the corner, not the front. */
export const FRONT: [P2, P2] = [[373.6, 480.9], [392.3, 475.9]], LEFT: P2[] = [[370.4, 463.2], [372.4, 469.5], [373.6, 476], [373.6, 480.9]], RIGHT: P2[] = [[382.4, 461], [384.4, 465.6], [388.1, 471.3], [392.3, 475.9]], RECESS: [P2, P2] = [LEFT[0], RIGHT[0]]
/** Middle of the three pairs of doors, metres along FRONT. */
export const GATES = [6.15, 9.97, 13.85]
export interface Lv { y0: number; /** top of the grey foot of the white wall: level, 18.2 m below the top in photo 55908, 18.3 to 19.7 in the aerials */ D: number; /** level of the main road's gate, from which all heights of the building are counted */ F: number; /** floor at the doors: 2.4 m above the road, photo 55908 */ E: number; /** top of the white walls */ R: number; /** top of the copper screen */ S: number; /** office roof */ O: number; g(x: number, z: number): number }
/** guess: 26.9 m. Photo 55908 gives the wall top 19.4 m above an eye standing at the kerb; the kerb is at 26.1 in the ground data. Fixed here, so that a new bake of the ground cannot move the building. */
const GATE = 26.9
export const levels = (ctx: Ctx, y0: number): Lv => { const g = (x: number, z: number) => ctx.ground.base(x, z), F = GATE; return { y0, D: F + 3, F, E: Math.max(F, g(387.4, 484), g(381, 486)) + 0.03, R: F + 21.3, S: F + 24, O: F + 53.6, g } }
/** Office block axes: e metres east along the north face from the NW corner, s metres south. */
export const office = (e: number, s: number): P2 => [NW[0] + e * 0.9587 - s * 0.2845, NW[1] + e * 0.2845 + s * 0.9587]
/** Frame of a facade seen from outside: x runs from a (left) to b (right), y is world height, z comes towards the viewer. Returns the length. Pop afterwards. */
export function face(m: Mesher, L: Lv, a: P2, b: P2) { const dx = b[0] - a[0], dz = b[1] - a[1]; m.push().move(a[0] - AT[0], -L.y0, a[1] - AT[1]).turn(Math.atan2(dz, dx) * 180 / Math.PI); return Math.hypot(dx, dz) }
export const world = (m: Mesher, L: Lv) => m.push().move(-AT[0], -L.y0, -AT[1])
/** Smooth curve through the points. */
export function smooth(p: readonly P2[], step: number): P2[] {
  const o: P2[] = []; for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step))
    for (let k = 0; k < n; k++) { const t = k / n, f = (q: number) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([f(0), f(1)]) } } o.push(p[p.length - 1]); return o
}
export const length = (p: readonly P2[]) => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0)
/** Point and direction at distance s along a path. */
export function along(p: readonly P2[], s: number) { for (let i = 0; ; i++) { const a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; if (s <= l || i + 2 >= p.length) return { x: a[0] + (b[0] - a[0]) / l * s, z: a[1] + (b[1] - a[1]) / l * s, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l }; s -= l } }
/** The path again in n equal steps between s0 and s1. */
export const even = (p: readonly P2[], s0: number, s1: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const q = along(p, s0 + (s1 - s0) * i / n); return [q.x, q.z] })
/** Moved outwards by d (outside = right of travel). */
export const offset = (p: readonly P2[], d: number): P2[] => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * d, q[1] + (b[0] - a[0]) / l * d] })
export type Hole = readonly [x0: number, x1: number, y0: number, y1: number]
/** Upright wall in a face frame with rectangular holes; `uv` maps to bays and floors for glass. */
export function wall(m: Mesher, x0: number, x1: number, y0: number, y1: number, holes: readonly Hole[] = [], z = 0, uv?: (x: number, y: number) => [number, number]) {
  const ys = [...new Set([y0, y1, ...holes.flatMap(h => [h[2], h[3]])])].filter(v => v >= y0 && v <= y1).sort((a, b) => a - b)
  for (let j = 0; j + 1 < ys.length; j++) { const a = ys[j], b = ys[j + 1]; if (b - a < 1e-3) continue; const mid = (a + b) / 2; let x = x0
    const put = (p: number, q: number) => { if (q - p < 1e-3) return; const s = uv ? uv(p, a) : [p, a], t = uv ? uv(q, b) : [q, b]; m.quad([p, a, z], [q, a, z], [q, b, z], [p, b, z], s[0], s[1], t[0], t[1]) }
    for (const h of holes.filter(h => h[2] < mid && h[3] > mid).sort((p, q) => p[0] - q[0])) { put(x, h[0]); x = Math.max(x, h[1]) } put(x, x1) }
}
/** The four inner sides of a hole, d deep. */
export function reveal(m: Mesher, [x0, x1, y0, y1]: Hole, d: number, z = 0) { const b = z - d; m.quad([x0, y0, z], [x0, y0, b], [x0, y1, b], [x0, y1, z]).quad([x1, y0, b], [x1, y0, z], [x1, y1, z], [x1, y1, b]).quad([x0, y0, z], [x1, y0, z], [x1, y0, b], [x0, y0, b]).quad([x0, y1, b], [x1, y1, b], [x1, y1, z], [x0, y1, z]) }
/** Ribbon along a ground path between two heights, which may follow the ground. */
export function ribbon(m: Mesher, p: readonly P2[], lo: number | ((x: number, z: number) => number), hi: number | ((x: number, z: number) => number), uk = 1, v1 = NaN) { const f = (h: typeof lo, q: P2) => typeof h === 'number' ? h : h(q[0], q[1]); let u = 0; for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); m.quad([a[0], f(lo, a), a[1]], [b[0], f(lo, b), b[1]], [b[0], f(hi, b), b[1]], [a[0], f(hi, a), a[1]], u * uk, 0, (u + l) * uk, v1); u += l } }
/** Level band standing out from a curved wall: front, top and underside. */
export function band(m: Mesher, p: readonly P2[], y0: number, y1: number, d: number) { const o = offset(p, d); ribbon(m, o, y0, y1); for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], c = o[i], e = o[i + 1]; m.quad([c[0], y1, c[1]], [e[0], y1, e[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]).quad([a[0], y0, a[1]], [b[0], y0, b[1]], [e[0], y0, e[1]], [c[0], y0, c[1]]) } }
/** Parapet: top and back of a wall whose front is drawn already. */
export function parapet(m: Mesher, p: readonly P2[], y: number, h: number, t = 0.3) { const o = offset(p, -t); for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], c = o[i], e = o[i + 1]; m.quad([a[0], y, a[1]], [b[0], y, b[1]], [e[0], y, e[1]], [c[0], y, c[1]]).quad([e[0], y - h, e[1]], [c[0], y - h, c[1]], [c[0], y, c[1]], [e[0], y, e[1]]) } }
export const C = { white: 0xe8e7e2, white2: 0xe4e7e9, /* read off the lake photo in full sun, where the white wall is (240, 237, 230): (250, 190, 140), (130, 80, 65), (190, 130, 100) */ /* taken down after picture 04, where screen and white wall stand in the same shade */ copper: 0xd29a66, copperDark: 0x784a37, copperMid: 0xa06d4c, greyE: 0x757b84, greyW: 0x606264, dado: 0x6f7377, tower: 0x9c9a98, recess: 0xcfcabc, timber: 0xa67a4e, beige: 0xcdbda4, yellow: 0xf2b930, blue: 0x1c468f, led: 0x465265, steel: 0x3a3f42, ledge: 0xa9a8a4, gold: 0xcbbf9d, stone: 0x4e4f51 }
/** Glass rail: posts, handrail and a pale see-through sheet. */
export function rail(m: Mesher, x0: number, x1: number, y: number, z: number, h = 1.05, step = 1.25) { const n = Math.max(1, Math.round((x1 - x0) / step)); m.look({ col: 0xb9bdc0, rough: 0.35, metal: 0.9, age: 0.1 }); for (let i = 0; i <= n; i++) m.box(x0 + (x1 - x0) * i / n, y, z, 0.05, h, 0.05, 'btn'); m.box((x0 + x1) / 2, y + h, z, x1 - x0, 0.05, 0.07, 'ew'); m.look({ tex: PATTERN.holes, col: 0xa9c0c0, pitch: 0.03, fill: 0.42, rough: 0.2 }, BUCKET.CUT).quad([x0, y + 0.06, z], [x1, y + 0.06, z], [x1, y + h, z], [x0, y + h, z]) }
/** Bar railing: posts and rails as geometry, thin bars from the cut bucket. */
export function bars(m: Mesher, a: P2, b: P2, ya: number, yb: number, h: number, col: number, step = 2.4) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); m.look({ col, rough: 0.5, metal: 0.4, age: 0.5 }); for (let i = 0; i <= n; i++) { const t = i / n; m.box(a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t - 0.1, a[1] + (b[1] - a[1]) * t, 0.06, h + 0.14, 0.06) } for (const q of [0.12, h]) m.bar([a[0], ya + q, a[1]], [b[0], yb + q, b[1]], 0.03, 0.03, 4); m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.16, col, rough: 0.5 }, BUCKET.CUT).quad([a[0], ya + 0.1, a[1]], [b[0], yb + 0.1, b[1]], [b[0], yb + h, b[1]], [a[0], ya + h, a[1]]) }
