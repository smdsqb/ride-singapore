import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { G, plaza, rnd, type P, type Piece } from './frame'

const BARK = { col: 0xc2bcae, rough: 0.55, age: 0.35 }, WHITE = { col: 0xe3e4e2, rough: 0.45, age: 0.3 }
/** Steel tree: a woven trunk with creeper on it and a wide flat crown of forked twigs. fine 0: silhouette, 1: seen across the garden, 2: beside the road. */
export function tree(m: Mesher, x: number, y: number, z: number, h: number, r: number, fine: 0 | 1 | 2, seed: number) {
  m.push().move(x, y, z).turn(seed * 37)
  const T: [number, number][] = [[0.8, 0], [0.56, h * 0.3], [0.62, h * 0.5], [0.95, h * 0.64]]
  if (!fine) { m.look({ ...BARK, col: 0x9d998e }).lathe(0, 0, 0, [[0.7, 0], [0.6, h * 0.62], [r, h * 0.96]], 5); m.pop(); return }
  m.look({ tex: PATTERN.chain, pitch: 0.36, fill: 0.24, col: 0xb7b1a3, rough: 0.6 }, BUCKET.CUT).lathe(0, 0, 0, T, 10); m.look({ tex: PATTERN.net, pitch: 0.16, fill: 0.34, col: 0x4d5f33, rough: 0.9 }, BUCKET.CUT).lathe(0, 0.1, 0, [[0.72, 0], [0.5, h * 0.3], [0.54, h * 0.52]], 7)
  m.look({ tex: PATTERN.chain, pitch: 0.62, fill: 0.13, col: 0xc2bcae, rough: 0.6 }, BUCKET.CUT).lathe(0, 0, 0, [[0.95, h * 0.64], [r * 0.52, h * 0.82], [r * 0.93, h * 0.95]], 14)
  const N = fine === 2 ? 9 : 6, at = (a: number, q: number, v: number): V3 => [Math.cos(a) * q, v, Math.sin(a) * q], W = Math.PI * 2 / N; m.look(BARK)
  for (let i = 0; i < N; i++) { const a = i * W; m.bar(at(a, T[0][0], 0), at(a + 0.15, T[1][0], T[1][1]), 0.07, 0.06, 3); m.bar(at(a + 0.15, T[1][0], T[1][1]), at(a, T[3][0], T[3][1]), 0.06, 0.06, 3)
    for (const e of [-1, 1]) { const b = a + e * W * 0.24, q = at(b, r * 0.48, h * (0.79 + rnd(seed + i * 5 + e) * 0.03)); m.bar(at(a, T[3][0], T[3][1]), q, 0.055, 0.045, 3); for (const g of [-1, 1]) { const c = b + g * W * 0.13; m.bar(q, at(c, r * (0.92 + rnd(seed + i * 9 + e * 3 + g) * 0.12), h * (0.93 + rnd(seed + i * 7 + e + g * 2) * 0.07)), 0.04, 0.02, 3) } } }
  m.pop()
}
/** The last twigs of a tree beside the road. */
function twigs(m: Mesher, x: number, y: number, z: number, h: number, r: number, seed: number) { m.push().move(x, y, z).turn(seed * 37).look(BARK); for (let i = 0; i < 54; i++) { const a = i / 54 * Math.PI * 2, q = r * (0.6 + rnd(seed + i) * 0.2), b = a + (rnd(seed + i + 70) - 0.5) * 0.22, k = r * (0.9 + rnd(i + 5) * 0.14); m.bar([Math.cos(a) * q, h * (0.83 + (q / r - 0.6) * 0.3), Math.sin(a) * q], [Math.cos(b) * k, h * (0.92 + rnd(i + 25) * 0.09), Math.sin(b) * k], 0.022, 0.012, 3) } m.pop() }
/** Roof of six petals: pale sheets in white rims on a bundle of bent white tubes. */
export function petals(m: Mesher, x: number, y: number, z: number, h: number, r: number, seed: number) {
  m.push().move(x, y, z).turn(seed * 23).look(WHITE); const N = 6
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.3, c = Math.cos(a), s = Math.sin(a); m.bar([c * 0.38, 0, s * 0.38], [c * 0.26, h * 0.55, s * 0.26], 0.09, 0.08, 6); m.bar([c * 0.26, h * 0.55, s * 0.26], [c * 1.5, h * 0.84, s * 1.5], 0.08, 0.05, 5) }
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, L = r * (i % 2 ? 0.92 : 1), up = i % 2 ? 0.22 : 0, S = [[0.12, 0.05], [0.4, 0.42], [0.7, 0.4], [0.9, 0.2], [1, 0]] as const, p = (t: number, w: number): V3 => { const q = t * L, e = w * L; return [Math.cos(a) * q - Math.sin(a) * e, h * 0.8 + up + (q / r) ** 1.6 * h * 0.2 + Math.abs(w) * 0.5, Math.sin(a) * q + Math.cos(a) * e] }
    for (let k = 0; k + 1 < S.length; k++) for (const e of [-1, 1]) { const A = p(S[k][0], 0), B = p(S[k + 1][0], 0), C = p(S[k + 1][0], S[k + 1][1] * e), E = p(S[k][0], S[k][1] * e); m.look({ tex: PATTERN.net, pitch: 0.05, fill: 0.62, col: 0xc6d0d2, rough: 0.3 }, BUCKET.CUT); if (e < 0) m.quad(A, B, C, E, 0, 0, 1, 1); else m.quad(E, C, B, A, 0, 0, 1, 1); m.look(WHITE).bar(E, C, 0.05, 0.05, 3) } }
  m.pop()
}
/** [x, z, height, crown radius, detail]. Forecourt, corner garden, deck, north-east garden: places from the aerial views, +-2 m. */
export const TREES: readonly (readonly [number, number, number, number, 1 | 2])[] = [[-459.5, 815.4, 8.6, 3.9, 2], [-467, 857, 8.8, 4, 2], [-453, 724, 8.2, 3.8, 2], [-466, 744, 8, 3.7, 2], [-421, 840.5, 10, 4.3, 1], [-432, 850, 10.2, 4.4, 1], [-438, 868, 9.2, 4, 1], [-429, 828, 9.4, 4.1, 1], [-439.5, 810, 8.8, 4, 1], [-398, 744.8, 8, 3.6, 1], [-359, 763, 8, 3.6, 1], [-282, 800, 8, 3.7, 1]]
export const PETALS: readonly (readonly [number, number, number, number])[] = [[-464.2, 815.6, 5.6, 3.8], [-465.6, 863.2, 5.8, 4], [-386.5, 751, 5.2, 3.4], [-368, 758, 5.2, 3.4], [-343, 766.8, 5, 3.4]]
const foot = (ctx: Ctx, x: number, z: number) => x > -448 && x < -330 && z > 736 && z < 936 ? plaza(x) : G(ctx, x, z)
export const trees = (a: number, b: number): Piece => (m, ctx, near) => TREES.slice(a, b).forEach(([x, z, h, r, f], i) => tree(m, x, foot(ctx, x, z) - 0.05, z, h, r, near ? f : 0, i + a + 1))
export const petal: Piece = (m, ctx, near) => { if (near) PETALS.forEach(([x, z, h, r], i) => petals(m, x, foot(ctx, x, z) - 0.05, z, h, r, i + 1)) }
export const twig: Piece = (m, ctx) => TREES.slice(0, 4).forEach(([x, z, h, r], i) => twigs(m, x, foot(ctx, x, z) - 0.05, z, h, r, i + 1))
export type { P }
