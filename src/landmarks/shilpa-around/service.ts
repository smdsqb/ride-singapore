import type { Mesher, V3 } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { fine, ground, on, type P, parapet, q, slab } from './frame'
import { cooler, punched, room } from './kit'
/**
 * Service block behind Cyber Towers (OpenStreetMap way 361360310) as picture 27 shows it: a pale one-storey block, along its north side piers with a big dark opening and a slot window over it in every bay; on its roof a big blue
 * shed with a flat arch, a brown and a grey-blue vault beside it, bare deck to the east. South of it a long white cabin row under a blue roof, west of it, beside the main road, a two-storey dark building under a white tent roof with five
 * peaks. Heights and the two outlines that are not in the map: camera of the Shilpakala landmark, +-4 m (shifted by 6 m so that the block falls on its mapped outline). The north wall stands 0.6 m inside the map, clear of the lane.
 */
export const BLOCK: readonly P[] = [[-296.7, -1356.2], [-322.2, -1368.2], [-323.2, -1370.4], [-332.7, -1375.2], [-338.2, -1364], [-340.6, -1365.1], [-344.9, -1356.3], [-305.8, -1337.4]]
const R = 31.3, T = 32.1, WHITE = 0xd6d5cf
export function walls(m: Mesher, ctx: Ctx) {
  for (const [i, A] of BLOCK.entries()) { const B = BLOCK[(i + 1) % BLOCK.length], g = [ground(ctx, A), ground(ctx, B)], lo = Math.min(...g) - 1.2, hi = Math.max(...g), pale = () => { m.look({ tex: 18, col: WHITE, rough: 0.88, age: 0.8 }) }
    on(m, A, B, L => { if (L < 7) { pale(); q(m, 0, L, lo, T, 0, 0, lo); return }
      const n = Math.max(1, Math.round(L / 5.8)), p = L / n, xs = Array.from({ length: n }, (_, k) => [k * p + 0.55, (k + 1) * p - 0.55] as P), open = i !== 3
      punched(m, 0, L, lo, T, xs, open ? [[Math.min(27.6, hi + 0.35), 28.5], [29.3, 30.4]] : [[29.3, 30.4]], pale, { seed: 30 + i, d: 0.35, rooms: ROOMS.dark, tint: 0x20262a, frame: 0x7e8486 })
      if (!fine()) return; m.look({ tex: 26, col: 0x8c9598, rough: 0.5, metal: 0.4, age: 0.8 }); for (const [k, [a, b]] of xs.entries()) if (open && k % 3 === 1) q(m, a, b, Math.min(27.6, hi + 0.35), 28.5, -0.3)
      m.look({ tex: 20, col: 0xa7a49b, rough: 0.9, age: 0.8 }); slab(m, 0, L, 28.72, 28.9, 0, 0.12, 'n'); slab(m, 0, L, T - 0.02, T + 0.1, -0.2, 0.08, 'b') }) }
  parapet(m, BLOCK, R, T, 0.2, 0xc4c1b8, 0x827d75)
}
/** Shed with a flat arch across x: walls from y0 to the eaves, crown `rise` higher, x0..x1 and z0..z1 in the frame of the wall. */
function vault(m: Mesher, x0: number, x1: number, z0: number, z1: number, y0: number, eave: number, rise: number, roof: number, wall: number) {
  const n = fine() ? 10 : 5, at = (i: number, e = 0): readonly [number, number] => { const t = i / n * 2 - 1; return [(x0 + x1) / 2 + t * ((x1 - x0) / 2 + e), eave + rise * (1 - t * t)] }
  m.look({ tex: 25, col: wall, rough: 0.6, metal: 0.3, age: 0.6 }); q(m, x0, x1, y0, eave, z1); m.quad([x1, y0, z0], [x0, y0, z0], [x0, eave, z0], [x1, eave, z0]).quad([x1, y0, z1], [x1, y0, z0], [x1, eave, z0], [x1, eave, z1]).quad([x0, y0, z0], [x0, y0, z1], [x0, eave, z1], [x0, eave, z0])
  for (let i = 0; i < n; i++) { const [a, ya] = at(i), [b, yb] = at(i + 1); if (yb > eave + 0.01 || ya > eave + 0.01) { m.quad([a, eave, z1], [b, eave, z1], [b, yb, z1], [a, ya, z1]); m.quad([b, eave, z0], [a, eave, z0], [a, ya, z0], [b, yb, z0]) } }
  m.look({ tex: 25, col: roof, rough: 0.5, metal: 0.35, age: 0.55 }); for (let i = 0; i < n; i++) { const [a, ya] = at(i, 0.35), [b, yb] = at(i + 1, 0.35), z = z1 + 0.35, w = z0 - 0.35; m.quad([a, ya + 0.06, z], [b, yb + 0.06, z], [b, yb + 0.06, w], [a, ya + 0.06, w], 0, 0, NaN, NaN); if (fine()) m.quad([a, ya - 0.06, z], [b, yb - 0.06, z], [b, yb + 0.06, z], [a, ya + 0.06, z]).quad([b, yb - 0.06, z], [a, ya - 0.06, z], [at(i)[0], ya, z1], [at(i + 1)[0], yb, z1]) }
}
export function sheds(m: Mesher) {
  on(m, [-296.4, -1356.7], [-332.7, -1375.2], () => { vault(m, 17.6, 29.8, -19.4, -1.9, R, 35, 1.3, 0x5f9fd0, 0x5b8fae); vault(m, 30.3, 34.7, -17.5, -0.9, R, 33.2, 1.1, 0x9a6b50, 0xc9c8c2); vault(m, 35, 40.3, -12.4, -0.3, R, 33.4, 1.7, 0x8fb0c0, 0xd2d1cb)
    if (!fine()) return; m.look({ tex: 26, col: 0x8d989c, rough: 0.5, metal: 0.4, age: 0.6 }); m.quad([17.57, R, -8], [17.57, R, -4.4], [17.57, R + 2.9, -4.4], [17.57, R + 2.9, -8]); m.look({ tex: PATTERN.slats, pitch: 0.12, fill: 0.5, col: 0x3f5f72 }, BUCKET.CUT); for (const x of [20.5, 26]) q(m, x - 0.8, x + 0.8, 33.8, 34.8, -1.86)
    for (const [i, z] of [-19, -15.5, -12].entries()) { m.push().move(4 + i * 0.4, R, z); cooler(m, 2.6, 2.1, 2.4, 1, 0xa9b0ac); m.pop() } })
  room(m, -303.5, R, -1352.5, 3.2, 2.6, 2.8, 0xcfcdc6, 27)
}
/** Cabin row: two ends, eastern side first. guess: that it stands on a masonry base, the doors on its east side. */
const C: readonly P[] = [[-329, -1321], [-323.6, -1341.6], [-328.9, -1343], [-334.3, -1322.4]]
/** Set where the camera puts it, 1.5 m further from the main road, whose mapped edge it would touch. */
export const CABINS = C, TENT: readonly P[] = [[-358.2, -1322.1], [-349.5, -1354.5], [-357.5, -1356.7], [-366.2, -1324.3]]
export function cabins(m: Mesher, ctx: Ctx) {
  const lo = Math.min(...C.map(p => ground(ctx, p))) - 1, F = 28.9, E = 31.9
  for (let i = 0; i < 4; i++) on(m, C[i], C[(i + 1) % 4], L => { m.look({ tex: 16, col: 0x8a857c, rough: 0.95, age: 0.7 }); q(m, 0, L, lo, F, 0.06, 0, lo); const long = L > 10, n = long ? 8 : 1, p = L / n, xs = Array.from({ length: n }, (_, k) => [p * (k + 0.5) - 0.45, p * (k + 0.5) + 0.45] as P)
    punched(m, 0, L, F, E, xs, [[F + 0.9, F + 2.1]], () => { m.look({ tex: 25, col: 0xdad9d2, rough: 0.6, metal: 0.2, age: 0.6 }) }, { seed: 50 + i, d: 0.08, flat: true, bars: i === 0 })
    if (long && fine()) { m.look({ col: 0x5d6a70, rough: 0.6, metal: 0.3, age: 0.6 }); for (const k of [1, 4, 6]) slab(m, p * k - 0.45, p * k + 0.45, F, F + 2.1, 0, 0.05, 'nb'); m.look({ tex: 20, col: 0x9a968d, rough: 0.9, age: 0.8 }); slab(m, 0, L, F - 0.14, F, 0.06, i === 0 ? 1.1 : 0.12, 'n'); if (i === 0) { m.look({ col: 0x6a7276, rough: 0.5, metal: 0.5 }); for (let k = 0; k <= 8; k++) slab(m, Math.min(L - 0.05, k * p), Math.min(L, k * p + 0.05), F, F + 1, 1, 1.05, 'b'); slab(m, 0, L, F + 0.95, F + 1, 0.99, 1.06, '') } } })
  on(m, C[0], C[1], L => { m.look({ tex: 25, col: 0x2f86c4, rough: 0.45, metal: 0.35, age: 0.5 }); const z = -2.75, a = -0.4, b = L + 0.4; m.quad([a, E - 0.05, 0.6], [b, E - 0.05, 0.6], [b, E + 0.85, z], [a, E + 0.85, z]).quad([b, E - 0.05, 2 * z - 0.6], [a, E - 0.05, 2 * z - 0.6], [a, E + 0.85, z], [b, E + 0.85, z]).quad([b, E - 0.14, 0.6], [a, E - 0.14, 0.6], [a, E - 0.14, 2 * z - 0.6], [b, E - 0.14, 2 * z - 0.6]); m.look({ col: 0x2a78b0, rough: 0.5 }); slab(m, a, b, E - 0.14, E - 0.03, 0.6, 0.64, 'n'); m.look({ tex: 25, col: 0xd3d2cb, rough: 0.6 }); for (const [x, e] of [[0, -1], [L, 1]] as const) { const A: V3 = [x, E, e > 0 ? 0 : 2 * z], B: V3 = [x, E, e > 0 ? 2 * z : 0], M: V3 = [x, E + 0.8, z]; m.quad(A, B, M, M) } })
}
export function tent(m: Mesher, ctx: Ctx) {
  const lo = Math.min(...TENT.map(p => ground(ctx, p))) - 1, hi = Math.max(...TENT.map(p => ground(ctx, p))), E = 35.2 /* about 8 m over the ground at its north end, picture 27 */
  for (let i = 0; i < 4; i++) on(m, TENT[i], TENT[(i + 1) % 4], L => { const n = Math.max(2, Math.round(L / 3.35)), p = L / n, xs = Array.from({ length: n }, (_, k) => [p * (k + 0.5) - 0.75, p * (k + 0.5) + 0.75] as P)
    punched(m, 0, L, lo, E, L > 10 ? xs : [xs[0]], [[hi + 0.4, hi + 1.7], [E - 2.5, E - 0.9]], () => { m.look({ tex: 18, col: L > 10 ? 0x62635f : 0x86857f, rough: 0.9, age: 0.9 }) }, { seed: 60 + i, d: 0.25, rooms: ROOMS.shop, frame: 0x2b2d2e })
    if (!fine()) return; m.look({ tex: 20, col: 0x8d8a82, rough: 0.9, age: 0.9 }); slab(m, 0, L, E - 3.1, E - 2.85, 0, 0.18, 'n'); m.look({ col: 0xc9cac6, rough: 0.6, age: 0.7 }); if (i === 0) for (const k of [1, 4, 7]) { slab(m, p * k - 0.4, p * k + 0.4, E - 3.8, E - 3.3, 0.05, 0.4, 'n') } })
  // white tent roof: five cells, each drawn up to a dark cap, a stiff white edge round them
  on(m, TENT[0], TENT[1], L => { const n = 5, z1 = 0.7, z0 = -9, w = (L + 1.4) / n; for (let i = 0; i < n; i++) { const a = -0.7 + i * w, b = a + w, cx = (a + b) / 2, cz = (z0 + z1) / 2, ring = (t: number, y: number): V3[] => [[a, z1], [b, z1], [b, z0], [a, z0]].map(([x, z]) => [cx + (x - cx) * t, y, cz + (z - cz) * t]), S = fine() ? [ring(1, E + 0.35), ring(0.5, E + 0.75), ring(0.2, E + 1.2), ring(0.05, E + 1.9)] : [ring(1, E + 0.35), ring(0.05, E + 1.7)]
      m.look({ tex: 30, col: i % 2 ? 0xe6e0d6 : 0xece7de, rough: 0.7, age: 0.6 }); for (let k = 0; k < 4; k++) for (let j = 0; j + 1 < S.length; j++) m.quad(S[j][k], S[j][(k + 1) % 4], S[j + 1][(k + 1) % 4], S[j + 1][k]); if (fine()) { m.look({ col: 0x8b8781, rough: 0.6 }); m.box(cx, E + 1.86, cz, 0.5, 0.2, 0.5) } }
    m.look({ col: 0xeeece6, rough: 0.6, age: 0.5 }); slab(m, -0.75, L + 0.75, E, E + 0.38, z1 - 0.2, z1 + 0.06, ''); slab(m, -0.75, L + 0.75, E, E + 0.38, z0 - 0.06, z0 + 0.2, ''); m.box(-0.72, E, (z0 + z1) / 2, 0.24, 0.36, z1 - z0, '').box(L + 0.72, E, (z0 + z1) / 2, 0.24, 0.36, z1 - z0, ''); m.look({ col: 0xb9b6ae, rough: 0.8 }); m.quad([-0.7, E + 0.1, z0], [L + 0.7, E + 0.1, z0], [L + 0.7, E + 0.1, z1], [-0.7, E + 0.1, z1]) })
}
