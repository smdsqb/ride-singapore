import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { fence, fine, ground, on, type P, parapet, q, slab } from '../kc-around/frame'
import { ac, punched, room, rows, tank } from '../kc-around/kit'
/**
 * The group of white flats behind the row: six towers of one type in two rows. Owner's pictures 38 and 41 (cameras solved from Trendset's mapped outline and the raster blocks, +-4 m): 19 storeys counted on the hoods of the
 * window columns, roof 58 m above the court. Narrow sides: white corner with hooded windows, grey rib with a white pattern, dark window column, deep notch. Long sides: stacked balconies, lattice fin, bay with a balcony
 * every second floor, white fin with a crown. guess: the sides that no picture shows are like the ones it does; the places are moved up to 6 m so that the mapped lanes stay free.
 */
export const TOWERS: readonly P[] = [[-1764, -2118], [-1787, -2074], [-1808.5, -2029], [-1722.2, -1991.4], [-1698, -2034.5], [-1675, -2096]]
export const TURN = 23.9
const X = 18.5, Z = 21, FH = 3.05, N = 19, WHITE = 0xd8d7d4, GREY = 0x77797b
const RING: readonly P[] = [[-X, Z], [-3, Z], [-3, Z - 4], [3, Z - 4], [3, Z], [X, Z], [X, 2.5], [X - 4, 2.5], [X - 4, -2.5], [X, -2.5], [X, -Z], [3, -Z], [3, 4 - Z], [-3, 4 - Z], [-3, -Z], [-X, -Z], [-X, -2.5], [4 - X, -2.5], [4 - X, 2.5], [-X, 2.5]]
export const at = (i: number, x: number, z: number): P => { const a = TURN * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [TOWERS[i][0] + x * c - z * s, TOWERS[i][1] + x * s + z * c] }
export const corners = (i: number, o = 0): P[] => [at(i, -X - o, Z + o), at(i, X + o, Z + o), at(i, X + o, -Z - o), at(i, -X - o, -Z - o)]
export const foot = (ctx: Ctx, i: number) => Math.max(...corners(i).map(p => ground(ctx, p))) + 0.2
const white = (m: Mesher) => m.look({ tex: 18, col: WHITE, rough: 0.86, age: 0.5 })
function windows(m: Mesher, L: number, g: number, flip: boolean, seed: number) {
  const top = g + N * FH + 1.1, a = (x0: number, x1: number): P => flip ? [L - x1, L - x0] : [x0, x1], ys = rows(g, FH, N, 0.95, 1.25), w1 = a(2, 3.5), w2 = a(10.4, 12.6), s1 = a(0, 4.6), s2 = a(9.8, L), rib = a(4.6, 9.8)
  punched(m, s1[0], s1[1], g - 2, top, [w1], ys, () => white(m), { seed, flat: true }); punched(m, s2[0], s2[1], g - 2, top, [w2], ys, () => white(m), { seed: seed + 1, flat: true, d: 0.35 })
  m.look({ tex: 18, col: GREY, rough: 0.9, age: 0.6 }); q(m, rib[0], rib[1], g - 2, top, 0.12); if (!fine()) return
  m.quad([rib[1], g - 2, 0.12], [rib[1], g - 2, 0], [rib[1], top, 0], [rib[1], top, 0.12]).quad([rib[0], g - 2, 0], [rib[0], g - 2, 0.12], [rib[0], top, 0.12], [rib[0], top, 0])
  m.look({ tex: PATTERN.mesh, pitch: 0.42, fill: 0.34, col: 0xd9dad9 }, BUCKET.CUT); for (let k = 0; k < N; k++) { const y = g + k * FH + 0.5; for (const [x0, x1] of [a(5.1, 7.2), a(7.8, 9.3)]) q(m, x0, x1, y, y + 2, 0.15, k * 0.13, 0) }
  white(m); for (let k = 0; k < N; k++) { const y = g + k * FH + 2.24; slab(m, w1[0] - 0.25, w1[1] + 0.25, y, y + 0.14, 0, 0.62, 'n') } for (let k = 6; k < N; k += 6) slab(m, s1[0], s1[1], g + k * FH - 0.2, g + k * FH + 0.1, 0, 0.14, 'n')
  for (let k = seed % 3; k < N; k += 4) ac(m, (w1[0] + w1[1]) / 2 + (flip ? -1.6 : 1.6), g + k * FH + 0.4)
}
function balconies(m: Mesher, L: number, g: number, seed: number) {
  const roof = g + N * FH, top = roof + 1.1, F: readonly P[] = [[0.1, 1.25], [2.2, 1.8], [6, 1.8], [8, 1.35]]
  white(m); q(m, 0, 10.2, g - 2, top, 0); q(m, 15.8, L, g - 2, top, 0); q(m, 10.2, 15.8, g - 2, g, 0); q(m, 10.2, 15.8, roof - 0.5, top, 0); m.glass(0x262c2f, 0.3, 0.5, seed, { spandrel: 0.24, rooms: ROOMS.flat, joints: 1 }); q(m, 0.4, 7.8, g, roof, 0.04, 0, 0, 4, N)
  for (let k = 0; k < N; k++) { const y = g + k * FH; white(m)
    if (!fine()) { if (k % 2) q(m, 0.1, 8, y - 0.2, y + 0.5, 1.7); continue }
    for (let i = 0; i < 3; i++) { const [a, c] = F[i], [b, d] = F[i + 1]; m.quad([a, y - 0.22, c], [b, y - 0.22, d], [b, y + 0.2, d], [a, y + 0.2, c]).quad([a, y - 0.22, 0], [b, y - 0.22, 0], [b, y - 0.22, d], [a, y - 0.22, c]) }
    m.look({ tex: 24, col: 0x9a958c, rough: 0.6, age: 0.6 }); for (let i = 0; i < 3; i++) { const [a, c] = F[i], [b, d] = F[i + 1]; m.quad([a, y + 0.02, c], [b, y + 0.02, d], [b, y + 0.02, 0], [a, y + 0.02, 0]) }
    m.look({ tex: PATTERN.bars, pitch: 0.11, fill: 0.3, col: 0x2e3234 }, BUCKET.CUT); for (let i = 0; i < 3; i++) { const [a, c] = F[i], [b, d] = F[i + 1]; m.quad([a, y + 0.2, c - 0.04], [b, y + 0.2, d - 0.04], [b, y + 1.12, d - 0.04], [a, y + 1.12, c - 0.04]) }
  }
  // lattice fin, bay, white fin with slots, crown
  white(m); slab(m, 8, 10.2, g - 2, top + 0.6, 0, 1.75, 'nb'); slab(m, 15.8, L, g - 2, top + 1.4, 0, 1.95, 'nb'); slab(m, 0, 15.8, roof - 0.5, top + 0.6, 0, 1.75, 'n')
  punched(m, 10.2, 15.8, g, roof - 0.5, [[12, 14.4]], rows(g, FH, N, 0.3, 1.95).slice(0, N - (fine() ? 0 : 1)).map(([a, b]) => [a, Math.min(b, roof - 0.6)] as P), () => m.look({ tex: 18, col: 0xcfcfcd, rough: 0.88, age: 0.5 }), { seed: seed + 3, flat: true }); if (!fine()) return
  m.look({ tex: PATTERN.holes, pitch: 0.5, fill: 0.45, col: 0x9b9d9e }, BUCKET.CUT); q(m, 8.3, 9.9, g + 1, roof - 0.6, 1.79); m.look({ col: 0x3a3e40, rough: 0.7 }); for (let k = 0; k < 3; k++) q(m, 17, 17.35, g + 1.5 + k * 19, g + 17 + k * 19, 1.97)
  white(m); for (let k = 1; k < N; k += 2) { const y = g + k * FH; slab(m, 10.2, 15.8, y - 0.16, y + 0.16, 0.02, 1.3, 'nwe') } for (let k = 6; k < N; k += 6) slab(m, 15.7, L + 0.1, g + k * FH - 0.2, g + k * FH + 0.1, 0, 2.08, 'n')
  m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.3, col: 0x303436 }, BUCKET.CUT); for (let k = 1; k < N; k += 2) { const y = g + k * FH; q(m, 10.2, 15.8, y + 0.16, y + 1.1, 1.26) }
  m.look({ col: 0x8d9091, rough: 0.8 }); for (const x of [1.6, 4.4, 7.2]) m.quad([x, top + 0.62, 1.4], [x + 1.6, top + 0.62, 1.4], [x + 1.6, top + 0.62, 0.35], [x, top + 0.62, 0.35])
}
function notch(m: Mesher, L: number, g: number, seed: number) {
  const top = g + N * FH + 1.1; white(m); q(m, 0, L, g - 2, top, 0); m.glass(0x262c2f, 0.3, 0.45, seed, { spandrel: 0.5, rooms: ROOMS.flat, joints: 0 }); q(m, L / 2 - 0.55, L / 2 + 0.55, g, g + N * FH, 0.03, 0.1, 0, 0.6, N)
  if (fine()) { white(m); for (let k = 0; k < N; k++) { const y = g + k * FH + 2.3; slab(m, L / 2 - 0.8, L / 2 + 0.8, y, y + 0.13, 0, 0.6, 'nb') } }
}
/** One tower, a third at a time: 0 the narrow sides, 1 the balcony sides, 2 the roof. */
export function tower(m: Mesher, ctx: Ctx, t: number, part: number) {
  const g = foot(ctx, t), roof = g + N * FH; m.push().move(TOWERS[t][0], 0, TOWERS[t][1]).turn(TURN)
  if (part < 2) for (let i = 0; i < RING.length; i++) { const A = RING[i], B = RING[(i + 1) % RING.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]), long = Math.abs(A[0] - B[0]) > 9, tall = Math.abs(A[1] - B[1]) > 9; if ((part === 1) !== tall) continue; on(m, A, B, () => { if (tall) balconies(m, L, g, t * 7 + i); else if (long) windows(m, L, g, i === 4 || i === 14 ? true : false, t * 7 + i); else notch(m, L, g, t * 5 + i) }) }
  if (part === 2) {
    parapet(m, RING, roof, roof + 1.1, 0.2, 0xd9d9d7, 0x9b968c, 0xe0e0de); room(m, 0, roof, 0, 9, 5.2, 5.5, WHITE); room(m, -1, roof, -6.5, 5, 3, 5, 0xd9d9d6); room(m, 2, roof, 7, 4.5, 2.8, 4, 0xdededb)
    if (fine()) { for (const [i, x, z] of [[0, 6.6, 5], [1, 8.6, 5], [2, -7, -5], [3, -9, -5]]) tank(m, x, roof, z, 0.8, 1.7, i % 2 ? 0x24282b : 0xe4e4e0); white(m); for (const [x, z] of [[-13, 12], [12, -12], [-12, -13], [13, 13]]) m.box(x, roof, z, 1.4, 0.9, 1.4, 'b') }
  }
  m.pop()
}
/** Club house between the rows (pictures 38 and 41): dark stone, two storeys, green flat roof, long skylight, stair box; the pool with its paving north of it. Height 11 m from picture 41. */
export const CLUB: P = [-1762, -2013]
export function club(m: Mesher, ctx: Ctx) {
  const g = ground(ctx, CLUB), y = g + 11, W = 25, D = 34; m.push().move(CLUB[0], 0, CLUB[1]).turn(TURN)
  const r: readonly P[] = [[-W / 2, D / 2], [W / 2, D / 2], [W / 2, -D / 2], [-W / 2, -D / 2]]
  r.forEach((A, i) => on(m, A, r[(i + 1) % 4], L => { m.look({ tex: 22, col: 0x5b5a57, rough: 0.6, age: 0.4 }); q(m, 0, L, g - 2, y + 0.9, 0); m.glass(0x20282b, 0.45, 0.7, 40 + i, { spandrel: 0.2, rooms: ROOMS.lobby, joints: 2 }); for (const k of [0, 1]) q(m, 1.5, L - 1.5, g + 0.6 + k * 5, g + 4.4 + k * 5, 0.04, 0, k, L / 3, k + 1); if (fine()) { m.look({ tex: 23, col: 0x2f3132, rough: 0.5, metal: 0.3 }); for (const k of [0, 1, 2]) slab(m, 0, L, g + 0.1 + k * 5, g + 0.5 + k * 5, 0, 0.7, 'n'); for (let x = 1.5; x < L; x += 3) slab(m, x - 0.05, x + 0.05, g + 0.5, y, 0.04, 0.2, 'nbt') } }))
  parapet(m, r, y, y + 0.9, 0.25, 0x5b5a57, 0x5f7f78, 0x77756f); m.look({ tex: 25, col: 0x8a9494, rough: 0.5, metal: 0.3 }).box(0, y, -5, 18, 1.1, 5, 'b'); room(m, 8.4, y, 13, 5.5, 3, 5, 0x6e6d69); m.pop()
  const p: P = [-1741.5, -2061], h = Math.max(ground(ctx, [-1749, -2056]), ground(ctx, [-1734, -2068]), ground(ctx, p)) + 0.25; m.push().move(p[0], 0, p[1]).turn(TURN)
  m.look({ tex: 24, col: 0xb59a80, rough: 0.6, age: 0.5 }).box(0, h - 1.6, 0, 20, 1.6, 24, 'b'); m.look({ col: 0x2a9a92, rough: 0.12, age: 0 }).box(0, h, 2, 9, 0.03, 15, 'bnsew').box(-3.5, h, -7, 6, 0.03, 4, 'bnsew')
  if (fine()) { m.look({ tex: 24, col: 0xe8e4da, rough: 0.5 }); for (const s of [-1, 1]) m.box(s * 4.7, h, 2, 0.4, 0.1, 15.4, 'b').box(0, h, 2 + s * 7.7, 9.8, 0.1, 0.4, 'b'); for (let i = 0; i < 6; i++) { m.look({ col: 0xeeeae0, rough: 0.8 }).box(7.6, h + 0.3, -4 + i * 2.4, 1.8, 0.1, 0.7, '').box(8.3, h + 0.4, -4 + i * 2.4, 0.1, 0.4, 0.7, 'b') } m.look({ tex: 13, rough: 0.95 }); for (const s of [-1, 1]) m.box(s * 9.6, h, 0, 0.7, 0.8, 23, 'b') }
  m.pop()
}
/** Compound wall on the outer side of the west lane, with a hedge along it (green strip on picture 41). guess: 2.1 m high. */
export const WALL: readonly [P, P] = [[-1851.5, -2020.2], [-1816.2, -2090]]
export function wall(m: Mesher, ctx: Ctx) {
  fence(m, ctx, WALL[0], WALL[1], 2.1, 0.22, { step: 6, col: 0xcfccc4, tex: 18, cop: 0xaeaaa2, age: 0.8 }); if (!fine()) return
  const n = 12; m.look({ tex: 13, rough: 0.95 }); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = WALL[0][0] + (WALL[1][0] - WALL[0][0]) * t + 0.75, z = WALL[0][1] + (WALL[1][1] - WALL[0][1]) * t + 0.38; m.push().move(x, ground(ctx, [x, z]) - 0.5, z).turn(26.8).box(0, 0, 0, 0.8, 1.7 + (i % 3) * 0.12, 6.1, 'b').pop() }
}
