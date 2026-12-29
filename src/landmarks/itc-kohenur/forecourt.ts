import { GLASS, ROOMS, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { on, type P, plaster, rnd, stone, white } from './frame'
import { serif } from './serif'
/**
 * Between the main road and the hotel: two folded white canopies over the drives, the black name slab, planters, ramp walls, cabins at the service gate, transformer yard,
 * and the plaster wall along the road down to the lake. Places solved from two aerial views (+-1.5 m) and moved where a mapped lane needed the room.
 */
export const C1: readonly [P, P] = [[282, 579.5], [297.5, 590]], C2: readonly [P, P] = [[265.5, 561], [254, 552.5]]
/** Leg of the canopy, metres from its low tip. guess for the first: solved at 18 m, but there a mapped lane runs, so it stands at 13.6 m and the roof reaches on over the lane. */
export const LEG = [13.6, 13.4] as const
/** Black slab with the name, turned to the main road. */
export const SLAB: readonly [P, P] = [[290.33, 568.14], [288.67, 566.86]]
export const PLANTERS: readonly (readonly [P, P])[] = [[[276, 564.1], [265.8, 556.8]], [[290, 573.6], [284.6, 570]], [[318.4, 593.4], [308.6, 586.6]]]
export const GARDEN: readonly P[] = [[290, 622], [296, 620.5], [303, 612.5], [311, 603], [318.8, 593.8]]
/** Wall of the plot along Inorbit Mall Road, down to the lake; road side on the right hand. */
export const LAKE: readonly P[] = [[172.7, 765.4], [190, 745], [202, 731], [215, 715.8], [227.5, 701.1], [240, 686.4], [250, 674.7], [260, 663], [266, 656], [272, 649], [279.4, 640.2]]
/** Wall towards the lane of the Spire. */
export const WEST: readonly P[] = [[238, 546.2], [216.7, 571.2], [195, 596.8], [173, 622.7], [151, 648.6]]
/** Two thick white walls that swing along the ramp from the drive to the foot of the slab: measured in the aerial view 31 (+-1.2 m), then set 1 m and 3 m further apart so that the mapped lane runs free between them. */
export const RAMPS: readonly (readonly P[])[] = [[[246.2, 609], [248.2, 605.8], [251.2, 603], [256.4, 599.9], [262, 598.4], [265.8, 597.2], [268.6, 596]], [[256.6, 608.4], [259, 607], [264.4, 605], [266.4, 604.9]]]
export const YARD: readonly P[] = [[300.8, 590.8], [311.7, 598.4], [317, 592.1], [306.1, 584.9]]
export const CABINS: readonly { x: number; z: number; turn: number; w: number; d: number }[] = [{ x: 279.8, z: 624.2, turn: -50, w: 2.9, d: 2.3 }, { x: 284.2, z: 638.9, turn: -50, w: 2.9, d: 2.3 }]
export const ISLAND: readonly P[] = [[275.4, 588.4], [281.2, 589], [286.6, 580.5], [287.6, 575.6], [284.4, 572.4], [281, 573.4], [276.4, 580]]
/** White pots with clipped balls, two at the slab and two at the drive out. */
export const POTS: readonly P[] = [[286, 565.7], [292.6, 570.7], [277.6, 565.4], [283.2, 569]]
const G = (ctx: Ctx, p: P) => ctx.ground.at(p[0], p[1], 60).y, len = (A: P, B: P) => Math.hypot(B[0] - A[0], B[1] - A[1]), LEAF = (col: number) => ({ tex: 14, tri: true, col, rough: 0.88, age: 0 })

/** [metres from the low tip, height of the ridge]: a short lip that curls down, then a long flat roof. Read against the horizon in the photo of 14 October 2018, +-0.4 m. */
type Rise = readonly (readonly [number, number])[]
const RISE: readonly [Rise, Rise] = [[[0, 31.2], [0.3, 32.7], [1.1, 33.7], [3, 34.1], [6, 34.6], [9, 35.1], [12, 35.7], [15, 36.4], [18.7, 37]], [[0, 31.2], [0.3, 32.6], [1.1, 33.5], [3, 33.9], [6, 34], [9, 34.2], [12, 34.8], [15, 35.4], [18.7, 35.8]]]
/** Folded shell: tiled white triangles with grey chevrons between them, curled down to a planted mound at its low end. */
function shell(m: Mesher, ctx: Ctx, [A, B]: readonly [P, P], leg: number, far: boolean, rise: Rise) {
  const ST = far ? rise.filter((_, i) => i % 2 === 0) : rise
  const L = len(A, B), k = L / 18.7, T = 0.34; on(m, A, B, () => { const y = (i: number) => ST[i][1], X = (i: number) => ST[i][0] * k, w = (i: number) => 1.3 + 1 * Math.min(1, i / 3), P = (i: number, e: number, d = 0): V3 => [X(i), y(i) + (e ? -0.32 : 0.22) - d, e ? e * w(i) : (i % 2 ? 0.55 : -0.55)]
    for (let i = 0; i + 1 < ST.length; i++) for (const e of [-1, 1]) { const a = P(i, 0), b = P(i + 1, 0), c = P(i + 1, e), f = P(i, e), grey = (i + (e > 0 ? 1 : 0)) % 3 === 0 && i > 1; m.look(grey ? { tex: TEX.ceramic_tile, col: 0xdfe2df, rough: 0.35, age: 0.3 } : { tex: TEX.ceramic_tile, col: 0xeeeeea, rough: 0.35, age: 0.3 }); if (e > 0) m.quad(f, c, b, a); else m.quad(a, b, c, f); if (far) continue
      const q = (v: V3): V3 => [v[0], v[1] - T, v[2]]; m.look({ col: 0xdedfda, rough: 0.55, age: 0.3 }); if (e > 0) m.quad(q(a), q(b), q(c), q(f)).quad(q(f), q(c), c, f); else m.quad(q(f), q(c), q(b), q(a)).quad(q(c), q(f), f, c) }
    const n = ST.length - 1, a = P(n, 0), g0 = G(ctx, A) + 0.9; white(m); for (const e of [-1, 1]) { const c = P(n, e), [p, q] = e > 0 ? [c, a] : [a, c]; m.quad([p[0], p[1] - T, p[2]], [q[0], q[1] - T, q[2]], q, p); const s = P(0, 0), t = P(0, e), [u, v] = e > 0 ? [s, t] : [t, s]; m.quad([u[0], g0, u[2]], [v[0], g0, v[2]], v, u) }
    let i = 0; while (ST[i + 1][0] * k < leg) i++; const t = (leg / k - ST[i][0]) / (ST[i + 1][0] - ST[i][0]), top = y(i) + (y(i + 1) - y(i)) * t - 0.45, u: P = [A[0] + (B[0] - A[0]) * leg / L, A[1] + (B[1] - A[1]) * leg / L], g = G(ctx, u) - 0.3; m.box(leg, g, 0, 0.62, top - g, 3, 'b'); m.box(3.4, g, 0, 4.2, 33.3 - g, 0.36, 'b')
    // rows of teal panes that zigzag over the long flat part (aerial views 05 and 31)
    if (!far) { m.look({ col: 0x4b7d80, rough: 0.2, age: 0.2 }); for (let q = 4.6; q < 16.4; q += 1.95) for (const e of [-1, 1]) { let j = 0; while (ST[j + 1][0] < q + 0.6) j++; const h = (x: number, z: number) => { const t = Math.min(1, Math.max(0, (x - ST[j][0]) / (ST[j + 1][0] - ST[j][0]))); return y(j) + (y(j + 1) - y(j)) * t + 0.3 - 0.54 * Math.abs(z) / 2.3 }, c = (x: number, z: number): V3 => [x * k, h(x, z), z], a = e > 0 ? 0.25 : -2, b = e > 0 ? 2 : -0.25, s = e * 0.35; m.quad(c(q - s, b), c(q + 0.85 - s, b), c(q + 0.85 + s, a), c(q + s, a)) } }
    })
  if (!far) { m.look(LEAF(0x55703a)).lathe(A[0], G(ctx, A) - 0.1, A[1], [[2, 0], [1.7, 0.4], [1, 0.65], [0.02, 0.75]], 11) }
}
export const canopies = (m: Mesher, ctx: Ctx, far = false) => { shell(m, ctx, C1, LEG[0], far, RISE[0]); shell(m, ctx, C2, LEG[1], far, RISE[1]); if (!far) { m.look({ col: 0xfff3dc, glow: 0.8 }); for (const [A, B] of [C1, C2]) for (const t of [0.35, 0.5, 0.62]) m.box(A[0] + (B[0] - A[0]) * t, 33.35 + (t - 0.35) * 4.4, A[1] + (B[1] - A[1]) * t, 0.35, 0.05, 0.35, 't') } }

export function nameSlab(m: Mesher, ctx: Ctx) {
  const [A, B] = SLAB, g = G(ctx, A); on(m, A, B, () => { const L = len(A, B); m.look({ col: 0xcfcabf, rough: 0.5, age: 0.3 }).box(L / 2, g - 0.2, -0.15, L + 0.24, 2.55, 0.26); m.look({ tex: TEX.granite_clad, col: 0x17181a, rough: 0.25, age: 0.1 }).box(L / 2, g + 0.12, -0.15, L, 2.12, 0.34, '')
    m.look({ col: 0xe9dfc4, rough: 0.4, metal: 0.3, glow: 0.55 }); words(m, 'ITC HOTELS', L / 2, g + 1.5, 0.035, 0.17, { mid: true, d: 0.02 }); serif(m, 'ITC KOHENUR', L / 2, g + 0.95, 0.03, 0.24, 0.02, L - 0.4) })
  // low hedge round the slab, white pots with clipped balls
  m.look(LEAF(0x4e6a33)); const M: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; m.push().move(M[0], 0, M[1]).turn(37.5); for (const [x, z, w, d] of [[0, -2, 6, 0.6], [0, 1.6, 6, 0.6], [-2.7, -0.2, 0.6, 3], [2.7, -0.2, 0.6, 3]]) m.box(x, g - 0.2, z, w, 0.72, d); m.pop()
}
export function pots(m: Mesher, ctx: Ctx) { for (const p of POTS) { const g = G(ctx, p); white(m); m.lathe(p[0], g - 0.03, p[1], [[0.3, 0], [0.46, 0.35], [0.52, 0.72], [0.44, 0.74], [0.42, 0.66], [0, 0.66]], 14); m.look(LEAF(0x48662f)).lathe(p[0], g + 0.6, p[1], [[0.05, 0], [0.4, 0.14], [0.55, 0.5], [0.4, 0.86], [0.02, 1]], 11) } }
/** Wall in steps on falling ground, both faces, coping and piers. Outside (the side with piers) on the right hand. */
function fence(m: Mesher, ctx: Ctx, p: readonly P[], h: number, t: number, o: { step?: number; pier?: number; cope?: number; tex?: () => void } = {}) {
  for (let i = 0; i + 1 < p.length; i++) { const A0 = p[i], B0 = p[i + 1], n = Math.max(1, Math.round(len(A0, B0) / (o.step ?? 7))); for (let k = 0; k < n; k++) { const q = (u: number): P => [A0[0] + (B0[0] - A0[0]) * u, A0[1] + (B0[1] - A0[1]) * u], A = q(k / n), B = q((k + 1) / n), g0 = Math.min(G(ctx, A), G(ctx, B)) - 0.4, y = Math.max(G(ctx, A), G(ctx, B)) + h
    on(m, A, B, () => { const L = len(A, B); (o.tex ?? (() => stone(m)))(); m.box(L / 2, g0, 0, L, y - g0, t, 'tb'); if (o.cope !== 0) { m.look({ tex: TEX.concrete, col: 0xc3bbaa, rough: 0.9, age: 0.6 }).box(L / 2, y, 0, L + 0.02, 0.12, t + 0.12, 'lr') } if (o.pier) { (o.tex ?? (() => stone(m)))(); m.box(0, g0, 0, o.pier, y + 0.16 - g0, t + 0.16) } }) } }
}
/** Plot edge: long plaster wall towards the lake road, wall to the Spire's lane, garden wall at the corner. */
export function edges(m: Mesher, ctx: Ctx, far = false) { if (far) { fence(m, ctx, LAKE.filter((_, i) => i % 3 === 0 || i === LAKE.length - 1), 2.5, 0.3, { step: 40, cope: 0 }); return } fence(m, ctx, LAKE, 2.5, 0.24, { step: 6.4, pier: 0.4 }); fence(m, ctx, WEST, 1.9, 0.24, { step: 11 }); fence(m, ctx, GARDEN, 1.5, 0.3, { step: 5, pier: 0.5 }) }
export function court(m: Mesher, ctx: Ctx) {
  // beige planters along the main road, hedge in them
  for (const [A, B] of PLANTERS) { fence(m, ctx, [A, B], 0.5, 0.9, { step: 5, cope: 0, tex: () => plaster(m) }); on(m, A, B, () => { const L = len(A, B), y = Math.min(G(ctx, A), G(ctx, B)); m.look(LEAF(0x4f6c35)).box(L / 2, y + 0.35, 0, L - 0.2, 0.85, 0.7) }) }
  // white walls of the ramp: 0.7 m thick, rounded top, dimples near the tips
  for (const r of RAMPS) for (let i = 0; i + 1 < r.length; i++) on(m, r[i], r[i + 1], () => { const L = len(r[i], r[i + 1]), g0 = Math.min(G(ctx, r[i]), G(ctx, r[i + 1])) - 0.4, a = G(ctx, r[i]) + 1.25, b = G(ctx, r[i + 1]) + 1.25; m.look({ tex: TEX.plaster_clean, col: 0xd9dad6, rough: 0.6, age: 0.35 }); const S: [number, number][] = [[0.42, -9], [0.42, -0.2], [0.24, 0], [-0.24, 0], [-0.42, -0.2], [-0.42, -9]], y = (h: number, t: number) => h < -5 ? g0 : t + h; for (let k = 0; k < 5; k++) { const [z0, h0] = S[k], [z1, h1] = S[k + 1]; m.quad([-0.1, y(h0, a), z0], [L + 0.1, y(h0, b), z0], [L + 0.1, y(h1, b), z1], [-0.1, y(h1, a), z1]) } for (const e of [0, 1]) if (i === (e ? r.length - 2 : 0)) { const x = e ? L + 0.1 : -0.1, t = e ? b : a, z = e ? 0.42 : -0.42; m.quad([x, g0, z], [x, g0, -z], [x, t - 0.05, -z], [x, t - 0.05, z]) }
    if (i > r.length - 4) { m.look({ col: 0x8f9290, rough: 0.8 }); for (let q = 0; q < 4; q++) for (const z of [0.425, -0.425]) { const x = L * (q + 0.5) / 4, h = a + (b - a) * (q + 0.5) / 4 - 0.55 - 0.3 * rnd(q + i * 3); m.quad(...(z > 0 ? [[x - 0.2, h, z], [x + 0.2, h + 0.06, z], [x + 0.14, h + 0.26, z], [x - 0.16, h + 0.2, z]] : [[x + 0.2, h + 0.06, z], [x - 0.2, h, z], [x - 0.16, h + 0.2, z], [x + 0.14, h + 0.26, z]]) as [V3, V3, V3, V3]) } } })
  // island between the drives
  const gi = Math.max(...ISLAND.map(p => G(ctx, p))); m.look({ tex: TEX.kerb_granite, col: 0xb9b4a8, rough: 0.85 }).prism(ISLAND, gi - 0.6, gi + 0.16); const c: P = [281, 580.5]; m.look({ tex: TEX.lawn, rough: 1 }).cap(ISLAND.map(p => [c[0] + (p[0] - c[0]) * 0.95, c[1] + (p[1] - c[1]) * 0.95] as P), gi + 0.2)
  // transformer yard: grey walls, louvred gate, two transformers
  fence(m, ctx, [...YARD, YARD[0]], 2.3, 0.2, { step: 20, tex: () => m.look({ tex: TEX.plaster_stained, col: 0x9b9d9b, rough: 0.92, age: 0.5 }) }); on(m, YARD[2], YARD[3], () => { const y = G(ctx, YARD[3]); m.look({ tex: TEX.shutter, col: 0x5d6b73, rough: 0.6 }).box(5.2, y - 0.1, 0.12, 3, 2.1, 0.06, 'nb') }); m.look({ col: 0x6d7a72, rough: 0.6, age: 0.4 }); for (const [x, z] of [[306.6, 591], [311, 594]]) m.push().move(x, G(ctx, [x, z]), z).turn(35).box(0, 0, 0, 2.2, 1.9, 1.5).pop()
  // service gate: white cabins and booms standing open
  for (const b of CABINS) { const g = G(ctx, [b.x, b.z]); m.push().move(b.x, g, b.z).turn(b.turn); white(m); m.box(0, -0.2, 0, b.w, 1.2, b.d, 'tb').box(0, 2.45, 0, b.w + 0.7, 0.22, b.d + 0.7, ''); for (const e of [-1, 1]) for (const f of [-1, 1]) m.box(e * (b.w / 2 - 0.08), 1, f * (b.d / 2 - 0.08), 0.18, 1.45, 0.18, 'tb'); m.glass(GLASS.grey[0], 0.35, 0.8, 95, { rooms: ROOMS.lobby, spandrel: 0.02 }).box(0, 1, 0, b.w - 0.1, 1.45, b.d - 0.1, 'tb'); m.look({ col: 0x676c6e, rough: 0.6 }).box(0.5, 0, b.d / 2, 0.85, 2.05, 0.05, 'b'); m.pop() }
}
