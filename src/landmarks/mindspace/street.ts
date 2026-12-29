// What a rider passes on Mindspace Road at eye level: white tents and terrace at the west foot of Building 6 (owner's picture 18: two rows, about 22 m long, between the round nose and the portal),
// piers, doors and planters under its first band, and frames, louvres, doors, canopies and planters on the stone foot of Building 9. guess: which of the grey fields of 9 are louvres and doors, number and size of the planters, posts of the tents.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { STEP, W9 } from './b9'
import { apron, on, spot, type P } from './kit'
import { B6, G, UNDERFOOT, type Draw } from './site'
type Wall = readonly [P, P]
const FOOT: Wall = [B6[4], B6[5]], FRONT: Wall = [B6[5], B6[6]]
/** Tents: along the wall from S0, five a row, two rows. Deck between wall and hedge. */
const S0 = 0.6, W = 4.45, N = 5, OUT = [0.7, 3.4, 6.1] as const, HEDGE = 6.45 /* its outer face stays clear of the service lane, which comes within 7 m of the wall */
/** Planters: wall, from, to, distance of their middle from the wall. The rider hits them (walls.ts). */
export const PLANTERS: readonly (readonly [Wall, number, number, number])[] = [
  [FOOT, S0, 9.6, HEDGE], [FOOT, 13.2, 17.8, HEDGE], [FRONT, 11.5, 17, 0.75], [FRONT, 25.5, 31, 0.75], [FRONT, 33, 38.5, 0.75],
  ...W9.map((w): readonly [Wall, number, number, number] => [w, 0.6, 3.2, 0.62]), [STEP, 12, 16, 0.62], [STEP, 60, 66, 0.62],
]
export const TENTPOSTS: readonly P[] = OUT.flatMap(o => Array.from({ length: N + 1 }, (_, i) => spot(...FOOT, S0 + i * W, o)))
const low = (g: (x: number, z: number) => number, w: Wall, a: number, b: number, o: number) => [g(...spot(...w, a, o)), g(...spot(...w, b, o))] as const
function planter(m: Mesher, g: (x: number, z: number) => number, [w, a, b, o]: (typeof PLANTERS)[number]) {
  const [ya, yb] = low(g, w, a, b, o), y = Math.max(ya, yb) + 0.62, d = 0.42; on(m, ...w, () => {
    m.look({ tex: TEX.granite_clad, col: 0x6f6a64, rough: 0.6, age: 0.4 }).box((a + b) / 2, Math.min(ya, yb) - 0.3, o, b - a, y - Math.min(ya, yb) + 0.3, d * 2, 'bt')
    m.look({ tex: TEX.leaf_litter, col: 0x4c4236, rough: 1 }); m.quad([a, y - 0.06, o + d], [b, y - 0.06, o + d], [b, y - 0.06, o - d], [a, y - 0.06, o - d])
    // clipped hedge, uneven along its top
    const n = Math.max(2, Math.round((b - a) / 1.7)); m.look({ tex: TEX.lawn, col: 0x4d6b35, rough: 1, age: 0.3 }); for (let i = 0; i < n; i++) { const x = a + 0.1 + (b - a - 0.2) * (i + 0.5) / n, h = 0.42 + 0.14 * Math.sin(i * 2.3 + a); m.box(x, y - 0.06, o, (b - a - 0.2) / n + 0.02, h, d * 1.65, 'b') } })
}
/** Field in a stone wall with a raised frame: louvres, or glass doors under a small canopy on two rods. */
function field(m: Mesher, x: number, w: number, y0: number, y1: number, z: number, door: boolean, seed: number) {
  if (door) { m.glass(0x33424a, 0.4, 0.85, seed, { rooms: ROOMS.lobby, joints: 1, spandrel: 0.05 }); m.quad([x, y0, z + 0.03], [x + w, y0, z + 0.03], [x + w, y1, z + 0.03], [x, y1, z + 0.03], 0, 0, Math.round(w / 1.1), 1) }
  else { m.look({ col: 0x1f2224, rough: 0.9 }); m.quad([x, y0, z + 0.02], [x + w, y0, z + 0.02], [x + w, y1, z + 0.02], [x, y1, z + 0.02]); m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.55, col: 0x8f9698, rough: 0.5, metal: 0.4 }, BUCKET.CUT); m.quad([x, y0, z + 0.09], [x + w, y0, z + 0.09], [x + w, y1, z + 0.09], [x, y1, z + 0.09]) }
  m.look({ col: door ? 0x3b3f42 : 0xa9a49a, rough: 0.5, metal: door ? 0.4 : 0, age: 0.3 }); m.box(x - 0.07, y0, z + 0.09, 0.14, y1 - y0 + 0.14, 0.18, 'nb').box(x + w + 0.07, y0, z + 0.09, 0.14, y1 - y0 + 0.14, 0.18, 'nb').box(x + w / 2, y1, z + 0.09, w, 0.14, 0.18, 'new'); if (!door) { m.box(x + w / 2, y0 - 0.12, z + 0.1, w + 0.28, 0.12, 0.22, 'n'); return }
  const mid = x + w / 2; m.look({ col: 0x4a4e51, rough: 0.45, metal: 0.4 }).box(mid, y1 + 0.32, z + 0.8, w + 1.2, 0.16, 1.6, 'n'); for (const e of [-1, 1]) m.bar([mid + e * w * 0.45, y1 + 0.48, z + 1.4], [mid + e * w * 0.45, y1 + 1.5, z], 0.025, 0.025, 4)
  m.look({ col: 0xfff0d2, glow: 0.9 }).box(mid, y1 + 0.29, z + 0.8, 0.5, 0.03, 0.2, 't'); m.look({ col: 0xb9bec0, rough: 0.3, metal: 0.7 }); for (const e of [-0.12, 0.12]) m.box(mid + e, y0 + 0.8, z + 0.09, 0.035, 0.7, 0.05, 'nb')
}
export const tents: Draw = (m, ctx: Ctx, near) => {
  if (!near) return; const g = UNDERFOOT(ctx), base = Math.max(...TENTPOSTS.map(p => g(...p))), eave = base + 2.55
  m.look({ tex: TEX.paver_zigzag, col: 0xa8998a, rough: 0.85, age: 0.5 }); apron(m, ...FOOT, S0 - 0.3, S0 + N * W + 0.3, 0.12, HEDGE - 0.42, g, 2.5)
  on(m, ...FOOT, () => {
    for (const [r, z0] of [OUT[0], OUT[1]].entries()) for (let i = 0; i < N; i++) { const z1 = OUT[r + 1], a = S0 + i * W, b = a + W, cx = (a + b) / 2, cz = (z0 + z1) / 2, up = eave + (r ? 0 : 0.35), ring = (t: number, y: number) => [[a, z1], [b, z1], [b, z0], [a, z0]].map(([x, z]): [number, number, number] => [cx + (x - cx) * t, y, cz + (z - cz) * t]), R = [ring(1, up), ring(0.42, up + 0.62), ring(0.04, up + 1.75)]
      m.look({ tex: TEX.tarpaulin, col: (i + r) % 3 ? 0xeeebe3 : 0xe4dfd3, rough: 0.75, age: 0.35, glow: 0.05 }); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; for (const j of [0, 1]) m.quad(R[j][k], R[j][n], R[j + 1][n], R[j + 1][k]); const [p, q] = [R[0][k], R[0][n]], d = (v: [number, number, number], y: number): [number, number, number] => [v[0], v[1] - y, v[2]]; m.quad(R[0][n], R[0][k], R[2][k], R[2][n]); if (r && !k || !r && k === 2) m.quad(d(p, 0.26), d(q, 0.26), q, p) } }
    m.look({ col: 0xd8d9d6, rough: 0.4, metal: 0.4 }); for (const [r, o] of OUT.entries()) for (let i = 0; i <= N; i++) { const s = S0 + i * W; m.bar([s, g(...spot(...FOOT, s, o)) - 0.1, o], [s, eave + (r ? 0 : 0.35), o], 0.05, 0.05, 5) }
    // tables of the terrace, dark tops on one leg
    for (let i = 0; i < 9; i++) { const s = 2.6 + (i % 5) * W, o = i < 5 ? 2.05 : 4.6, y = g(...spot(...FOOT, s, o)); if (i > 4 && s > 9 && s < 14) continue; m.look({ col: 0x5b4434, rough: 0.5 }).box(s, y + 0.72, o, 1.5, 0.05, 0.8, ''); m.look({ col: 0x2c2e30, rough: 0.5, metal: 0.4 }).box(s, y, o, 0.09, 0.72, 0.09, 'tb'); m.look({ col: 0x3a3532, rough: 0.7 }); for (const e of [-0.72, 0.72]) m.box(s, y + 0.36, o + e, 1.4, 0.09, 0.34, 'n') }
  })
}
export const street: Draw = (m, ctx: Ctx, near) => {
  if (!near) return; const g = G(ctx); for (const p of PLANTERS) planter(m, g, p)
  // Building 6: stone piers in front of the set-back glass, doors E of the portal, a line of light under the band.
  on(m, ...FRONT, () => { m.look({ tex: TEX.granite_clad, col: 0x74675c, rough: 0.5, age: 0.4 }); for (const x of [10.6, 21.4, 32, 42.6]) m.box(x, 27.41, -0.3, 0.9, 4.98, 0.56, 'nbt'); field(m, 22.6, 2.2, 27.45, 30, -0.58, true, 71); m.look({ col: 0xfff0d2, glow: 0.8, age: 0 }).box(30, 32.36, -0.3, 40, 0.04, 0.08, 't') })
  // Building 9: the curve towards the south circle, then the first and last grey fields of the wall opposite Building 8.
  for (const [i, w] of W9.entries()) on(m, ...w, L => { const y = Math.max(...low(g, w, 0.3, L - 0.3, 0.2)) + 0.15; field(m, 4, Math.min(3.4, L - 4.6), i === 2 ? y : y + 0.9, i === 2 ? y + 2.5 : y + 3.4, 0.02, i === 2, 72 + i) })
  on(m, ...STEP, () => { for (const [x, d] of [[2, 0], [69, 1], [94, 0], [100, 0]] as const) { const y = Math.max(...low(g, STEP, x, x + 4, 0.2)) + 0.15; field(m, x, d ? 2.4 : 4, d ? y : y + 0.8, d ? y + 2.5 : y + 3.3, 0.03, !!d, 80 + x) } })
}
