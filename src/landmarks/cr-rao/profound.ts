import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { fine, ground, inset, low, lump, on, type P, pane, q, slab, walls } from './frame'
/**
 * Profound IT Park, two concrete frames under construction (picture 23; street photo KartaView 10828969/151). Front frame: OSM way 356275178, 16 plates 3.9 m apart, roof at y 70.1 (counted and measured).
 * Dark glass field in the east side, its edges stepping by a pane a storey, over a band of 15 broad fins; pairs of projecting trays round the north-east corner.
 */
export const PR: readonly P[] = [[-835.6, 1322.6], [-786.2, 1217.3], [-833.7, 1205], [-862.8, 1315.5]], Y = (k: number) => 70.1 - 3.9 * (16 - k)
/** Second frame: outline v01d03e72ed without its small notch, nine plates, roof at y 47.2. */
export const QR: readonly P[] = [[-857.6, 1425], [-848.2, 1386.4], [-832.2, 1340.4], [-862.2, 1333.1], [-883, 1418.7]], YQ = (k: number) => 47.2 - 3.9 * (9 - k)
const concrete = (m: Mesher, col = 0x9a958c) => m.look({ tex: TEX.concrete, col, rough: 0.9, age: 0.65 }), glass = (m: Mesher, seed: number, lit = 0.06) => m.glass(...PANE.darkGreen, lit, seed, { spandrel: 0.12, rooms: ROOMS.empty, joints: 1 })
/** Open frame (the lowest storey stands on the ground itself, no plate cuts through the slope): floor plates with their under sides, columns behind the edge, dark core. */
function frame(m: Mesher, ctx: Ctx, r: readonly P[], y: (k: number) => number, n: number, t = 0.5) {
  const lo = low(ctx, r), hi = Math.max(...r.map(p => ground(ctx, p))), core = inset(r, fine() ? 10 : 2.2); m.look({ col: 0x3b3b39, rough: 0.95 }).wall(core, lo, y(n) - t, true)
  concrete(m, 0xaba69c); for (let k = 0; k <= n; k++) { if (y(k) < Math.max(lo + 1, hi + 0.5)) continue; m.wall(r, y(k) - t, y(k), true); if (!fine()) continue; if (k < n) m.cap(r, y(k)); concrete(m, 0x6f6b64).cap(r, y(k) - t, false); concrete(m, 0xaba69c) }
  concrete(m, 0x8d8880); if (fine()) walls(m, r, (_, L) => { const c = Math.max(2, Math.round(L / 8.3)); for (let i = 0; i < c; i++) { const x = 1.2 + (L - 2.4) * i / (c - 1); slab(m, x - 0.5, x + 0.5, lo, y(n) - t, -2.1, -1.1, 'bt') } })
}
export const front: (m: Mesher, ctx: Ctx) => void = (m, ctx) => frame(m, ctx, PR, Y, 16)
export function eastGlass(m: Mesher, ctx: Ctx) {
  on(m, PR[0], PR[1], L => {
    const x = (s: number) => L - s, lo = low(ctx, PR); glass(m, 3); for (let k = 4; k < 13; k++) pane(m, x(93 - (k - 4) * 1.25), x(16.7 + (k - 4) * 1.25), Y(k), Y(k + 1), 0.16, 1.45, Y(0), 3.9)
    pane(m, x(93.5), x(0.4), Y(0), Y(4), 0.06, 1.45, Y(0), 3.9); m.glass(...PANE.nearBlack, 0, 4, { spandrel: 0, rooms: ROOMS.dark }); q(m, x(93.5), x(0.4), Y(0) - 2.3, Y(0) - 0.45, 0.06)
    m.look({ col: 0xaeb2ae, rough: 0.6, age: 0.4 }); for (let i = 0; i < 15; i++) { const s = 89.3 - i * 4.96; if (fine()) slab(m, x(s) - 1.1, x(s) + 1.1, Y(0) + 0.6, Y(4) - 0.4, 0.06, 0.7, 'nb'); else q(m, x(s) - 1.1, x(s) + 1.1, Y(0) + 0.6, Y(4) - 0.4, 0.5) }
    m.look({ col: 0xd9dad6, rough: 0.6, age: 0.4 }); slab(m, x(93.5), x(10.6), Y(4) - 0.4, Y(4) + 0.12, 0, 0.8); slab(m, x(93.5), x(0), Y(0) - 0.45, Y(0) + 0.12, 0, 0.8)
    concrete(m); slab(m, x(99.5), x(94), lo, Y(16) - 0.5, -1, 0.7, 'nbt'); slab(m, x(17.6), x(16.4), Y(4) + 0.12, Y(16) - 0.5, -1, 0.5, 'nbt'); if (!fine()) return
    // columns of small sashes left open, white seen from afar
    m.look({ col: 0xc3cac9, rough: 0.5 }); for (let c = 0; c < 7; c++) for (let k = 4; k < 13; k++) { const s = 84 - c * 10.1; if (s < 93 - (k - 4) * 1.25 && s > 18 + (k - 4) * 1.25) q(m, x(s), x(s) + 0.24, Y(k) + 0.9, Y(k) + 2.4, 0.2) }
    // site hoarding of the storeys without glass: safety net on two bays, starter bars on the roof
    m.look({ tex: PATTERN.net, pitch: 0.05, fill: 0.4, col: 0x3f7a58, rough: 0.9 }, BUCKET.CUT); q(m, x(116), x(100), Y(1), Y(3), 0.12)
  })
}
/** North side: concrete stair wall in the west, glass in the rest, three pairs of projecting trays that turn the corner to the east side. */
export function northSide(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, PR); on(m, PR[1], PR[2], L => {
    glass(m, 6); pane(m, 0.4, 33, Y(0), Y(13), 0.1, 1.45, Y(0), 3.9); concrete(m, 0xa19d95); slab(m, 33, L, lo, Y(16) - 0.5, -0.4, 0.35, 'nbt')
    for (const k of [4, 5, 8, 9, 12, 13]) { concrete(m, 0x88857e); slab(m, -2.4, 45, Y(k) - 0.4, Y(k) + 0.95, 0.1, 2.5, '') }
  })
  on(m, PR[0], PR[1], L => { for (const k of [4, 5, 8, 9, 12, 13]) { concrete(m, 0xc9c5bc); slab(m, L - 12, L, Y(k) - 0.38, Y(k) + 0.1, 0.16, 2.4) } })
  // guess: the glass on the west side ends straight; its place comes from a street photo of 2025
  on(m, PR[2], PR[3], L => { glass(m, 7); pane(m, L * 0.3, L * 0.75, Y(5), Y(12), 0.15, 1.45, Y(0), 3.9) })
}
export function roofs(m: Mesher, ctx: Ctx) {
  m.look({ tex: TEX.plaster_stained, col: 0xcfccc4, rough: 0.9, age: 0.8 }).cap(PR, Y(16) + 0.01); m.look({ col: 0x9a5b46, rough: 0.9, age: 0.7 }).cap([[-821.5, 1293], [-803.8, 1254.3], [-845, 1246.5], [-856, 1288]], Y(16) + 0.35); if (fine()) { m.look({ col: 0x2a2927, rough: 1 }).cap([[-826, 1279], [-817, 1259], [-833, 1256], [-841, 1275]], Y(16) + 0.4); concrete(m); lump(m, -834, Y(16), 1266, 8, 3.2, 6, 15); lump(m, -806, Y(16), 1226, 5, 1.6, 4, 15) }
  if (fine()) { m.look({ tex: PATTERN.bars, pitch: 0.45, fill: 0.1, col: 0x6b4a38, rough: 0.9 }, BUCKET.CUT); walls(m, PR, (i, L) => { for (let x = 2; x < L - 8; x += 8.3) q(m, x, x + 1.4, Y(16), Y(16) + 1.3, -1.3) }) }
  // site yard towards the road: three silos of the mixing plant (place from picture 23, number from the street photo)
  if (fine()) for (const [x, z] of [[-789.4, 1184.6], [-786, 1181.8], [-782.6, 1179.1]] as const) { const g = ctx.ground.base(x, z); m.look({ col: 0xd4d3cc, rough: 0.6, age: 0.6 }).lathe(x, g, z, [[0.4, 1.4], [1.5, 3], [1.5, 10.6], [0.3, 11.4]], 10); m.look({ col: 0x7c8082, rough: 0.6, metal: 0.4 }); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.bar([x + a, g - 0.3, z + b], [x + a, g + 3.4, z + b], 0.09, 0.09, 4) }
}
export function second(m: Mesher, ctx: Ctx) {
  frame(m, ctx, QR, YQ, 9); m.look({ tex: TEX.plaster_stained, col: 0xc9c5bc, rough: 0.9, age: 0.8 }).cap(QR, YQ(9) + 0.01); concrete(m, 0xb1aca2); on(m, QR[0], QR[1], L => slab(m, 0, L - 2, YQ(9), YQ(9) + 1.5, -0.25, 0.05, '')); on(m, QR[4], QR[0], L => slab(m, 0, L, YQ(9), YQ(9) + 1.5, -0.25, 0.05, ''))
  on(m, QR[2], QR[3], L => { concrete(m, 0x8b867e); slab(m, 3, L - 3, low(ctx, QR), YQ(9) - 0.5, -0.5, -0.05, 'nbt') })
}
/** Tower crane with a luffing jib in the second frame; mast, height and slope from the picture. guess: which way it swings. */
export function crane(m: Mesher) {
  const [x, z] = [-861.8, 1373.8], y0 = YQ(9), y1 = 57, mast = (h: number) => { for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) m.bar([x + a, y0, z + b], [x + a, h, z + b], 0.11, 0.11, 4) }; m.look({ col: 0xc98a45, rough: 0.6, age: 0.6 }); mast(y1)
  for (let i = 0; i < 6; i++) { const a = y0 + i * 1.63, b = a + 1.63, s = i % 2 ? 1 : -1; m.bar([x - 0.8 * s, a, z - 0.8], [x + 0.8 * s, b, z - 0.8], 0.06, 0.06, 3); m.bar([x - 0.8 * s, a, z + 0.8], [x + 0.8 * s, b, z + 0.8], 0.06, 0.06, 3); m.bar([x - 0.8, a, z - 0.8 * s], [x - 0.8, b, z + 0.8 * s], 0.06, 0.06, 3); m.bar([x + 0.8, a, z - 0.8 * s], [x + 0.8, b, z + 0.8 * s], 0.06, 0.06, 3) }
  m.push().move(x, y1, z).turn(200); m.box(0, 0, 1.5, 2.4, 1.2, 6, ''); m.look({ col: 0x6e7376, rough: 0.8 }).box(0, -0.6, 4, 2, 2, 1.4, ''); m.look({ col: 0xc98a45, rough: 0.6, age: 0.6 }); const n = 9, J = (i: number, w: number, h: number) => [w, 0.8 + i / n * 23 + h * 0.6, -1 - i / n * 18 + h * 0.8] as const
  for (const [w, h] of [[-0.6, 0], [0.6, 0], [0, 1.2]]) m.bar(J(0, w, h), J(n, w * 0.4, h * 0.5), 0.09, 0.07, 4); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; m.bar(J(i, -0.6 * s, 0), J(i + 1, 0, 1.1), 0.05, 0.05, 3); m.bar(J(i, 0.6 * s, 0), J(i + 1, -0.6 * s, 0), 0.05, 0.05, 3) }
  m.bar([0, 1, 1], [0, 7, 0.6], 0.12, 0.08, 4); m.bar([0, 7, 0.6], J(n, 0, 0.6), 0.04, 0.04, 3); m.bar([0, 7, 0.6], [0, 1, 4], 0.04, 0.04, 3); m.bar(J(n, 0, 0), [0, 6, -19], 0.03, 0.03, 3); m.pop()
}
