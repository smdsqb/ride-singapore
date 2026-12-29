import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Everything here is written in world metres and world heights (y 0 = 560 m above sea); index.ts moves it to the landmark's origin.
 * Corners: OpenStreetMap way 1133460476. Heights and the places of bays, fins, terraces and signs: camera solves of one open photo and of three aerial
 * pictures against those corners and the mapped roads (docs/research/landmarks/commerzone.md, section 9), +-1 m near the corners, +-2 to 3 m in between.
 */
export type P = readonly [number, number]
/** One piece of the model. `near` false: the coarse version for far(). It sets its own looks and frames. */
export type Piece = (m: Mesher, ctx: Ctx, near: boolean) => void
export const AT: [number, number] = [-310, 975]
/** Outline of the tower, clockwise seen from above: west, north, east corner, then the court with its inner corner, then the short wing. M lies on the straight court wall. */
export const W: P = [-382.8, 994.5], N: P = [-274.8, 862.8], E: P = [-231, 899], I: P = [-302.9, 986.2], Q: P = [-269.3, 1016.6], S: P = [-306.4, 1057.3]
export const OUTLINE: readonly P[] = [W, N, E, [-274.5, 951.2], I, Q, S]
/** Garden deck, roof of the glass wings, lower and upper edge of the dark cornice, fin tops. */
export const DECK = 53, TOP = 134.4, WTOP = 130.4, CORN = 134.3, PAR = 138.3, FIN = 139.9
/** Storey height; middle of the top row of windows; window rows; half a window. */
export const FH = 4.15, R0 = 128.4, ROWS = 19, HW = 1.2, BASE = 50.2
export const row = (i: number) => R0 - i * FH
/** Joint line under storey j of the glass wings. */
export const FL = (j: number) => 53.3 + FH * j
/** Floors with recessed terraces in the pale walls: the top row and every fourth below it. */
export const TER = [0, 4, 8, 12, 16] as const

export const PALE = 0xc2c0b7, JALI = 0xcdcec9, DARK = 0x414954, CORNICE = 0x4b545f, WHITE = 0xe9ebe8, GREY = 0x8d9091, SOFFIT = 0x26282c, STEEL = 0xaab0b3
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Point on the way from a to b, `s` metres from a and `o` metres to its left hand as the wall is seen from outside: out of the wall. */
export const along = (a: P, b: P, s: number, o = 0): P => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [a[0] + (x * s - z * o) / l, a[1] + (z * s + x * o) / l] }
/** Ground that wheels and feet stand on. */
export const G = (ctx: Ctx, x: number, z: number) => ctx.ground.at(x, z, 60).y
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(Math.hypot(B[0] - A[0], B[1] - A[1])); m.pop() }
/** Upright pane that looks out of the wall. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Box by its edges. */
export const block = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'nb') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
/** Upright wall between two ground points, front to the right hand as one walks from a to b with the outside... seen from outside a is left. Heights may differ at both ends. */
export const pane = (m: Mesher, a: P, b: P, a0: number, a1: number, b0 = a0, b1 = a1) => m.quad([a[0], a0, a[1]], [b[0], b0, b[1]], [b[0], b1, b[1]], [a[0], a1, a[1]])
