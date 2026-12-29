import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * World metres and world heights (y 0 = 560 m above the sea); index.ts moves everything to the landmark's origin.
 * Outlines: OpenStreetMap w852979203 (Galaxy) and w1160420176 (pale tower). Heights and rhythm: docs/research/landmarks/galaxy.md.
 */
export type P = readonly [number, number]
export const AT: [number, number] = [-645, 85]
/** Galaxy: west, south, east, north corner. */
export const W: P = [-816.7, 122.4], S: P = [-672.6, 253.8], E: P = [-646.2, 225.3], N: P = [-790.5, 94.1]
/** Pale tower: south, east, north, west corner. */
export const PS: P = [-718.1, 108.8], PE: P = [-683.8, 69.4], PN: P = [-743.5, 18.1], PW: P = [-777.8, 57.5]
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
export const L = dist(W, S), D = dist(S, E)
/** Main roof by laser (ICESat-2, 54 photons, 691.85 m above the sea); 23 glazed storeys of 4.2 m below it; perforated screen above it. */
export const ROOF = 131.85, FH = 4.2, FLOORS = 23, SOF = ROOF - FH * FLOORS, SCR = 136.3, PLAT = 28
/** Half a diamond of the lattice. */
export const A = 3.25
/** Draws on a wall from a (left end, seen from outside) to b: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, a: P, b: P, f: (len: number) => void) { m.push().move(a[0], 0, a[1]).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); f(dist(a, b)); m.pop() }
/** Point u metres along a wall from a to b and `out` metres before it. */
export const off = (a: P, b: P, u: number, out: number): P => { const l = dist(a, b), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * u - z * out, a[1] + z * u + x * out] }
export const g = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Upright quad facing out of the wall, uv in metres unless given. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Box by its ends: x0..x1 along the wall, z0..z1 out of it, y0..y1. */
export const block = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, skip = 'nb') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
/** Which of far() and near() is being built. */
export const mode = { near: true }
