// The stepped white office that Apple labels Centific, OpenStreetMap ICSA; in 2020 it carried the sign of Bayer, in April 2026 red letters "awfis". Frames kv3322917_0087, _0090, kv3095906_0024.
import type { Mesher } from '../../core/mesh'
import { words } from '../../build/letters'
import { block, condenser, DARK, face, full, glaze, holes, office, on, paint, pane, plain, type P, ribs, roofed, row, span, STEEL, TEX } from './frame'
const G = 30, CREAM = paint(TEX.plaster, 0xece4cd, { age: 0.35 }), GREY = paint(TEX.plaster, 0xe7e7e3, { age: 0.35 }), COL = paint(TEX.plaster, 0xc2c0bb, { age: 0.4 }), LIME = plain(0xa9bf23, 0.5), FRAME = plain(0xf3f0e6, 0.5)
const X0 = -71, X1 = -46.2, Z = -1, ZB = -42.2, B0 = 46.9, B1 = 52.1, T = 56.3, gl = (s: number) => pane('grey', 800 + s, 0.45, office)
const ROW = [34, 37.4, 41.1, 44.7]
/** Three narrow windows side by side with cream posts; the sill box under them stands out. */
const bay = (m: Mesher, x0: number, x1: number, y: number, seed: number, d = 0.55) => {
  CREAM(m); if (!full) { block(m, x0, x1, y - 1.95, y - 0.15, 0, d, 'nwe'); gl(seed)(m); const g = (x1 - x0) * 0.12; glaze(m, x0 + g, x1 - g, y, y + 0.95, 0.05, 5); return } block(m, x0, x1, y - 1.95, y - 0.15, 0, d, 'n'); block(m, x0 - 0.05, x1 + 0.05, y - 0.27, y - 0.15, 0, d + 0.08, 'n')
  const w = Math.min(2, (x1 - x0) * 0.36); for (const c of x1 - x0 > 3 ? [x0 + (x1 - x0) * 0.27, x0 + (x1 - x0) * 0.75] : [(x0 + x1) / 2]) { gl(seed)(m); glaze(m, c - w / 2, c + w / 2, y, y + 1.25, 0.05, 3); FRAME(m); ribs(m, span(c - w / 2, c + w / 2, 3), y, y + 1.25, 0.05, 0.13, 0.06); if (full) for (const h of [y - 0.05, y + 1.25]) block(m, c - w / 2 - 0.06, c + w / 2 + 0.06, h, h + 0.07, 0.05, 0.12, 'n') }
}
export const ceLower = (m: Mesher) => row(m, () => {
  const z = Z - 1.5
  // road front: two bays either side of the tall dark strip with its two lime columns
  on(m, [X0 + 1.4, z], [X1 - 1.4, z], L => {
    CREAM(m); face(m, 0, 6.9, G, B0); face(m, 11.4, L, G, B0); for (const y of ROW) { bay(m, 1.7, 6.6, y, Math.round(y)); bay(m, 12.2, L - 1.9, y, Math.round(y) + 5) }
    pane('black', 830, 0.35, { ...office, spandrel: 0.2 })(m); glaze(m, 6.9, 11.4, G, B0, full ? -0.7 : 0, 4, 5); if (full) { CREAM(m); m.quad([6.9, G, 0], [6.9, G, -0.7], [6.9, B0, -0.7], [6.9, B0, 0]).quad([11.4, G, -0.7], [11.4, G, 0], [11.4, B0, 0], [11.4, B0, -0.7]); DARK(m); ribs(m, span(6.9, 11.4, 4), G, B0, -0.7, 0.06, 0.06); FRAME(m); block(m, 10.3, 10.6, G, B0, -0.7, -0.1, 'nb'); pane('grey', 833, 0.8, { ...office, rooms: 3 })(m); glaze(m, 7.6, 10, G + 0.4, G + 2.9, -0.62, 2) }
    LIME(m); for (const x of [6.6, 11.7]) m.bar([x, G - 0.3, 0.55], [x, B0, 0.55], 0.3, 0.3, full ? 14 : 6)
    COL(m); face(m, L - 1.5, L, G, B0, 0.05)
  })
  // side walls with the same bays, four storeys
  for (const [a, b, s] of [[[X0 + 1.4, ZB + 1], [X0 + 1.4, z], 0], [[X1 - 1.4, z], [X1 - 1.4, ZB + 1], 40]] as [P, P, number][]) on(m, a, b, L => {
    CREAM(m); face(m, 0, L, G, B0); const far0 = s ? 4 : 2, far1 = s ? L - 2 : L - 6; const n = full ? 4 : 1, w = (far1 - far0) / n; for (let i = 0; i < n; i++) for (const y of ROW) bay(m, far0 + i * w + 0.7, far0 + (i + 1) * w - 0.7, y, s + i + Math.round(y), 0.9)
  })
  CREAM(m); on(m, [X1 - 1.4, ZB + 1], [X0 + 1.4, ZB + 1], L => holes(m, CREAM, (j, i) => gl(860 + j * 5 + i), 0, L, G, B0, span(3, L - 3, 4).map(x => [x - 0.9, x + 0.9] as const), ROW.map(y => [y, y + 1.25] as const), 0.15, undefined, 3))
  // round column at the west corner, from the ground through the roof
  COL(m); m.bar([X0 + 1.5, G - 0.3, Z - 1.6], [X0 + 1.5, T - 0.1, Z - 1.6], 1.3, 1.3, full ? 24 : 9, true)
})
/** The deep box that projects over the lower storeys, with slit windows, and the row of condensers on its ledge. */
export const ceBox = (m: Mesher) => row(m, () => {
  const ys: [number, number][] = [[48.4, 49.8]]
  const slit = (a: P, b: P, xs: [number, number][]) => on(m, a, b, L => { holes(m, GREY, (_j, i) => gl(880 + i), 0, L, B0, B1, xs, ys, 0.45, undefined, 7); if (full) { FRAME(m); for (const [x0, x1] of xs) { ribs(m, span(x0 + 1.6, x1 - 1.6, Math.max(1, Math.round((x1 - x0) / 3.2))), ys[0][0], ys[0][1], -0.42, 0.14, 0.07); ribs(m, span(x0 + 2.3, x1 - 0.9, Math.max(1, Math.round((x1 - x0) / 3.2))), ys[0][0], ys[0][1], -0.42, 0.09, 0.07) } } })
  slit([X0, Z], [X1, Z], [[3.6, 21.4]]); slit([X0, ZB], [X0, Z], [[3, 12], [15, 24], [27, 35.4]]); slit([X1, Z], [X1, ZB], [[4, 13], [16, 25], [28, 37]]); slit([X1, ZB], [X0, ZB], [[3, 11], [13.5, 21.5]])
  GREY(m); m.cap([[X0, Z], [X1, Z], [X1, ZB], [X0, ZB]], B0, false); paint(TEX.concrete, 0xb7b3a8, { age: 0.7 })(m); m.cap([[X0, Z], [X1, Z], [X1, ZB], [X0, ZB]], B1)
  // red letters on the box, seen in April 2026; where exactly they stand is a guess
  if (full) { plain(0xc4252b, 0.45, 0, 0.9)(m); words(m, 'awfis', X0 + 1.1, 50.35, Z + 0.02, 1.2, { w: 0.24, d: 0.12 }) }
  // condensers along the ledge: three at the corner, then pairs to the south-east
  for (let i = 0; i < 3; i++) condenser(m, X0 + 0.7 + i * 1.02, B1, Z - 0.5); for (let i = 0; i < (full ? 17 : 6); i++) condenser(m, X0 + 5.2 + i * (full ? 1.12 + (i % 2 ? 0 : 0.1) : 3), B1, Z - 0.5)
  // and along the back, seen in the aerial picture 08
  if (full) on(m, [X1, ZB], [X0, ZB], L => { for (let i = 0; i < 9; i++) condenser(m, 2 + i * (L - 4) / 8, B1, -0.5) })
  if (full) { STEEL(m); block(m, X0 + 0.2, X1 - 0.3, B1 - 0.02, B1 + 0.03, Z - 0.75, Z - 0.7, ''); m.bar([X0 + 4, B1 + 1.1, Z - 0.9], [X1 - 1, B1 + 1.1, Z - 0.9], 0.03, 0.03, 5) }
})
export const ceTop = (m: Mesher) => row(m, () => {
  const z = Z - 4, P2: P[] = [[X0 + 2, z], [X1 - 1.5, z], [X1 - 1.5, ZB + 2], [X0 + 2, ZB + 2]]
  CREAM(m); m.prism(P2, B1, T, false); roofed(m, P2, T, 0.9, paint(TEX.concrete, 0xb0ada3, { age: 0.8 }), CREAM)
  if (full) { CREAM(m); on(m, P2[0], P2[1], L => { block(m, 0, L, T - 0.9, T, 0, 0.22, 'n'); block(m, 0, L, T - 1.25, T - 1.1, 0, 0.12, 'n') }); on(m, P2[3], P2[0], L => { block(m, 0, L, T - 0.9, T, 0, 0.22, 'n'); for (const x of [6, 14, 22, 30]) { gl(900 + x)(m); glaze(m, x, x + 1.8, 53.4, 54.6, 0.03, 3) } CREAM(m) }); on(m, P2[1], P2[2], L => { for (const x of [6, 14, 22, 30]) { gl(910 + x)(m); glaze(m, x, x + 1.8, 53.4, 54.6, 0.03, 3) } CREAM(m); block(m, 0, L, T - 0.9, T, 0, 0.22, 'n') }) }
  // green sheet shed, stair head, racks of black steel, and the big dish on its lattice stand
  paint(TEX.plaster, 0xe6e0cf)(m); block(m, -57, -50, T - 0.9, T + 2.3, -39, -31); paint(TEX.sheet, 0x9db07a, { rough: 0.6, age: 0.5 })(m); m.quad([-57.4, T + 2.35, -30.6], [-49.6, T + 2.35, -30.6], [-49.6, T + 3.1, -39.4], [-57.4, T + 3.1, -39.4]); paint(TEX.concrete, 0xa39b8c, { age: 0.9 })(m); block(m, -66.5, -61, T - 0.9, T + 2.2, -26, -19)
  STEEL(m); const dx = -65.5, dz = -13; m.bar([dx, T - 0.9, dz], [dx, T + 3.4, dz], 0.28, 0.22, 8); if (full) for (const [x, y] of [[-1.3, -1.3], [1.3, -1.3], [0, 1.6]]) m.bar([dx + x, T - 0.9, dz + y], [dx, T + 2.8, dz], 0.05, 0.05, 5)
  m.push().move(dx, T + 4, dz).turn(-60).tilt(38); m.look({ tex: 2, pitch: 0.12, fill: 0.55, col: 0x8d918f }, 2); const s = full ? 18 : 9; m.lathe(0, 0, 0, [[0.2, 0], [1.4, 0.3], [2.3, 0.85]], s).lathe(0, -0.01, 0, [[2.3, 0.85], [1.4, 0.3], [0.2, 0]], s); if (full) { STEEL(m); for (const a of [0, 2.1, 4.2]) m.bar([Math.cos(a) * 2.2, 0.8, Math.sin(a) * 2.2], [0, 2.3, 0], 0.03, 0.03, 4); m.lathe(0, 2.1, 0, [[0, 0], [0.18, 0.05], [0.18, 0.35], [0, 0.4]], 8) } m.pop()
  if (full) { DARK(m); for (const x of [-62, -58.5, -55, -51.5]) { for (const z1 of [-8, -10.5]) { m.bar([x, T - 0.9, z1], [x, T + 0.9, z1], 0.05, 0.05, 4); m.bar([x, T + 0.9, z1], [x + 3.2, T + 0.9, z1], 0.05, 0.05, 4) } m.bar([x, T + 0.9, -8], [x, T + 0.9, -10.5], 0.05, 0.05, 4) } plain(0x2f6ea8, 0.5)(m); m.lathe(-60, T - 0.9, -34, [[1, 0], [1, 1.7], [0.3, 2.1], [0, 2.1]], 12) }
})
