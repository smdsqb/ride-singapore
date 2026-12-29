import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/** Everything in this folder is modelled in world metres and world heights; index.ts moves it to the origin AT. Numbers: docs/research/landmarks/sarath-city.md. */
export type P = readonly [number, number]
export const AT: [number, number] = [-2061, -2201]
/** Mapped outline (OpenStreetMap way 574673965), seen from outside from left to right. */
export const SW: P = [-2123.4, -2143.8], SE: P = [-1985.2, -2082], NE: P = [-1922, -2221.9], N1: P = [-2034.4, -2263.7], N2: P = [-2052.2, -2234.8], N3: P = [-2087.8, -2250.7], N4: P = [-2097.2, -2252.7], W1: P = [-2120.8, -2200.4], W2: P = [-2124.8, -2163]
export const RING: P[] = [SW, SE, NE, N1, N2, N3, N4, W1, W2]
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
export const LE = dist(SE, NE), LS = dist(SW, SE)
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Point s metres from A towards B and `out` metres in front of the wall AB. */
export const along = (A: P, B: P, s: number, out = 0): P => { const L = dist(A, B), x = (B[0] - A[0]) / L, z = (B[1] - A[1]) / L; return [A[0] + x * s - z * out, A[1] + z * s + x * out] }
/** Draws on the wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(dist(A, B)); m.pop() }
export const q = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Box on a wall: x0..x1, y0..y1, z0..z1 (out). Its back is left out. */
export const slab = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'n') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
export const ground = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
/** Heights, world metres, from pictures 37 and 40 with both cameras solved together (sarath-city.md). */
export const LEDGE = 39, DECK = 69, DECK2 = 65, STOREY = 4.75
/** Upper edge of the east front at s metres from the corner, and of the south front at s metres from the west end. */
export const topE = (s: number) => s < 109 ? 71 - 0.7 * Math.min(1, Math.max(0, (s - 20) / 26)) : 70.3 - 4.7 * ((s - 109) / 44.5) ** 1.3
export const topS = (_: number) => 71.3
/** The big arch line: height at c metres from the corner. Fits seven measured points of each front within 1 m. */
export const RE = 30.6, RS = 32.4, HA = 30.4, PW = 2.15
export const arch = (c: number, R: number) => LEDGE + HA * Math.max(0, 1 - Math.min(1, c / R) ** PW) ** (1 / PW)
export const reach = (y: number, R: number) => R * Math.max(0, 1 - Math.min(1, Math.max(0, (y - LEDGE) / HA)) ** PW) ** (1 / PW)
