import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { letters } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { curtain, faces, fine, fence, floors, green, on, type P, paint, punched, q, slab, spread, tank, under } from './frame'
/**
 * The house with the red roof edge. A bare frame under nets in January 2025 and in scaffolding in the owner's picture (Kshana Coffee stands there on that map); finished in the aerial of 21 August 2026, which the model follows.
 * Storeys 3.06 m, six over an open ground floor. East side from the left: dark service strip, glass tower with a roof edge of its own, then glass behind a white lattice of round openings on the three upper floors.
 */
export const RING: readonly P[] = [[501.6, 480.4], [522.6, 481], [523.4, 451.8], [502.4, 451.2]]
export const F = [4, 7.1, 10.15, 13.2, 16.3, 19.35, 22.4], TOP = 24, TT = 26.6
const RED = 0x8f4436, GREY = 0x9b9ba6, WHITE = 0xe8e8e3, GLASS = [0x5d6f70, 0.42] as const, X1 = 2.3, X2 = 11.2
export function east(m: Mesher, ctx: Ctx) {
  const [A, B] = faces(RING)[1], g = under(ctx, RING); on(m, A, B, L => {
    m.look({ col: 0x272a2d, rough: 0.8 }); q(m, 0, X1, g, F[6], -0.9); m.quad([0, g, 0], [0, g, -0.9], [0, F[6], -0.9], [0, F[6], 0]); if (fine()) for (let k = 0; k < 6; k++) { m.look({ tex: 20, col: 0x55585b, rough: 0.9 }); slab(m, 0, X1, F[k] - 0.06, F[k] + 0.06, -0.9, -0.1, 'nwe'); m.look({ col: 0xc9cbc9, rough: 0.6 }); slab(m, 0.4, 1.25, F[k] + 0.08, F[k] + 0.72, -0.8, -0.4, 'nb'); slab(m, 1.4, 2.1, F[k] + 0.08, F[k] + 0.72, -0.8, -0.4, 'nb') }
    // glass tower, 0.9 m in front of the rest
    const z = 0.9; curtain(m, X1, X2, [...F, 25.4], 1.27, GLASS, { z, seed: 51, rooms: ROOMS.office, mull: 0xc4c7c6, mullW: 0.09, mullOut: 0.12, band: 0xb4b7b6, bandH: 0.16, bandOut: 0.13 }); m.glass(GLASS[0], GLASS[1], 0.4, 52, { spandrel: 0.1, joints: 1 }); m.quad([X1, F[0], -0.9], [X1, F[0], z], [X1, 25.4, z], [X1, 25.4, -0.9], 0, 0, 2, 7); m.quad([X2, F[0], z], [X2, F[0], 0], [X2, 25.4, 0], [X2, 25.4, z], 0, 0, 1, 7)
    if (fine()) for (let k = 2; k < 7; k++) { m.look({ col: 0xe2e4e2, rough: 0.6, age: 0.4 }); slab(m, X1 + 2.7, X1 + 3.75, F[k] - 1.05, F[k] - 0.2, z + 0.1, z + 0.42, 'n'); slab(m, X1 + 0.25, X1 + 2.4, F[k] + 0.02, F[k] + 0.12, z, z + 0.42, 'n') }
    m.look({ tex: 17, col: WHITE, rough: 0.8, age: 0.35 }); slab(m, X1 - 0.1, X2 + 0.4, g, F[0], -0.9, z + 0.3, 'nbt'); m.look({ tex: 23, col: 0x26292b, rough: 0.5 }); slab(m, X1 + 0.5, X1 + 6.4, 6.25, 7, z + 0.1, z + 0.3, 'n'); m.look({ col: 0xf1ebdc, rough: 0.5, glow: 0.8 }); if (fine()) letters(m, 'KSHANA COFFEE', X1 + 3.45, 6.44, z + 0.3, 0.36, 0.05, 0.17) // guess: where the board hangs; the owner's map has the name here
    if (fine()) { m.look({ col: 0x2b2e30, rough: 0.5 }); for (const x of [4.9, 6, 7.1]) slab(m, X1 + x - 1.9, X1 + x - 1.82, F[0], 6.2, z, z + 0.14, 'n'); m.look({ tex: 22, col: 0x8d8f8e, rough: 0.5 }); for (let i = 0; i < 3; i++) slab(m, X1 + 2.4, X1 + 6, g, F[0] - 0.17 * (i + 1), z + 0.3 + i * 0.34, z + 0.64 + i * 0.34, 'nb') }
    m.look({ col: 0x777a7d, rough: 0.8 }).quad([0, F[6], -0.9], [X1, F[6], -0.9], [X1, F[6], 0], [0, F[6], 0])
    // right part: plain glass below, lattice above
    curtain(m, X2, L, F.slice(1), 2.25, GLASS, { seed: 53, rooms: ROOMS.office, mull: 0xc9cbc8, mullW: 0.12, mullOut: 0.16, band: 0xbfc1be, bandH: 0.22, bandOut: 0.1 }); lattice(m, X2 + 3.3, L, F[4] - 0.1, F[6] + 0.1)
    // open ground floor with round columns
    m.look({ col: 0x33363a, rough: 0.85 }); q(m, X2, L, g, F[1], -4); m.look({ tex: 20, col: 0xb7b5af, rough: 0.9 }).quad([X2, F[1], -4], [L, F[1], -4], [L, F[1], 0], [X2, F[1], 0]); m.quad([L, g, -4], [L, g, 0], [L, F[1], 0], [L, F[1], -4]); m.quad([X2, g, 0], [X2, g, -4], [X2, F[1], -4], [X2, F[1], 0]); if (!fine()) return
    m.look({ tex: 17, col: 0xcbcbc8, rough: 0.8 }); for (const x of [14.6, 19.4, 24.2, 28.6]) m.bar([x, g, -0.5], [x, F[1], -0.5], 0.33, 0.33, 10); m.glass(0x55666a, 0.35, 0.8, 54, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); q(m, 15, 24, g + 0.6, F[1] - 0.4, -3.95, 0, 0, 5, 1)
  })
}
/** White web with round-cornered openings that shift from floor to floor. Form after the aerial; its exact lines are too small to read there: guess. */
function lattice(m: Mesher, x0: number, x1: number, y0: number, y1: number) {
  const nr = 3, h = (y1 - y0) / nr, w = (x1 - x0) / 3, z = 0.55, n = fine() ? 16 : 0; m.look({ tex: 17, col: WHITE, rough: 0.7, age: 0.25 }); if (!n) { for (let r = 0; r <= nr; r++) q(m, x0, x1, y0 + r * h - 0.12, y0 + r * h + 0.12, z); for (let c = 0; c <= 3; c++) q(m, x0 + c * w - 0.15, x0 + c * w + 0.15, y0, y1, z); return }
  const cell = (a: number, b: number, c: number, d: number) => {
    const cx = (a + b) / 2, cy = (c + d) / 2, rx = (b - a) / 2, ry = (d - c) / 2, p = (i: number, k: number): readonly [number, number] => { const t = i / n * Math.PI * 2 + Math.PI / 4, C = Math.cos(t), S = Math.sin(t); if (!k) { const e = 1 / Math.max(Math.abs(C), Math.abs(S)); return [cx + C * e * rx, cy + S * e * ry] } const s = (v: number) => Math.sign(v) * Math.abs(v) ** 0.62; return [cx + s(C) * (rx - 0.1), cy + s(S) * (ry - 0.1)] }
    for (let i = 0; i < n; i++) { const A = p(i, 0), B = p(i + 1, 0), C = p(i + 1, 1), D = p(i, 1); m.quad([D[0], D[1], z], [A[0], A[1], z], [B[0], B[1], z], [C[0], C[1], z]); m.quad([D[0], D[1], z - 0.4], [D[0], D[1], z], [C[0], C[1], z], [C[0], C[1], z - 0.4]) }
  }
  for (let r = 0; r < nr; r++) { const y = y0 + r * h, off = r % 2 ? w / 2 : 0; let x = x0; while (x < x1 - 0.2) { const e = Math.min(x1, x === x0 && off ? x + off : x + w); cell(x, e, y, y + h); x = e } }
}
export function rest(m: Mesher, ctx: Ctx) {
  const g = under(ctx, RING), f = faces(RING); on(m, f[0][0], f[0][1], L => { punched(m, 0, L, g, F[6], [[5.6, 6.3], [16.3, 16.9], [18.1, 18.7]], floors(F.slice(1, 6), 1.2, 2), { col: GREY, age: 0.5 }, { frame: 0x3b3f42, panes: 1, seed: 55, skip: (c, r) => (c === 0) === (r % 2 === 0) && r !== 3 }); m.look({ col: 0x50525a, rough: 0.8 }); if (fine()) for (const x of [4.4, 7.9, 14.3]) slab(m, x - 0.05, x + 0.05, g, F[6], 0, 0.04, 'nbt') })
  // guess: north and west side
  for (const k of [2, 3]) on(m, f[k][0], f[k][1], L => punched(m, 0, L, g, F[6], spread(1, L - 1, k === 2 ? 5 : 7, 1.6), floors(F.slice(0, 6), 0.95, 2.35), { col: GREY, age: 0.55 }, { frame: 0x3b3f42, seed: 56 + k, ledge: 0.3 }))
}
/** Roof edges that lean outwards, red outside, white slope inside; the tower's edge lies 2.6 m higher. */
export function roof(m: Mesher) {
  const edge = (r: readonly P[], y0: number, y1: number, o: number, fill: number) => { const n = r.length, out = (k: number): P => { const c = [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2]; return [r[k][0] + Math.sign(r[k][0] - c[0]) * o, r[k][1] + Math.sign(r[k][1] - c[1]) * o] }, inn = (k: number): P => { const c = [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2]; return [r[k][0] - Math.sign(r[k][0] - c[0]) * 1.5, r[k][1] - Math.sign(r[k][1] - c[1]) * 1.5] }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = r[i], b = r[j], A = out(i), B = out(j), u = inn(i), v = inn(j); m.look({ tex: 23, col: RED, rough: 0.6, age: 0.35 }).quad([a[0], y0, a[1]], [b[0], y0, b[1]], [B[0], y1 - 0.25, B[1]], [A[0], y1 - 0.25, A[1]]); m.quad([A[0], y1 - 0.25, A[1]], [B[0], y1 - 0.25, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]]); m.look({ tex: 17, col: 0xb78f84, rough: 0.8, age: 0.5 }).quad([A[0], y1, A[1]], [B[0], y1, B[1]], [v[0], y1 - 0.55, v[1]], [u[0], y1 - 0.55, u[1]]) }
    m.look({ tex: 20, col: fill, rough: 0.9, age: 0.6 }).cap(r.map((_, i) => inn(i)), y1 - 0.55) }
  edge(RING, F[6], TOP, 1.15, 0xb9ab93); const T: P[] = [[513.4, 480.7], [523.5, 481], [523.75, 469.9], [513.7, 469.6]]; m.look({ tex: 17, col: 0xb7b4ae, rough: 0.8 }).wall(T, TOP - 0.6, 25.4, true); edge(T, 25.3, TT, 0.95, 0xb0a08e); if (!fine()) return
  for (const [x, z] of [[516, 478.4], [517.8, 478.6], [516.1, 476.7], [517.9, 476.8], [519.7, 478.6]]) tank(m, x, TT - 0.5, z, 0.72, 1.25); m.look({ tex: 17, col: 0xe5e3dd, rough: 0.8, age: 0.4 }).box(507.4, TOP - 0.5, 465.8, 6.5, 0.9, 25, 'b'); m.look({ tex: 28, rough: 0.5, metal: 0.4 }); for (let i = 0; i < 4; i++) m.box(517.5, TOP - 0.45, 455 + i * 3.2, 2, 1.3, 1.6, 'b')
}
/** Two-storey pavilion before the house: in the owner's picture painted blue and white, since 2026 pale green with an olive glass front and yellow boards. The boards carry no name that can be read. */
export const HUT: readonly P[] = [[526.7, 468.8], [533.3, 469], [533.4, 453], [526.8, 452.8]]
export function hut(m: Mesher, ctx: Ctx) {
  const g = under(ctx, HUT), Y = 5.2, T = 9.9, f = faces(HUT), pale = { col: 0xc9cfbb, tex: 17, age: 0.4 }, dark = { col: 0x565b52, tex: 17, age: 0.4 }
  on(m, f[0][0], f[0][1], L => { punched(m, 0, L, Y, T, [[4, 5.1]], [[6.6, 8]], dark, { frame: 0xd8dad6, seed: 61 }) }); on(m, f[3][0], f[3][1], L => punched(m, 0, L, Y, T, spread(1, L - 1, 3, 1.6), [[6.4, 8.1]], pale, { frame: 0xd8dad6, seed: 62 })); on(m, f[2][0], f[2][1], L => punched(m, 0, L, Y, T, [[2.4, 4.2]], [[6.4, 8.1]], pale, { frame: 0xd8dad6, seed: 63 }))
  on(m, f[1][0], f[1][1], L => { m.glass(0x4b4a2e, 0.42, 0.8, 64, { spandrel: 0.06, joints: 2, rooms: ROOMS.shop }); q(m, 0.5, 7.4, Y + 0.9, 8.7, -0.25, 0, 0, 5, 1); m.look({ col: 0xd9b62e, rough: 0.6, glow: 0.35 }); slab(m, 0.5, 5.4, 8.7, 9.7, -0.25, 0.12, 'n'); slab(m, 0.5, 7.4, Y, Y + 0.9, -0.25, 0.08, 'n'); m.look({ tex: 17, col: 0xdfe3d6, rough: 0.8, age: 0.3 }); slab(m, 0, 0.5, g, T, 0, 0.1, 'n'); slab(m, 7.4, 7.7, Y, T, 0, 0.1, 'n'); slab(m, 5.4, 7.4, 8.7, T, 0, 0.02, 'n'); slab(m, 0.5, 5.4, 9.7, T, 0, 0.02, 'n'); m.quad([0.5, Y, 0.1], [0.5, Y, -0.25], [0.5, T, -0.25], [0.5, T, 0.1]); m.quad([7.4, Y, -0.25], [7.4, Y, 0.1], [7.4, T, 0.1], [7.4, T, -0.25]); m.push().move(7.7, 0, 0); punched(m, 0, L - 7.7, Y, T, [[0.7, 2.4]], [[6.5, 8.1]], pale, { frame: 0x2d302e, seed: 65 }); m.pop(); m.look({ tex: 17, col: 0xe6e9dc, rough: 0.8 }); slab(m, 7.7, L, Y, Y + 0.8, 0, 0.06, 'n') })
  m.look({ tex: 17, col: 0xdfe3d6, rough: 0.8, age: 0.4 }).cap(HUT, Y, false); m.look({ tex: 17, col: 0xe3e6da, rough: 0.8, age: 0.5 }); const i: P[] = [[527, 468.5], [533, 468.7], [533.1, 453.3], [527.1, 453.1]]; m.wall([...i].reverse(), T - 0.7, T, true); m.look({ tex: 20, col: 0xd5d4cb, rough: 0.9, age: 0.5 }).cap(i, T - 0.7); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; m.quad([HUT[k][0], T, HUT[k][1]], [HUT[n][0], T, HUT[n][1]], [i[n][0], T, i[n][1]], [i[k][0], T, i[k][1]]) }
  m.look({ tex: 17, col: 0xcfd2c6, rough: 0.85, age: 0.5 }); for (const [x, z] of [[527.1, 453.2], [533, 453.4], [533, 461], [527.1, 461], [527.1, 468.4]]) m.box(x, g, z, 0.4, Y - g, 0.4, 'bt'); m.look({ col: 0x3b3e3b, rough: 0.9 }); m.wall([[530, 466.6], [530, 454.6]], g, Y); m.wall([[530, 454.6], [530, 466.6]], g, Y); if (!fine()) return
  m.look({ tex: 28, rough: 0.5, metal: 0.4 }); for (const z of [456, 458]) m.box(529, T - 0.6, z, 1.2, 1, 0.8, 'b'); m.look({ col: 0xdfe3d6, rough: 0.6 }); on(m, f[1][0], f[1][1], () => { for (const x of [2.2, 3.9, 5.6]) slab(m, x - 0.04, x + 0.04, Y + 0.9, 8.7, -0.25, -0.16, 'nbt'); slab(m, 0.5, 7.4, 7.7, 7.78, -0.25, -0.15, 'nwe') })
}
/** White wall and kerbed beds between the house and the footpath. */
export const EDGE: readonly (readonly [P, P])[] = [[[526.2, 482.4], [538.6, 481.6]], [[538.6, 481.6], [539.4, 471.5]]]
export function edge(m: Mesher, ctx: Ctx) { for (const [a, b] of EDGE) { fence(m, ctx, a, b, 1.2, 0.25, { col: 0xdcdcd6, cop: 0xc9c9c2, step: 4, age: 0.5 }); if (fine()) on(m, a, b, L => { void L }) } if (fine()) { const y = ctx.ground.base(536.6, 460); green(m, 454, 468, y - 0.05, 536.6, 0.6, 0x4d6e35, 5, 'z') } void paint }
