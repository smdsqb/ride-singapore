import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Hotel frame: u runs along the road front from the north end to the south, o comes out towards the road (east), y is world height. Numbers: docs/research/landmarks/trident.md.
 * The origin is the map's north-east corner moved by (13.1, -4.9): the height raster, two street drives, the metro track and the lanes round the house all put the hotel there.
 */
export type P = readonly [number, number]
export type Side = 'N' | 'S' | 'E' | 'W'
export const H0: P = [-415, -1336.8], AT: [number, number] = [-448, -1262]
const DU: P = [-0.4167, 0.909], NO: P = [0.909, 0.4167], DEG = Math.atan2(-DU[1], -DU[0]) * 180 / Math.PI
/** World place of (u, o). */
export const wp = (u: number, o: number): P => [H0[0] + DU[0] * u + NO[0] * o, H0[1] + DU[1] * u + NO[1] * o]
let near = true
/** far() draws the same pieces with their small parts left out. */
export const detail = (b: boolean) => { near = b }
export const fine = () => near
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Everything inside is drawn in the hotel frame: x = -u, z = o. */
export function hotel(m: Mesher, f: () => void) { m.push().move(H0[0], 0, H0[1]).turn(DEG); f(); m.pop() }
export const ground = (ctx: Ctx, u: number, o: number) => { const p = wp(u, o); return ctx.ground.base(p[0], p[1]) }
/** Lowest ground along a line, 0.5 m under it: where a wall starts. */
export const foot = (ctx: Ctx, u0: number, u1: number, o0: number, o1: number) => { let y = 1e9; for (let i = 0; i <= 8; i++) y = Math.min(y, ground(ctx, u0 + (u1 - u0) * i / 8, o0 + (o1 - o0) * i / 8)); return y - 0.5 }
/** Upright quad facing N, S, E or W. a < b run along the wall (u for E and W, o for N and S), `at` is its place on the other axis. */
export function face(m: Mesher, s: Side, a: number, b: number, y0: number, y1: number, at: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) {
  if (s === 'E') m.quad([-b, y0, at], [-a, y0, at], [-a, y1, at], [-b, y1, at], u0, v0, u1, v1); else if (s === 'W') m.quad([-a, y0, at], [-b, y0, at], [-b, y1, at], [-a, y1, at], u0, v0, u1, v1)
  else if (s === 'N') m.quad([-at, y0, b], [-at, y0, a], [-at, y1, a], [-at, y1, b], u0, v0, u1, v1); else m.quad([-at, y0, a], [-at, y0, b], [-at, y1, b], [-at, y1, a], u0, v0, u1, v1)
}
const FACES: Record<string, string> = { N: 'e', S: 'w', E: 's', W: 'n', t: 't', b: 'b' }
/** Box between u0..u1, o0..o1, y0..y1. `skip`: faces left out, N S E W t b. */
export const block = (m: Mesher, u0: number, u1: number, o0: number, o1: number, y0: number, y1: number, skip = '') => m.box(-(u0 + u1) / 2, y0, (o0 + o1) / 2, u1 - u0, y1 - y0, o1 - o0, [...skip].map(c => FACES[c]).join(''))
/** Guest floors of the hotel: twelve of 2.9 m over the podium, counted between the planted ledges (three to a ledge). */
export const YS = 47.8, FH = 2.9, K = (k: number) => YS + k * FH, DECK = K(12), GT = 83.3, RB = 85.3, RT = 87.1, /** slate podium, top of its walls */ YP = 50.6
export const TILE = 0xb4b8bc, SLATE = 0x4d5257, LEDGE = 0x63676a, METAL = 0xc4c7c8, CREAM = 0xd8d6cf, PW = 1.45 // guess: pane width, read off slanted photos
/** Light grey level panels of the blind walls. Course height 0.6 m, measured on the north wall. */
export const tile = (m: Mesher, col = TILE) => m.look({ tex: 23, col, rough: 0.48, age: 0.45 })
export const slate = (m: Mesher, col = SLATE) => m.look({ tex: 22, col, rough: 0.75, age: 0.4 })
export const concrete = (m: Mesher, col = LEDGE, age = 0.5) => m.look({ tex: 20, col, rough: 0.85, age })
/** Glass of whole floors: dark by itself, bright where it mirrors the sky. */
export function glass(m: Mesher, s: Side, a: number, b: number, y0: number, y1: number, at: number, seed: number, o: { lit?: number; tint?: number; mirror?: number; pw?: number; fh?: number; base?: number; rooms?: number; spandrel?: number } = {}) {
  const pw = o.pw ?? PW, fh = o.fh ?? FH, base = o.base ?? YS; m.glass(o.tint ?? 0x22333f, o.mirror ?? 0.6, o.lit ?? 0.34, seed, { rooms: o.rooms ?? ROOMS.flat, spandrel: o.spandrel ?? 0.2, joints: 1 }); face(m, s, a, b, y0, y1, at, a / pw + 40, (y0 - base) / fh + 8, b / pw + 40, (y1 - base) / fh + 8)
}
/** Walls along a chain of (u, o) points, both faces, following nothing: from y0 to y1. */
export function ribbon(m: Mesher, p: readonly (readonly [number, number, number, number])[], t: number) {
  for (let i = 0; i + 1 < p.length; i++) { const [a, b, y0, y1] = p[i], [c, d, z0, z1] = p[i + 1], L = Math.hypot(c - a, d - b), nx = (d - b) / L * t / 2, nz = -(c - a) / L * t / 2
    // corners in the model frame: x = -u, z = o
    const A: [number, number] = [-a - nx, b + nz], B: [number, number] = [-c - nx, d + nz], C: [number, number] = [-a + nx, b - nz], D: [number, number] = [-c + nx, d - nz]
    m.quad([A[0], y0, A[1]], [B[0], z0, B[1]], [B[0], z1, B[1]], [A[0], y1, A[1]]); m.quad([D[0], z0, D[1]], [C[0], y0, C[1]], [C[0], y1, C[1]], [D[0], z1, D[1]]); m.quad([A[0], y1, A[1]], [B[0], z1, B[1]], [D[0], z1, D[1]], [C[0], y1, C[1]])
    if (!i) m.quad([C[0], y0, C[1]], [A[0], y0, A[1]], [A[0], y1, A[1]], [C[0], y1, C[1]]); if (i === p.length - 2) m.quad([B[0], z0, B[1]], [D[0], z0, D[1]], [D[0], z1, D[1]], [B[0], z1, B[1]])
  }
}
export const slats = (m: Mesher, col: number, pitch: number, fill: number, up = false) => m.look({ tex: up ? PATTERN.bars : PATTERN.slats, pitch, fill, col, rough: 0.6 }, BUCKET.CUT)
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** World point s metres from A towards B, `out` metres to the outside (the side on which A is left and B right). */
export const along = (A: P, B: P, s: number, out = 0): P => { const L = dist(A, B), x = (B[0] - A[0]) / L, z = (B[1] - A[1]) / L; return [A[0] + x * s - z * out, A[1] + z * s + x * out] }
/** Draws in the frame of a wall: x along it from its left end seen from outside, z out of it, y world height. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(dist(A, B)); m.pop() }
export const q = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
export const slab = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'n') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
