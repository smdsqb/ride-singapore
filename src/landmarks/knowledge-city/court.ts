import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { on, UNDERFOOT, type P, type Piece } from './frame'
import { BODY } from './elixir-roof'
import { blob } from './front'
/**
 * The court between the two blocks. The place of the basin and the white roof (canopy.ts) are known from aerial pictures; a big screen, restaurants with tables outside and clipped
 * planting are known from articles only: their positions and shapes are guesses, kept plain.
 */
/** Turquoise basin, about 11 x 6 m, in the wide part of the court (aerial pictures 01 and 02, +-1.5 m); guess: its long side runs with the court. */
export const FOUNTAIN: readonly [number, number] = [-81, 449]
/** Its rim, d metres inside the outer edge, left to right seen from outside. */
export const rim = (d: number, n = 14): P[] => Array.from({ length: n }, (_, i) => { const a = -i / n * Math.PI * 2, u = Math.cos(a) * (5.5 - d), v = Math.sin(a) * (3 - d); return [FOUNTAIN[0] - 0.64 * u - 0.768 * v, FOUNTAIN[1] + 0.768 * u - 0.64 * v] })
export const TUBS: readonly (readonly [number, number])[] = [[-38, 402], [-46, 411.5], [-64, 412], [-72, 421.5], [-40, 446], [-48, 455.5], [-93.5, 451], [-101, 460]]
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
const at = (f: (m: Mesher, g: (x: number, z: number) => number) => void): Piece => (m, ctx) => f(m, (x, z) => ctx.ground.base(x, z))
/** Tables and umbrellas along the retail lane */
const tables = (from: number, to: number) => at((m, g) => {
  for (let i = from; i < to; i++) { const t = i / 11, s = i % 2, x = -46 - 44 * t + (s ? 3.2 : 0) * 0.76 - 6.5, z = 434 + 47 * t + (s ? 3.2 : 0) * 0.65 - 5.5, y = g(x, z); m.look({ col: 0x3a332c, rough: 0.6 }).lathe(x, y + 0.72, z, [[0.42, 0], [0.42, 0.04], [0.01, 0.04]], 10).bar([x, y, z], [x, y + 2.35, z], 0.025, 0.025, 5); for (let k = 0; k < 3; k++) { const p = k * 2.1 + i, a = x + Math.cos(p) * 0.85, b = z + Math.sin(p) * 0.85; m.box(a, y + 0.42, b, 0.4, 0.05, 0.4, '').box(a + Math.cos(p) * 0.18, y + 0.45, b + Math.sin(p) * 0.18, 0.36, 0.42, 0.05); for (const [u, v] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) m.bar([a + u * 0.17, y, b + v * 0.17], [a + u * 0.17, y + 0.43, b + v * 0.17], 0.015, 0.015, 3) } m.look({ col: [0xb8402e, 0xe7dfca, 0x2d5a4a][Math.floor(hash(i) * 3)], rough: 0.85, age: 0.3 }).lathe(x, y + 2.05, z, [[1.35, 0], [0.05, 0.5]], 8) }
})
/** Lawns between the walks of the court. guess: their outlines; the pictures show grass here, the baked ground has plain paving. Laid on the ground like a carpet. [corners], cells along and across */
const LAWNS: readonly (readonly [P, P, P, P])[] = [[[-93, 437], [-84.5, 424], [-77, 428], [-88.5, 441.5]], [[-80, 421], [-75, 415.5], [-68.5, 426], [-73.5, 431.5]], [[-71, 436], [-64, 431], [-56, 434.5], [-70, 448]], [[-106, 463], [-96, 450.5], [-92.5, 455.5], [-100.5, 467.5]]]
const lawns: Piece = (m, ctx) => { const U = UNDERFOOT(ctx), n = 5; m.look({ tex: TEX.lawn, tri: true, col: 0x5f7f3a, rough: 0.95, age: 0 }); for (const [a, b, c, d] of LAWNS) { const at = (u: number, v: number): [number, number, number] => { const x = (a[0] + (b[0] - a[0]) * u) * (1 - v) + (d[0] + (c[0] - d[0]) * u) * v, z = (a[1] + (b[1] - a[1]) * u) * (1 - v) + (d[1] + (c[1] - d[1]) * u) * v; return [x, U(x, z), z] }; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) m.quad(at(i / n, (j + 1) / 3), at((i + 1) / n, (j + 1) / 3), at((i + 1) / n, j / 3), at(i / n, j / 3)) } }
export const court: readonly Piece[] = [at((m, g) => {
  { const [x, z] = FOUNTAIN, O = rim(0, 28), I = rim(0.4, 28), y = Math.max(...O.map(q => g(q[0], q[1]))) + 0.45, lo = Math.min(...O.map(q => g(q[0], q[1]))) - 0.5; m.look({ tex: TEX.granite_clad, col: 0xb9b5ab, rough: 0.4 }).prism(O, lo, y, false); for (let i = 0; i < 28; i++) { const j = (i + 1) % 28; m.quad([O[i][0], y, O[i][1]], [O[j][0], y, O[j][1]], [I[j][0], y, I[j][1]], [I[i][0], y, I[i][1]]).quad([I[j][0], y - 0.3, I[j][1]], [I[i][0], y - 0.3, I[i][1]], [I[i][0], y, I[i][1]], [I[j][0], y, I[j][1]]) }
    m.look({ col: 0x2a9d9a, rough: 0.12, glow: 0.12, age: 0 }).cap(I, y - 0.14); m.look({ col: 0xe9f2f4, rough: 0.3, glow: 0.25, age: 0 }); const J = rim(0.9, 12); for (let i = 0; i < 12; i++) { const [a, b] = J[i]; let q: [number, number, number] = [a, y - 0.14, b]; for (let k = 1; k <= 5; k++) { const t = k / 5, w: [number, number, number] = [a + (x - a) * 0.7 * t, y - 0.14 + 4 * 1.5 * t * (1 - t), b + (z - b) * 0.7 * t]; m.bar(q, w, 0.03, 0.03, 4); q = w } } }
}), at((m, g) => {
  // tubs with clipped balls, benches of stone
  TUBS.forEach(([x, z], i) => { const y = g(x, z); m.look({ tex: TEX.concrete, col: 0xb5b0a4, rough: 0.8 }).lathe(x, y - 0.4, z, [[0.75, 0], [0.95, 1.05], [0.85, 1.05], [0.85, 0.95], [0.01, 0.95]], 18); m.look({ tex: TEX.lawn, tri: true, col: 0x3f662c, rough: 0.9, age: 0 }); blob(m, x, y + 0.5, z, 0.85, 1.4, i + 3, 12, 0.08) })
}), tables(0, 6), tables(6, 12), at((m, g) => {
  // big screen on the club house, towards the court, on the part of the wall that the lift tower leaves free
  on(m, BODY[2], BODY[3], L => { const y = g(-79, 495) + 5.4; m.push().move(L * 0.24, 0, 0); m.look({ col: 0x15171a, rough: 0.6 }).box(L * 0.5, y, 0.3, 9.6, 5.6, 0.5, 'n'); m.look({ col: 0x2c5aa0, rough: 0.4, glow: 0.7, age: 0 }).box(L * 0.5, y + 0.25, 0.56, 9.1, 5.1, 0.04, 'n'); m.look({ col: 0xe9eef2, rough: 0.4, glow: 0.8, age: 0 }).box(L * 0.5 - 1.6, y + 2.9, 0.59, 4.4, 0.9, 0.02, 'n').box(L * 0.5 - 2.2, y + 1.7, 0.59, 3.2, 0.4, 0.02, 'n'); m.look({ col: 0xe98a22, rough: 0.4, glow: 0.8, age: 0 }).box(L * 0.5 + 2.6, y + 1.3, 0.59, 2.2, 2.6, 0.02, 'n'); m.pop() })
}), lawns]
