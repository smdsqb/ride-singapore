// DivyaSree Solitaire: silver frames round a big flat blue-green glass wall, round white pipes and a pergola at the north-west corner, sign tower on the roof.
// Measured in the flyover frames kv3322917_0087, _0090, _0093, _0096 with solved cameras; rear, side and roof from the aerial view.
import type { Mesher } from '../../core/mesh'
import { letters, words, wordsWidth } from '../../build/letters'
import { block, chiller, DARK, face, full, glaze, holes, LAMP, office, on, paint, pane, plain, type P, rails, ribs, roofed, rnd, row, rows, slab, span, STEEL, TEX } from './frame'
const G = 29.9, /** floor of the lobby, a step over the drive */ FL = 31.5, TOP = 66.3, F = 3.65, ACP = paint(TEX.acp, 0xc6c9c8, { rough: 0.38, metal: 0.35, age: 0.3 }), WHITE = paint(TEX.acp, 0xf0efe9, { rough: 0.45, age: 0.15 }), RENDER = paint(TEX.plaster, 0xe9e7e0, { age: 0.35 }), BEIGE = paint(TEX.granite, 0xc9b48c, { age: 0.3 })
const blue = pane('blue', 501, 0.45, { ...office, spandrel: 0.45 }), teal = pane('blueGreen', 511, 0.5, { ...office, spandrel: 0.5 }), dark = pane('darkBlue', 523, 0.4, { ...office, spandrel: 0.35 })
const PLAN: P[] = [[0, 0], [62.3, 0], [62.4, -46], [26.5, -46], [26.4, -31.8], [0, -31.5]]
/** North-west end: six upright strips of blue glass between silver piers, four white pipes in front of it. */
export const solNorth = (m: Mesher) => row(m, () => on(m, [0, -31.5], [0, 0], L => {
  const v: [number, number][] = [[26.1, 28.1], [21.5, 23.5], [17.1, 19.2], [12.6, 14.6], [8.2, 10.25], [3.6, 5.7]], xs = v.map(q => [L - q[1], L - q[0]] as const), y0 = 34.8, y1 = 64
  holes(m, ACP, null, 0, L, G, TOP, xs, [[y0, y1]], 0.28)
  blue(m); for (const q of xs) glaze(m, q[0], q[1], y0, y1, full ? -0.28 : 0.06, 2, (y1 - y0) / F, q[0], 0)
  if (full) { DARK(m); for (const q of xs) { ribs(m, [(q[0] + q[1]) / 2], y0, y1, -0.28, 0.05, 0.05); rails(m, span(y0 + F * 0.55, y0 + F * 7.55, 7).concat(span(y0, y0 + F * 7, 7)), q[0], q[1], -0.28, 0.05, 0.05) } plain(0x7f8486, 0.6, 0.2)(m); rails(m, [64, 60.3, 56.7, 53, 49.4, 45.7, 42.1, 38.4], 0, L, 0, 0.04, 0.012) }
  for (const p of [2.3, 6.9, 24.9, 29.4]) { WHITE(m); m.bar([L - p, 52.6, 0.95], [L - p, 73.3, 0.95], 0.26, 0.26, full ? 12 : 5, full); if (full) for (const y of [65.1, 61.4, 57.4, 53.4]) block(m, L - p - 0.62, L - p + 0.62, y - 0.22, y + 0.22, full ? 0 : 0.5, 1.35, '') }
}))
/** Road front: ACP frame round 30 m of glass, then the part with six white bands and the tenants' boards on the end pier. */
export const solFront = (m: Mesher) => row(m, () => {
  const g0 = 43.9, g1 = 63.5
  ACP(m); face(m, 0, 0.8, 41.7, TOP); face(m, 0.8, 37.5, g1, TOP); face(m, 31.4, 37.5, 41.7, g1); face(m, 0.8, 31.4, 41.7, g0); face(m, 57.9, 62.3, G, TOP + 0.3); face(m, 37.5, 57.9, 65.9, TOP + 0.3)
  teal(m); glaze(m, 0.8, 31.4, g0, g1, full ? -0.4 : 0, 30, (g1 - g0) / F); teal(m); glaze(m, 37.5, 57.9, 40, 65.9, -0.12, 20, 25.9 / 3.68, 0, 0.55)
  if (full) {
    m.quad([0.8, g0, 0], [0.8, g0, -0.4], [0.8, g1, -0.4], [0.8, g1, 0]).quad([31.4, g0, -0.4], [31.4, g0, 0], [31.4, g1, 0], [31.4, g1, -0.4]).quad([0.8, g1, -0.4], [31.4, g1, -0.4], [31.4, g1, 0], [0.8, g1, 0]).quad([0.8, g0, 0], [31.4, g0, 0], [31.4, g0, -0.4], [0.8, g0, -0.4])
    plain(0x4a5356, 0.4, 0.5)(m); ribs(m, span(0.8, 31.4, 30).slice(1, -1), g0, g1, -0.4, 0.05, 0.07); rails(m, [45.75, 47.55, 49.4, 51.2, 53.05, 54.85, 56.7, 58.5, 60.35, 62.15], 0.8, 31.4, -0.4, 0.05, 0.04); ribs(m, span(51.4, 57.9, 6), 40, 65.9, -0.12, 0.05, 0.06); rails(m, span(40.8, 62.9, 6).concat(span(42.3, 64.4, 6)), 51.4, 57.9, -0.12, 0.05, 0.04)
    plain(0x85898a, 0.6, 0.2)(m); rails(m, [45.4, 49.1, 52.7, 56.4, 60, 63.5], 31.4, 37.5, 0, 0.035, 0.012); ribs(m, [34.5], 41.7, TOP, 0, 0.035, 0.012); ribs(m, span(1.8, 36, 18), g1, TOP, 0, 0.03, 0.012); ribs(m, span(1.8, 30, 16), 41.7, g0, 0, 0.03, 0.012); rails(m, [45.4, 49.1, 52.7, 56.4, 60, 63.5], 57.9, 62.3, 0, 0.035, 0.012)
  }
  WHITE(m); for (let k = 0; k < 6; k++) { block(m, 37.6, 51.4, 60.8 - 3.68 * k, 62.9 - 3.68 * k, -0.12, 0.16, 'bn'); if (full) { plain(0xb9b8b1, 0.6)(m); ribs(m, span(38.98, 50.02, 8), 60.8 - 3.68 * k, 62.9 - 3.68 * k, 0.16, 0.025, 0.008); WHITE(m) } }
  // lower storeys: ribbon of glass, then the lobby in beige stone under the canopy
  dark(m); glaze(m, 0.8, 37.5, 39.7, 41.7, full ? -0.3 : 0, 30); BEIGE(m); face(m, 0, 24, G, 39.7); face(m, 24, 31, 36.4, 39.7); face(m, 50.5, 57.9, G, 40); face(m, 31, 50.5, 36.4, 40); face(m, 31, 32.2, G, 36.4)
  pane('clear', 541, 0.95, { ...office, rooms: 3 })(m); glaze(m, 24, 31, FL, 36.4, full ? -0.5 : 0, 5, 1.6); glaze(m, 32.2, 50.5, FL, 36.4, full ? -0.5 : 0, 12, 1.6)
  if (full) { STEEL(m); ribs(m, span(24, 31, 5).concat(span(32.2, 50.5, 12)), FL, 36.4, -0.5, 0.07, 0.09); rails(m, [FL + 2.6], 24, 31, -0.5, 0.09, 0.09); rails(m, [FL + 2.6], 32.2, 50.5, -0.5, 0.09, 0.09); ribs(m, span(1.9, 36.4, 23), 39.7, 41.7, -0.3, 0.05, 0.06); BEIGE(m); for (const x of [24, 31, 50.5]) block(m, x - 0.25, x + 0.25, G, 36.6, -0.5, 0.22, 'nb'); for (let i = 0; i < 6; i++) { pane('grey', 560 + i, 0.5, office)(m); glaze(m, 3 + i * 3.4, 5.4 + i * 3.4, 33, 35, 0.02, 2) } }
})
export const solCanopy = (m: Mesher) => row(m, () => {
  const c: P[] = [[25, 0], [50, 0], [51.5, 6.2], [33, 6.8], [25.5, 5]]; ACP(m); slab(m, c, 39.1, 39.85); if (!full) return
  STEEL(m); for (const x of [28, 33.5, 39, 44.5, 49]) { m.bar([x, 43, 0.05], [x + 0.6, 39.85, 5], 0.06, 0.06, 6); m.box(x, 42.8, 0.05, 0.3, 0.5, 0.1, 'n') }
  LAMP(1)(m); for (const x of span(28, 48, 6)) for (const z of [1.8, 4.2]) block(m, x - 0.12, x + 0.12, 39.06, 39.1, z - 0.12, z + 0.12, 't')
})
/** Tenants as read from the flyover in April 2026 (Mapillary, corridor file): plain lettering, no logos. */
export const solSigns = (m: Mesher) => row(m, () => {
  const V = plain(0x3b3f97, 0.4, 0, 0.9), fit = (s: string, x0: number, x1: number, y: number, z: number, hMax: number) => { const h = Math.min(hMax, (x1 - x0) / wordsWidth(s, 1)); words(m, s, (x0 + x1) / 2, y, z, h, { w: h * 0.17, d: h > 0.8 ? 0.06 : 0, mid: true }) }
  if (full) { V(m); fit('DivyaSree', 36, 47, 72.2, 0.32, 2); fit('SOLITAIRE', 37, 46, 69.6, 0.32, 1.15); on(m, [34.7, -7.6], [34.7, 0.3], () => { V(m); fit('DivyaSree', 0.7, 7.2, 72.2, 0.02, 1.6); fit('SOLITAIRE', 1.2, 6.7, 69.8, 0.02, 0.9) }) }
  const t: [string, number, number][] = [['Cast & Crew', 0x1d2430, 0xf3f2ec], ['savills', 0xd01f2e, 0xf6e03c], ['cornerstone', 0xe8641b, 0xf3f2ec], ['HCLTech', 0x2b56c4, 0xf3f2ec], ['STPI', 0x173e7a, 0xf3f2ec]]
  t.forEach(([s, ink, bg], i) => { const y = 58.2 - i * 1.75; plain(bg, 0.5, 0, 0.75)(m); if (!full) return face(m, 58.15, 62.05, y, y + 1.45, 0.18); block(m, 58.15, 62.05, y, y + 1.45, 0.02, 0.18, 'nb'); plain(ink, 0.5, 0, 0.6)(m); fit(s, 58.45, 61.75, y + 0.42, 0.19, 0.62) })
})
/** South-east and north-east walls: seven rows, white render. */
export const solBack = (m: Mesher) => row(m, () => {
  const ys = rows(39.4, F, 7, 1.7), gl = (j: number, i: number) => pane('grey', 600 + j * 17 + i * 3, 0.45, office)
  on(m, [62.3, 0], [62.4, -46], L => { holes(m, RENDER, gl, 0, L, G, TOP, [[3, 4.2], [6.2, 7.4], [11, 17.6], [19.6, 26.2], [30.2, 31.4], [34, 35.2], [38.4, 39.6]], ys, 0.22, undefined, 1); if (full) { plain(0xcfcdc5, 0.6)(m); for (const y of ys) { block(m, 11, 17.6, y[0] - 0.12, y[0], 0, 0.14, 'n'); block(m, 19.6, 26.2, y[0] - 0.12, y[0], 0, 0.14, 'n') } } ACP(m); block(m, 0, 1.6, G, TOP, 0, 0.1, 'nb') })
  on(m, [62.4, -46], [26.5, -46], L => { const xs: [number, number][] = []; for (const x of [3, 10, 17]) xs.push([x, x + 1.9], [x + 2.4, x + 4.3]); holes(m, RENDER, gl, 0, L, G, TOP, xs, ys, 0.22, undefined, 1); pane('black', 640, 0.3, { ...office, spandrel: 0.3 })(m); m.push().move(0, 0, 1.2); glaze(m, 25.5, 34.5, 50.5, 64.5, 0, 6, 4); on(m, [25.5, -1.2], [25.5, 0], w => glaze(m, 0, w, 50.5, 64.5, 0, 1, 4)); on(m, [34.5, 0], [34.5, -1.2], w => glaze(m, 0, w, 50.5, 64.5, 0, 1, 4)); RENDER(m); m.quad([25.5, 64.5, 0], [34.5, 64.5, 0], [34.5, 64.5, -1.2], [25.5, 64.5, -1.2]).quad([25.5, 50.5, -1.2], [34.5, 50.5, -1.2], [34.5, 50.5, 0], [25.5, 50.5, 0]); m.pop() })
  RENDER(m); on(m, [26.5, -46], [26.4, -31.8], L => face(m, 0, L, G, TOP)); on(m, [26.4, -31.8], [0, -31.5], L => holes(m, RENDER, gl, 0, L, G, TOP, [[2, 3.6], [4, 5.6], [10, 11.6], [12, 13.6], [18, 19.6], [20, 21.6]], ys, 0.22, undefined, 1))
})
export const solRoof = (m: Mesher) => row(m, () => {
  const white = paint(TEX.old, 0xdedcd4, { age: 0.6 }); roofed(m, PLAN, TOP, 1.1, white, RENDER, 0.3); if (full) { plain(0xa2433a, 0.6)(m); for (const [a, b] of [[[61.6, -1], [61.7, -44.8]], [[61, -45.2], [28, -45.2]]] as const) m.bar([a[0], TOP - 0.2, a[1]], [b[0], TOP - 0.2, b[1]], 0.05, 0.05, 4) }
  // sign tower over the joint of the two fronts
  WHITE(m); block(m, 34.7, 48.2, 65.2, 76.3, -7.9, 0.3, 'b')
  // stair and lift head with a rounded side, penthouse in the east corner
  RENDER(m); block(m, 13, 25, 65.2, 71.2, -31, -20.5); m.lathe(25, 65.2, -25.7, [[4.2, 0], [4.2, 5], [0, 5]], full ? 18 : 8); if (full) { DARK(m); for (const x of [15, 18.5, 22]) block(m, x, x + 1.1, 67.2, 68.4, -20.5, -20.47, 'n') } RENDER(m); block(m, 55.6, 61.6, 65.2, 68.4, -45.2, -39.4)
  for (const z of [-41.6, -37.4]) { STEEL(m); block(m, 37.5, 52.5, 65.2, 65.7, z - 1.6, z + 1.6, 'b'); chiller(m, 38, 65.7, z, 6.8, 2.4, 2.3, full ? 6 : 1); chiller(m, 45.4, 65.7, z, 6.8, 2.4, 2.3, full ? 6 : 1) }
  plain(0x3f78b5, 0.5)(m); if (full) for (const x of [30, 32.6]) m.lathe(x, 65.2, -36, [[1.1, 0], [1.1, 1.8], [0.3, 2.2], [0, 2.2]], full ? 12 : 6)
})
/** Flat frame on posts over the north-west front corner, with level bars; behind it slanting sunlight and plant. */
export const solPergola = (m: Mesher) => row(m, () => {
  const y0 = 73.2, y1 = 74.2, beam = (x0: number, x1: number, z0: number, z1: number, a = y0, b = y1) => block(m, x0, x1, a, b, z0, z1, '')
  ACP(m); beam(-1.1, 35, -0.6, 0.5); beam(-1.1, 0, -32, -0.6); beam(-1.1, 13, -32, -30.9); beam(12, 13, -30.9, -11.6); beam(12, 35, -11.6, -10.6)
  if (full) for (const [x, z] of [[0.6, -2.7], [0.6, -10.6], [0.6, -21.2], [0.6, -30.3], [12.5, -1.2], [23.5, -1.2], [12.5, -11.1], [23.5, -11.1], [12.5, -21.2]]) block(m, x - 0.5, x + 0.5, 65.2, y0, z - 0.5, z + 0.5, 'tb')
  ACP(m); for (const x of [12.2, 23.2]) beam(x, x + 0.5, -10.6, -0.6, 73.3, 73.9); beam(0, 12, -11.4, -10.9, 73.3, 73.9); beam(0, 12, -21.4, -20.9, 73.3, 73.9)
  if (!full) { plain(0xb6b9b8, 0.5, 0.3)(m); m.quad([0, 73.6, -0.6], [34, 73.6, -0.6], [34, 73.6, -5], [0, 73.6, -5]).quad([0, 73.6, -5], [34, 73.6, -5], [34, 73.6, -0.6], [0, 73.6, -0.6]); return }
  plain(0xc2c5c4, 0.45, 0.4)(m); for (let x = 0.73; x < 34.4; x += 0.75) block(m, x, x + 0.1, 73.45, 73.75, -10.6, -0.6, 'sntb'.replace('tb', '')); for (let x = 0.73; x < 12; x += 0.75) block(m, x, x + 0.1, 73.45, 73.75, -30.9, -11.4, 'sn')
})
/**
 * CtrlS, "Pioneer Towers" on the map: dark end wall with level ribbons; the road front leans out and is a patchwork of glass strips. It stands 7 m further along the road than the mapped outline:
 * the aerial picture 08 (camera solved on 11 corners up to 700 m apart) gives 81.7 to 116 m, the height raster of 2023 the same, and the street frames fit it too. Behind the tall front block lies a lower roof.
 */
const cx0 = 82, cx1 = 117.3, cb = -51.2, /** rear of the tall block */ cm = -25.2, cg = 30.1, cf = 31.12, ct = 66.6, FOOT = 1, LEAN = 3.3 // z of the front at the ground and at the top, measured in three frames
/** Storeys of the end walls, the parapet and the sheet of the lower rear part. */
const F2 = 3.32, r0 = 65 - F2 * 9, LOW = 7, rt = r0 - 1.55 + F2 * LOW + 0.4, rl = rt - 0.9, GREYP = paint(TEX.acp, 0x565b5f, { metal: 0.25, rough: 0.5 })
const zf = (y: number) => FOOT + (LEAN - FOOT) * (y - cg) / (ct - cg)
export const ctrlFront = (m: Mesher) => row(m, () => {
  const tint: [number, number][] = [[0xb7c3cb, 0.95], [0x9fb0bb, 0.9], [0x7f9bb0, 0.9], [0x4f7ea3, 0.85], [0x2f4c63, 0.8], [0x39474f, 0.75], [0xd4dadd, 0.9]], n = full ? 27 : 9, H = (ct - 36) / n
  for (let r = 0; r < n; r++) {
    const y0 = 36 + r * H, y1 = y0 + H; let x = cx0, k = 0; while (x < cx1 - 0.1) {
      const w = full ? 3 + Math.floor(rnd(r * 7.3 + k * 3.1) * 5) * 2.2 : 12, e = cx1 - x - w < 3 ? cx1 : x + w, t = tint[Math.min(6, Math.floor(rnd(r * 13.7 + k * 5.9 + 2) * (r % 3 === 1 ? 4.5 : 7)))]
      m.glass(t[0], t[1], r % 3 === 1 ? 0.5 : 0.08, 700 + r, { ...office, spandrel: r % 3 === 1 ? 0 : 0.5 }); m.quad([x, y0, zf(y0)], [e, y0, zf(y0)], [e, y1, zf(y1)], [x, y1, zf(y1)], x / 2, r, e / 2, r + 1); x = e; k++
    }
  }
  if (full) { plain(0x6c767b, 0.45, 0.5)(m); for (let r = 0; r <= n; r++) { const y = 36 + r * H; block(m, cx0, cx1, y - 0.025, y + 0.025, zf(y) - 0.02, zf(y) + 0.035, 'nweb') } for (const x of span(cx0, cx1, 16)) m.quad([x - 0.02, 36, zf(36) + 0.03], [x + 0.02, 36, zf(36) + 0.03], [x + 0.02, ct, zf(ct) + 0.03], [x - 0.02, ct, zf(ct) + 0.03]) }
  paint(TEX.granite, 0x3a3532, { rough: 0.35, age: 0.3 })(m); m.quad([cx0, cg - 0.6, FOOT], [cx1, cg - 0.6, FOOT], [cx1, 36, zf(36)], [cx0, 36, zf(36)], 0, 0, 36, 6)
  // entrance in the stone base
  pane('grey', 731, 0.9, { ...office, rooms: 3 })(m); glaze(m, 95, 102, cf, 33.6, zf(33) + 0.06, 5); STEEL(m); block(m, 93.5, 103.5, 33.7, 34, zf(33.7), zf(33.7) + 2.6, ''); if (full) { ribs(m, span(95, 102, 5), cf, 33.6, zf(33) + 0.06, 0.07, 0.06); LAMP(0.9)(m); for (const x of [95.5, 98.5, 101.5]) block(m, x - 0.1, x + 0.1, 33.66, 33.7, zf(33.7) + 1, zf(33.7) + 1.2, 't') }
})
export const ctrlSides = (m: Mesher) => row(m, () => {
  const BLACK = pane('black', 740, 0.05, { ...office, spandrel: 0.5 }), TAUPE = paint(TEX.acp, 0x6a635b, { metal: 0.2, rough: 0.5 }), STONE = paint(TEX.granite, 0x3a3532, { rough: 0.35 })
  const side = (a: P, b: P, wedge: 0 | 1 | 2, n: number, yt: number) => on(m, a, b, L => {
    for (let r = 0; r < n; r++) { const y = r0 + r * F2 - 1.55; pane('blueGreen', 750 + r, 0.4, office)(m); glaze(m, 0, L, y, y + 1.55, 0, Math.round(L / 2.4), 1, 0, r); (r % 3 === 2 ? BLACK : r % 3 ? TAUPE : GREYP)(m); face(m, 0, L, y + 1.55, y + 2.45, 0.04); BLACK(m); glaze(m, 0, L, y + 2.45, y + F2, 0.02, 12, 1); if (full) { STEEL(m); ribs(m, span(0, L, Math.round(L / 2.4)), y, y + 1.55, 0, 0.06, 0.05) } }
    STONE(m); face(m, 0, L, cg - 0.6, r0 - 1.55); GREYP(m); face(m, 0, L, r0 - 1.55 + F2 * n, yt, 0.03); if (wedge === 2) return
    // the wedge between the plumb line and the leaning front
    GREYP(m); const s = wedge ? L : 0, d = wedge ? 1 : -1, p = [m.v(s, cg, 0, 0, 0, 1, 0, 0), m.v(s + d * (LEAN - FOOT), ct, 0, 0, 0, 1, 2, 30), m.v(s, ct, 0, 0, 0, 1, 0, 30)]; wedge ? m.tri(p[0], p[1], p[2]) : m.tri(p[0], p[2], p[1])
  })
  side([cx0, cm], [cx0, FOOT], 1, 10, ct); side([cx1, FOOT], [cx1, cm], 0, 10, ct); side([cx0, cb], [cx0, cm], 2, LOW, rt); side([cx1, cm], [cx1, cb], 2, LOW, rt)
  on(m, [cx1, cb], [cx0, cb], L => { holes(m, paint(TEX.plaster, 0xb9b8b2, { age: 0.5 }), (j, i) => pane('grey', 780 + j + i, 0.3, office), 0, L, cg - 0.6, rt, span(4, L - 4, 6).map(x => [x - 0.8, x + 0.8] as const), rows(36, F2, LOW - 1, 1.4), 0.2, (i, j) => (i * 5 + j * 3) % 4 === 0) })
  // rear of the tall block over the lower roof: dark sheet with single light strips, each storey shifted against the one below
  on(m, [cx1, cm], [cx0, cm], L => { paint(TEX.acp, 0x3c464b, { rough: 0.5, metal: 0.25, age: 0.35 })(m); face(m, 0, L, rl, ct - 0.75); if (!full) return; for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) { const x = 1.6 + i * 8.6 + (k * 3.7) % 6; if (x + 4 > L) continue; pane('grey', 790 + k * 4 + i, 0.5, office)(m); block(m, x, x + 4, rl + 1.9 + k * F2, rl + 2.5 + k * F2, 0, 0.05, 'n') } })
})
export const ctrlRoof = (m: Mesher) => row(m, () => {
  const old = paint(TEX.concrete, 0xa39f94, { age: 0.75 }), blue = paint(TEX.acp, 0x2f4f86, { rough: 0.5, age: 0.4 }), edge = paint(TEX.acp, 0x5a6164, { metal: 0.3, rough: 0.5 }), zs = -7.8, y1 = 69.8, ys = ct - 0.75, zr = -10.6, xr = cx1 - 3.1, slabY = ct - 0.2
  // brown-grey sheet along the road side that rises from the front edge in a curve; its back is a dark upright wall with posts
  const n = full ? 10 : 3, q = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [LEAN - t * (LEAN - zs), ct + (y1 - ct) * Math.sin(t * Math.PI * 0.5)] as const }), A = cx0 + 0.02, B = cx1 - 0.02
  paint(TEX.sheet, 0x8b8375, { metal: 0.3, rough: 0.55, age: 0.5 })(m); for (let i = 0; i < n; i++) { const [z0, y0] = q[i], [z1, yb] = q[i + 1]; m.quad([A, y0, z0], [B, y0, z0], [B, yb, z1], [A, yb, z1]) }
  paint(TEX.sheet, 0x5d5548, { rough: 0.6, age: 0.6 })(m); for (let i = 0; i < n; i++) { const [z0, y0] = q[i], [z1, yb] = q[i + 1]; m.quad([B, ct, z0], [B, ct, z1], [B, yb, z1], [B, y0, z0]).quad([A, ct, z1], [A, ct, z0], [A, y0, z0], [A, yb, z1]) }
  paint(TEX.sheet, 0x2c3440, { rough: 0.6, metal: 0.2, age: 0.4 })(m); m.quad([B, ys, zs], [A, ys, zs], [A, y1, zs], [B, y1, zs])
  // blue gutter walk behind it and down the far end, with pale pads along the wall
  blue(m); m.quad([A, ys, zs], [B, ys, zs], [B, ys, zr], [A, ys, zr]).quad([xr, ys, zr], [B, ys, zr], [B, ys, cm + 0.3], [xr, ys, cm + 0.3])
  // the raised slab with its kerb
  old(m); block(m, A + 0.25, xr, ys, slabY, cm + 0.3, zr, 'b'); edge(m); block(m, cx1 - 0.3, cx1, ys, ct + 0.55, cm, zs, 'b'); block(m, cx0, cx0 + 0.27, ys, ct + 0.2, cm, zs, 'b'); block(m, cx0 + 0.27, cx1 - 0.3, ys, ct + 0.35, cm, cm + 0.3, 'bew')
  if (full) {
    plain(0x4b545c, 0.6, 0.3)(m); for (const x of span(cx0 + 0.8, cx1 - 0.8, 18)) block(m, x - 0.1, x + 0.1, ys, y1 - 0.1, zs - 0.16, zs, 'bs'); paint(TEX.plaster, 0xd3d6d8, { age: 0.4 })(m); for (const x of span(cx0 + 1.6, cx1 - 1.6, 21)) block(m, x - 0.36, x + 0.36, ys, ys + 0.3, zs - 1, zs - 0.4); for (let i = 0; i < 6; i++) block(m, xr + 0.5, xr + 1.1, ys, ys + 0.3, zr - 1.6 - i * 2.2, zr - 1 - i * 2.2)
    old(m); block(m, 107, 111, slabY, slabY + 0.75, -13.4, -12); paint(TEX.sheet, 0xa9bcc4, { rough: 0.5, age: 0.4 })(m); block(m, 106.4, 109, slabY + 0.2, slabY + 1.7, -20, -18.2, ''); DARK(m); block(m, 109.7, 110.6, slabY, slabY + 1.2, -19.6, -18.7); paint(TEX.plaster, 0xbcb8ad, { age: 0.6 })(m); for (const [x, z] of [[112.4, -15], [112.9, -22.4], [105.6, -16.2], [110, -23.4]]) block(m, x - 0.35, x + 0.35, slabY, slabY + 0.5, z - 0.35, z + 0.35)
  }
  // two big pale green coolers, one fan each, with orange-brown pipes on both sides
  const c = slabY + 3.5; for (const z of [-15.8, -22.4]) {
    paint(TEX.sheet, 0x9dbdae, { rough: 0.6, age: 0.35 })(m); block(m, 98.4, 102.6, slabY + 0.35, c, z - 2.15, z + 2.15); if (full) plain(0x6f8a7d, 0.7)(m); if (full) block(m, 98.33, 102.67, slabY + 0.55, slabY + 1.25, z - 2.22, z + 2.22, 'tb'); m.lathe(100.5, c, z, [[1.75, 0], [1.6, 0.55], [1.5, 0.55], [1.5, 0.15]].slice(0, full ? 4 : 2) as [number, number][], full ? 20 : 6); DARK(m); m.lathe(100.5, c, z, [[1.5, 0.16], [0, 0.22]], full ? 12 : 6)
    if (full) { STEEL(m); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 4; m.bar([100.5 - Math.cos(t) * 1.55, c + 0.42, z - Math.sin(t) * 1.55], [100.5 + Math.cos(t) * 1.55, c + 0.42, z + Math.sin(t) * 1.55], 0.045, 0.045, 5) } m.box(100.5, c + 0.3, z, 0.5, 0.35, 0.5) }
  }
  if (full) paint(TEX.zinc, 0xb9793a, { rough: 0.6, age: 0.4 })(m); if (full) for (const [x, r] of [[103.5, 0.24], [104.2, 0.24], [97.4, 0.2], [92.2, 0.24], [91.4, 0.24]]) { m.bar([x, slabY + 0.6, -12.4], [x, slabY + 0.6, -24.4], r, r, full ? 9 : 5, true); if (full) for (const z of [-15.8, -22.4]) if (x < 105 && x > 96) m.bar([x, slabY + 0.6, z + 0.6], [x > 100 ? 102.6 : 98.4, slabY + 0.9, z + 0.6], r * 0.8, r * 0.8, 7) }
  // the Solitaire end, half hidden in the picture: pump sets between the pipes. guess: their number
  if (full) plain(0x3f7f6c, 0.5)(m); if (full) for (const z of [-14, -18, -22]) block(m, 86, 88.4, slabY, slabY + 1.3, z - 0.6, z + 0.6)
  // the lower rear roof under dark ribbed sheet, with a coping
  paint(TEX.sheet, 0x55595a, { rough: 0.65, metal: 0.2, age: 0.6 })(m); m.quad([cx0 + 0.25, rl, cm], [cx1 - 0.25, rl, cm], [cx1 - 0.25, rl, cb + 0.25], [cx0 + 0.25, rl, cb + 0.25]); edge(m)
  block(m, cx0, cx0 + 0.25, rl - 0.1, rt, cb, cm, 'bw'); block(m, cx1 - 0.25, cx1, rl - 0.1, rt, cb, cm, 'be'); block(m, cx0 + 0.25, cx1 - 0.25, rl - 0.1, rt, cb, cb + 0.25, 'bnew'); if (full) { paint(TEX.zinc, 0x9da19f, { age: 0.5 })(m); for (const z of span(cm - 2, cb + 2, 14)) block(m, cx0 + 0.6, cx1 - 0.6, rl, rl + 0.16, z - 0.09, z + 0.09, 'bew') }
})
