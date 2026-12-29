import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { on, uo, type P } from '../tech-park/frame'
/**
 * Data centre beside Block A. Working frame on its road front: s = metres from the west corner along the front to the south-east, d = metres behind the front (negative before it),
 * y = world height. In the model x = s, z = -d. Corners, heights and storeys were measured in four aerial pictures of 2026 whose cameras were solved together (error 1 to 1.5 m),
 * and a second solve by another hand agrees within 1 m: docs/research/landmarks/tech-park-dc.md.
 */
export type Pt = readonly [number, number]
export const LEN = 101.2, BAR = 13.5, MAIN = 77.2, DEEP = 53.8, TOWER = 97.6, NOTCH = 35.8
/** World heights: ground, top of the grey base, storey, top of the glass, roof edge, roof, edge of the tower. */
export const G0 = 30.3, BASE = 36.4, FH = 7, GLASS_TOP = 71.4, EDGE = 79.2, ROOF = 78, TOP2 = 72.4
export const A: P = uo(-16.5, -1.4), B: P = uo(-16.5 - LEN, -1.4), AT: [number, number] = [140, 352]
const D: P = [(B[0] - A[0]) / LEN, (B[1] - A[1]) / LEN]
/** Front frame to world. */
export const sd = (s: number, d: number): P => [A[0] + D[0] * s + D[1] * d, A[1] + D[1] * s - D[0] * d]
export const ground = (ctx: Ctx, s: number, d: number) => { const p = sd(s, d); return ctx.ground.base(p[0], p[1]) }
/** Everything is drawn in the front frame. */
export const frame = (m: Mesher, f: () => void) => on(m, A, B, f)
/** Upright wall between two points [s, d] of the outline, the left end first as seen from outside: x along it, z out of it. */
export const side = (m: Mesher, p: P, q: P, f: (len: number) => void) => on(m, [p[0], -p[1]], [q[0], -q[1]], () => f(Math.hypot(q[0] - p[0], q[1] - p[1])))
/** Box from s0 to s1, d0 (front) to d1 (behind). Skip letters: s front, n back, e south-east, w north-west, t, b. */
export const block = (m: Mesher, s0: number, s1: number, d0: number, d1: number, y0: number, y1: number, skip = 'b') => m.box((s0 + s1) / 2, y0, -(d0 + d1) / 2, s1 - s0, y1 - y0, d1 - d0, skip)
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0, U0 = x0, V0 = y0) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], U0, V0)
/** Outline of the ground plan, from the west corner along the front and round. */
export const PLAN: readonly P[] = [[0, 0], [LEN, 0], [LEN, BAR], [MAIN, BAR], [MAIN, NOTCH], [TOWER, NOTCH], [TOWER, DEEP], [0, DEEP]]
