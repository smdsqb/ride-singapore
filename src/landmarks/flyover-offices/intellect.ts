// Dark grey office with blue mirror glass and three leaning piers (Intellect Design Arena on the map, Amphenol on Apple's), the timber-clad block behind it, and the white shed beside Solitaire.
// 2020: piers orange, scaffolding up (kv3322917_0074, _0078). April 2026: dark grey block, brown-grey piers; that state is built.
import type { Mesher } from '../../core/mesh'
import { block, condenser, cut, DARK, face, full, glaze, holes, office, on, paint, pane, plain, type P, rails, ribs, roofed, row, slab, solar, span, STEEL, TEX } from './frame'
import { PATTERN } from '../../core/mesh'
const WALL = paint(TEX.plaster, 0x8d9296, { age: 0.45 }), DG = paint(TEX.acp, 0x4c5154, { metal: 0.25, rough: 0.5 }), PIER = paint(TEX.acp, 0x7b6e64, { metal: 0.15, rough: 0.5 }), gl = (s: number) => pane('blue', 1200 + s, 0.45, office), mir = (s: number) => pane('blue', s, 0.35, { ...office, spandrel: 0.3 })
const X0 = -312.2, X1 = -266.5, Z1 = -2.8, Z0 = -31.3, G = 31.2, /** entrance floor */ GF = 33.35, T = 53.8, F = 3.6, YS = [34.1, 37.7, 41.3, 44.9, 48.5].map(y => [y - 0.2, y + 2.1] as const)
/** Pier that leans: 2 m proud at the foot, flush at the top. */
const pier = (m: Mesher, x: number, w: number) => { PIER(m); const a = 2, b = 0.5; m.quad([x, G, a], [x + w, G, a], [x + w, T + 0.6, b], [x, T + 0.6, b], 0, 0, w, T - G).quad([x, G, -0.2], [x, G, a], [x, T + 0.6, b], [x, T + 0.6, -0.2]).quad([x + w, G, a], [x + w, G, -0.2], [x + w, T + 0.6, -0.2], [x + w, T + 0.6, b]).quad([x, T + 0.6, b], [x + w, T + 0.6, b], [x + w, T + 0.6, -0.4], [x, T + 0.6, -0.4]); if (full) { plain(0x55493f, 0.6)(m); for (let y = G + F; y < T; y += F) { const z = a + (b - a) * (y - G) / (T + 0.6 - G); block(m, x, x + w, y - 0.03, y + 0.03, z - 0.05, z + 0.012, 'nwetb') } } }
const glassy = (m: Mesher, L: number, piers: readonly number[], w: number, seed: number) => {
  DG(m); face(m, 0, L, 51, T); mir(seed)(m); glaze(m, 0, L, GF + 3.2, 51, full ? -0.3 : 0, Math.round(L / 1.5), 4); if (full) { DG(m); m.quad([0, 51, -0.3], [L, 51, -0.3], [L, 51, 0], [0, 51, 0]); plain(0x2f3a42, 0.4, 0.5)(m); ribs(m, span(0, L, Math.round(L / 1.5)), GF + 3.2, 51, -0.3, 0.05, 0.05); rails(m, span(GF + 3.2, 51 - 3.7, 3).concat(span(GF + 4.7, 51 - 2.2, 3)), 0, L, -0.3, 0.05, 0.05) }
  pane('grey', seed + 1, 0.8, { ...office, rooms: 3 })(m); glaze(m, 0, L, GF, GF + 3, full ? -0.6 : 0, Math.round(L / 2)); DG(m); block(m, 0, L, GF + 3, GF + 3.25, -0.6, 0.05, 'n'); face(m, 0, L, G - 0.6, GF, 0); for (const x of piers) pier(m, x, w)
}
export const inFront = (m: Mesher) => row(m, () => {
  on(m, [X0, Z1], [X1, Z1], L => glassy(m, L, [-0.2, 21.2, 42.7], 3.2, 1230)); on(m, [X1, Z1], [X1, Z0], L => glassy(m, L, [0.2, 13, 25.9], 2.5, 1240))
  // curved grey sheet canopy over the entrance, wide as the left bay
  const n = full ? 12 : 4, p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [-308 + t * 21, 1.2 + 4.8 * Math.sin(Math.PI * (0.18 + t * 0.82))] as P }); paint(TEX.zinc, 0x8f9496, { metal: 0.5 })(m); slab(m, [...p, [-287, -2.6], [-308, -2.6]], 37.6, 38.5)
  if (full) { STEEL(m); for (const x of [-304, -298, -292]) m.bar([x, 32.6, 4], [x, 37.6, 4], 0.14, 0.14, 8) }
})
export const inSides = (m: Mesher) => row(m, () => {
  on(m, [X0, Z0], [X0, Z1], L => {
    holes(m, WALL, (j, i) => gl(j * 9 + i), 0, L, G - 0.6, T, [29.2, 25.5, 21.9, 18.4, 14.8, 11.2, 7.6, 4].map(v => [L - v + 2.8 - 0.9, L - v + 2.8 + 0.8] as const), YS, 0.18, (i, j) => i === 5 && j !== 2, 2); DG(m); block(m, 0, L, 52, T, 0, 0.2, 'n')
    if (!full) return
    // outside escape stair of steel, and the split units on brackets
    const x0 = L - 10, z = 0.4, w = 1.1; plain(0x5a5d5e, 0.6, 0.5)(m); for (let k = 0; k < 5; k++) { const y = 34.6 + k * F, a = k % 2 ? 1 : -1, xa = x0 + (a > 0 ? 0 : 5.4), xb = x0 + (a > 0 ? 5.4 : 0); block(m, xa - 0.7, xa + 0.7, y - 0.06, y, z, z + 2 * w, ''); if (k < 4) { const s = 9; for (let i = 0; i < s; i++) { const t = (i + 0.5) / s, x = xa + (xb - xa) * t; m.box(x, y + F * t - 0.04, z + (k % 2 ? 0.5 : 1.6), 0.3, 0.04, 0.95, '') } for (const d of [0, 1]) m.bar([xa, y, z + (k % 2 ? 0 : w) + d], [xb, y + F, z + (k % 2 ? 0 : w) + d], 0.05, 0.05, 4).bar([xa, y + 0.95, z + (k % 2 ? 0 : w) + d], [xb, y + F + 0.95, z + (k % 2 ? 0 : w) + d], 0.025, 0.025, 4) } } for (const x of [x0 - 0.6, x0 + 6]) m.bar([x, G - 0.5, z + 2.1], [x, 50.4, z + 2.1], 0.09, 0.09, 6)
    for (const [x, y] of [[10.6, 40.3], [12, 40.3], [13.4, 40.3], [14.8, 40.3], [16.2, 40.3], [11, 41.1], [16, 44], [17.6, 44], [14, 36.6]]) condenser(m, x, y, 0.45, 0.95); STEEL(m); block(m, 9.8, 17, 40.22, 40.3, 0, 0.75, '')
  })
  on(m, [X1, Z0], [X0, Z0], L => holes(m, WALL, (j, i) => gl(60 + j * 9 + i), 0, L, G - 0.6, T, span(2.5, L - 2.5, 11).map(x => [x - 0.85, x + 0.85] as const), YS, 0.18, undefined, 2))
  roofed(m, [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]], T, 0.9, paint(TEX.concrete, 0xaaa79d, { age: 0.6 }), DG)
  // white sheet roof on steel posts, stair head
  const a = X0 + 5, b = X1 - 3, z0 = Z0 + 2.5, z1 = Z1 - 4, zm = (z0 + z1) / 2, S = paint(TEX.sheet, 0xe9ecec, { metal: 0.3, rough: 0.5 }); for (const s of [1, -1]) { S(m); const q = s > 0 ? [[a, 55.4, z1], [b, 55.4, z1], [b, 56.6, zm], [a, 56.6, zm]] : [[b, 55.4, z0], [a, 55.4, z0], [a, 56.6, zm], [b, 56.6, zm]]; m.quad(q[0] as any, q[1] as any, q[2] as any, q[3] as any); if (full) { plain(0x9da2a3, 0.6)(m); m.quad(q[3] as any, q[2] as any, q[1] as any, q[0] as any) } }
  if (full) { STEEL(m); for (const x of span(a + 0.3, b - 0.3, 6)) for (const z of [z0 + 0.2, zm, z1 - 0.2]) m.bar([x, 52.9, z], [x, z === zm ? 56.5 : 55.4, z], 0.08, 0.08, 5); plain(0xc8c6bf, 0.6)(m); block(m, X0 + 1, X0 + 5, 52.9, 57.4, -14, -8); cut(m, PATTERN.slats, 0.2, 0.5, 0x8b9092); face(m, a, b, 54.2, 55.4, z1) }
})
/** Office behind: white panels, terracotta boards, dark upright windows, broad copper-coloured eaves. From the aerial view only; the 2020 street frames show an older, lower house here. */
export const timber = (m: Mesher) => row(m, () => {
  const a = -314.9, b = -271, z1 = -35.6, z0 = -58.9, g = 29.9, t = 56, WHT = paint(TEX.acp, 0xe4e1d8, { age: 0.25 }), TERRA = paint(TEX.sheet, 0x8a4f35, { rough: 0.7, age: 0.3 }), dk = (s: number) => pane('black', 1300 + s, 0.45, { ...office, spandrel: 0.2 })
  for (const [p, q, s] of [[[a, z1], [b, z1], 0], [[b, z1], [b, z0], 1], [[b, z0], [a, z0], 2], [[a, z0], [a, z1], 3]] as [P, P, number][]) on(m, p, q, L => {
    const n = Math.round(L / 4.6), xs = span(2.6, L - 2.6, n).map(x => [x - 0.75, x + 0.75] as const); holes(m, WHT, null, 0, L, g - 0.6, t, xs, [[33.5, t - 2]], 0.35); xs.forEach((x, i) => { dk(s * 20 + i)(m); glaze(m, x[0], x[1], 33.5, t - 2, full ? -0.35 : 0.05, 1, 5.5) }); TERRA(m); for (const i of s === 1 ? [0, 1] : [0, n]) { const x = xs[Math.min(i, n)]; block(m, x[1] + 0.2, Math.min(L, x[1] + 3), 31, t - 2, 0, 0.18, 'nb') }
    if (s === 2 || s === 1) { dk(90 + s)(m); glaze(m, L * 0.55, L * 0.55 + 5, g, 35.5, 0.2, 4); DARK(m); if (full) for (const y of [38, 38.5, 39, 41, 41.5]) block(m, L * 0.3, L * 0.3 + 6, y, y + 0.1, 0, 0.1, 'n') }
  })
  paint(TEX.sheet, 0x9a6a45, { metal: 0.35, rough: 0.5 })(m); slab(m, [[a - 1.4, z1 + 1.4], [b + 1.4, z1 + 1.4], [b + 1.4, z0 - 1.4], [a - 1.4, z0 - 1.4]], t, t + 0.55); paint(TEX.concrete, 0xb7b4aa, { age: 0.5 })(m); m.cap([[a + 0.4, z1 - 0.4], [b - 0.4, z1 - 0.4], [b - 0.4, z0 + 0.4], [a + 0.4, z0 + 0.4]], t + 0.58)
  const n = full ? 10 : 4, zc = -47.5; for (let i = 0; i < n; i++) { const p = Math.PI * i / n, q = Math.PI * (i + 1) / n; paint(TEX.sheet, 0xa9a89f, { metal: 0.4 })(m); m.quad([a + 6, t + 0.5 + Math.sin(p) * 2.4, zc + Math.cos(p) * 3], [b - 6, t + 0.5 + Math.sin(p) * 2.4, zc + Math.cos(p) * 3], [b - 6, t + 0.5 + Math.sin(q) * 2.4, zc + Math.cos(q) * 3], [a + 6, t + 0.5 + Math.sin(q) * 2.4, zc + Math.cos(q) * 3]) }
  solar(m, a + 5, b - 5, -42.6, -37, t + 0.6, full ? 4 : 2); solar(m, a + 5, b - 5, -57.4, -52, t + 0.6, full ? 4 : 2)
})
/** White shed with a pale blue sheet roof between Solitaire and Centific; what it houses is not known. */
export const shed = (m: Mesher) => row(m, () => {
  const a = -15.8, b = -7.6, z1 = 2.6, z0 = -15.8, g = 30.2, t = 39.2; paint(TEX.sheet, 0xe2e4e0, { rough: 0.6, age: 0.4 })(m); m.prism([[a, z1], [b, z1], [b, z0], [a, z0]], g, t, false); m.quad([a, t, z1], [b, t, z1], [b, t + 0.05, z1], [a, t + 1, z1]).quad([b, t, z0], [a, t, z0], [a, t + 1, z0], [b, t + 0.05, z0]).quad([a, t, z0], [a, t, z1], [a, t + 1, z1], [a, t + 1, z0])
  paint(TEX.sheet, 0x9fc0d6, { metal: 0.3, rough: 0.5, age: 0.4 })(m); m.quad([a - 0.4, t + 1.08, z1 + 0.5], [b + 0.5, t + 0.05, z1 + 0.5], [b + 0.5, t + 0.05, z0 - 0.4], [a - 0.4, t + 1.08, z0 - 0.4]); if (!full) return
  DARK(m); m.quad([b + 0.5, t - 0.02, z1 + 0.5], [a - 0.4, t + 1, z1 + 0.5], [a - 0.4, t + 1, z0 - 0.4], [b + 0.5, t - 0.02, z0 - 0.4]); m.look({ tex: TEX.shutter, col: 0x7e8a92, metal: 0.4 }); face(m, a + 1.6, a + 6, 31.6, g + 4.6, z1 + 0.03); STEEL(m); block(m, a + 1.4, a + 6.2, g + 4.6, g + 4.85, z1, z1 + 0.9, ''); m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.55, col: 0x8f9698 }, 2); face(m, a + 1, b - 1, 36.2, 38.4, z1 + 0.06); on(m, [a, z0], [a, z1], L => { m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.55, col: 0x8f9698 }, 2); face(m, 2, L - 2, 36.2, 38.4, 0.06) })
})
