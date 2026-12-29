import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { letters } from '../../build/letters'
import { floorOf, HOUSES } from './east'
import { along, dist, fine, ground, lump, on, type P, plot, q, rnd, slab } from './frame'
import { ICICI, PAK, SHAH } from './street'
/** Forecourts between the shops and the footpath of the world bake, plot walls, yard lamps, tea stall. guess: width of the paving, places of walls and lamps; that shoppers park between shop and road is seen in pictures 23 and 33. */
type Q = [number, number]
/** Part of a convex polygon where a·x + b·z >= c. */
const cut = (r: Q[], a: number, b: number, c: number) => { const o: Q[] = []; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], d = p[0] * a + p[1] * b - c, f = q[0] * a + q[1] * b - c; if (d >= 0) o.push(p); if (d * f < 0) { const t = d / (d - f); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } } return o }
/** Paving `lift` over the ground, cut along the 4 m squares of the height field and both their diagonals, so that it follows every fold; the drawn ground lies some centimetres over the height field in places. */
function floor(m: Mesher, ctx: Ctx, A: P, B: P, z0: number, z1: number, lift: number) {
  const S = 4, L = dist(A, B), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, c4 = [along(A, B, 0, z0), along(A, B, L, z0), along(A, B, L, z1), along(A, B, 0, z1)].map((p): Q => [p[0], p[1]]), X = c4.map(p => p[0]), Z = c4.map(p => p[1])
  for (let x = Math.floor(Math.min(...X) / S) * S; x < Math.max(...X); x += S) for (let z = Math.floor(Math.min(...Z) / S) * S; z < Math.max(...Z); z += S) {
    const c = cut(cut(cut(cut(c4, 1, 0, x), -1, 0, -x - S), 0, 1, z), 0, -1, -z - S); if (c.length < 3) continue
    for (const s of [1, -1]) for (const t of [1, -1]) { const r = cut(cut(c, s, s, s * (x + z + S)), t, -t, t * (x - z)); let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1] } if (Math.abs(a) < 0.02) continue
      const v = (a > 0 ? r.reverse() : r).map(p => { const u = p[0] - A[0], w = p[1] - A[1]; return m.v(p[0], ground(ctx, p) + lift, p[1], 0, 1, 0, u * dx + w * dz, w * dx - u * dz) }); for (let i = 1; i + 1 < v.length; i++) m.tri(v[0], v[i], v[i + 1]) }
  }
}
export function yards(m: Mesher, ctx: Ctx) {
  // west side: grey and red pavers before Pakwan Grand and the bank, worn concrete before Shah Ghouse
  m.look({ tex: TEX.paver_zigzag, col: 0xb7aca4, rough: 0.9, age: 0.6 }); floor(m, ctx, PAK[0], PAK[1], 0.42, 8.4, 0.075); floor(m, ctx, ICICI[0], ICICI[1], 0.42, 7.4, 0.075); m.look({ tex: TEX.concrete_road, col: 0xb1aca2, rough: 0.9, age: 0.8 }); floor(m, ctx, SHAH[0], SHAH[1], 0.42, 6.4, 0.075)
  // east side: every shop has laid its own piece
  const T = [[TEX.concrete, 0xaaa59b], [TEX.footpath_tile, 0xa79f93], [TEX.paver_zigzag, 0xa1938a], [TEX.concrete_road, 0xa8a297]] as const
  HOUSES.forEach((h, i) => { if (h.kind === 4) return; const f = floorOf(ctx, h, i + 1), t = T[(i * 7 + 1) % 4]; m.look({ tex: t[0], col: t[1], rough: 0.92, age: 0.8 }); floor(m, ctx, f.A, f.B, h.kind === 5 ? 0.02 : 0.42, h.kind === 5 ? 3 : 4.6 + (i % 3) * 0.5, 0.075) })
  if (!fine()) return
  for (const [a, b] of WALLS) { // hollow block with plaster, coping, pillars
    const L = dist(a, b), n = Math.max(1, Math.round(L / 5)); for (let i = 0; i < n; i++) { const A = along(a, b, L * i / n), B = along(a, b, L * (i + 1) / n), g = Math.min(ground(ctx, A), ground(ctx, B)); on(m, A, B, l => { m.look({ tex: TEX.plaster_old, col: 0xb8b2a5, rough: 0.92, age: 0.9 }); slab(m, 0, l, g - 0.5, g + 1.8, -0.1, 0.1, 'ew'); m.look({ tex: TEX.concrete, col: 0xa19c90, rough: 0.9, age: 0.8 }); slab(m, 0, l, g + 1.8, g + 1.87, -0.14, 0.14, 'ew'); slab(m, 0, 0.3, g - 0.5, g + 1.95, -0.17, 0.17, '') }) }
  }
}
const R = HOUSES.map(plotOf)
function plotOf(h: typeof HOUSES[number]) { return plot(h.a, h.b, h.deep) }
/** Between Chetak's house and the low showroom north of it, and between that and TVS: closed towards the waste ground. */
export const WALLS: readonly (readonly [P, P])[] = [[along(HOUSES[6].a, HOUSES[6].b, dist(HOUSES[6].a, HOUSES[6].b) + 0.3), along(HOUSES[7].a, HOUSES[7].b, -0.3)], [along(PAK[0], PAK[3], 0, -0.4), along(PAK[0], PAK[3], 10, -0.4)]]
/** Lamps on the forecourts, and one before the tea stall. */
export const POLES: readonly P[] = [along(PAK[0], PAK[1], 11.6, 7.2), along(ICICI[0], ICICI[1], 14, 6.6), along(SHAH[0], SHAH[1], 14, 5.8), along(SHAH[0], SHAH[1], 42, 5.8), along(R[3][2], R[3][3], 6, 4.4), along(R[8][2], R[8][3], 8, 4.4), along(R[17][2], R[17][3], 9, 4.2)]
export function lamps(m: Mesher, ctx: Ctx) {
  for (const p of POLES) { const g = ground(ctx, p); m.look({ tex: TEX.concrete, col: 0x9b968c, rough: 0.9 }).box(p[0], g - 0.2, p[1], 0.4, 0.45, 0.4, 'b'); m.look({ tex: TEX.galvanised, col: 0x596064, rough: 0.5, metal: 0.5, age: 0.4 }); m.bar([p[0], g + 0.2, p[1]], [p[0], g + 4.7, p[1]], 0.055, 0.04, 6); for (const s of [-1, 1]) { m.bar([p[0], g + 4.6, p[1]], [p[0] + s * 0.75, g + 4.85, p[1]], 0.025, 0.025, 4); m.look({ col: 0xdfe3e2, rough: 0.4, glow: 1 }).box(p[0] + s * 0.9, g + 4.8, p[1], 0.5, 0.07, 0.2, ''); m.look({ tex: TEX.galvanised, col: 0x596064, rough: 0.5, metal: 0.5, age: 0.4 }) } }
}
/** Venkatesh Tea Shop (label of picture 33 on the west side, north of the bank). guess: the exact place (+-15 m) and that it is a stall under a sheet roof. */
export const STALL: readonly P[] = plot([-725.4, 1216.6], [-729.2, 1213.2], 2.4)
export function stall(m: Mesher, ctx: Ctx) {
  const g = ground(ctx, STALL[0]); on(m, STALL[0], STALL[1], L => {
    m.look({ tex: TEX.corrugated, col: 0x4f7f9c, rough: 0.6, metal: 0.2, age: 0.8 }); slab(m, 0, L, g - 0.3, g + 0.95, -0.5, 0, 'nb'); slab(m, 0, L, g - 0.3, g + 2.5, -2.4, -2.3, 'b'); slab(m, 0, 0.05, g - 0.3, g + 2.5, -2.3, 0, 'b'); slab(m, L - 0.05, L, g - 0.3, g + 2.5, -2.3, 0, 'b')
    m.look({ tex: TEX.granite_clad, col: 0x6a6d6f, rough: 0.4 }); slab(m, -0.05, L + 0.05, g + 0.95, g + 1, -0.6, 0.15, ''); m.look({ tex: TEX.corrugated, col: 0xa9b1b3, rough: 0.5, metal: 0.3, age: 0.8 }); slab(m, -0.3, L + 0.3, g + 2.5, g + 2.56, -2.6, 1.2, '')
    m.look({ tex: TEX.acp_panel, col: 0xb3271e, rough: 0.5, glow: 0.3 }); slab(m, 0, L, g + 2.56, g + 3.2, 0.95, 1.05, ''); m.look({ col: 0xfff0c8, rough: 0.5, glow: 1 }); letters(m, 'VENKATESH TEA SHOP', L / 2, g + 2.74, 1.05, 0.3, 0.03)
    // urn, stove, glasses, jars with biscuits, bench
    m.look({ tex: TEX.galvanised, col: 0xc9cdce, rough: 0.3, metal: 0.8 }); m.lathe(0.8, g + 1, -0.25, [[0.2, 0], [0.2, 0.42], [0.08, 0.55], [0, 0.56]], 9); m.lathe(1.5, g + 1, -0.25, [[0.24, 0], [0.27, 0.2]], 9); for (let i = 0; i < 7; i++) { m.look({ col: [0xd9a55a, 0xb56a34, 0xe3d2a0][i % 3], rough: 0.3 }); m.lathe(2.2 + i * 0.36, g + 1, -0.2, [[0.12, 0], [0.12, 0.26], [0.09, 0.3], [0, 0.3]], 7) }
    m.look({ tex: TEX.plywood, rough: 0.7, age: 0.7 }); slab(m, 0.5, 2.3, g + 0.42, g + 0.47, 1.7, 2, ''); for (const x of [0.6, 2.1]) slab(m, x, x + 0.08, g - 0.1, g + 0.42, 1.75, 1.95, 'b'); m.look({ tex: TEX.tarpaulin, col: 0x2f6aa5, rough: 0.6, age: 0.6 }); q(m, 0.1, L - 0.1, g + 1.9, g + 2.5, -0.02)
  })
  lump(m, STALL[3][0], g - 0.1, STALL[3][1], 0.5, 0.7 + rnd(3) * 0.1, 0.5, 40)
}
