// N Heights: ochre office of seven storeys, drawn from the flyover frames of December 2020 (kv3322917_0084, _0087) and the aerial view. The outline is OSM way 68907571, which OSM calls Cyient; the board on the roof and the street view say N HEIGHTS.
import type { Mesher } from '../../core/mesh'
import { letters, words } from '../../build/letters'
import { block, chiller, condenser, cut, DARK, face, full, glaze, holes, LAMP, office, on, paint, pane, plain, type P, rails, ribs, roofed, rnd, row, slab, solar, span, STEEL, TEX } from './frame'
import { PATTERN } from '../../core/mesh'
const G = 28.7, OCHRE = paint(TEX.plaster, 0xcb9a41, { age: 0.35 }), /** the two walls away from the road are pale beige in the owner's aerial picture 08 */ BEIGE = paint(TEX.plaster, 0xd6c99c, { age: 0.35 }), CREAM = paint(TEX.plaster, 0xe6d6a4, { age: 0.25 }), GREY = paint(TEX.zinc, 0xb9b6ac, { rough: 0.5, metal: 0.4 })
const glass = (j: number, i: number) => pane('blueGreen', 40 + j * 11 + i * 5, 0.42, { ...office, spandrel: 0.02 }), black = pane('black', 77, 0.35, { ...office, spandrel: 0.12 })
/** North-west wall, from the back to the front corner; heights of its top line at the same points. */
const NW: readonly (readonly [number, number, number])[] = [[-125.2, -60.7, 56], [-121.9, -48.9, 56], [-121.3, -34.3, 56.1], [-122.4, -20.6, 56.6], [-123.8, -0.2, 53.2]]
const SE: readonly P[] = [[-91.6, -2.3], [-93.8, -25.2], [-94.1, -33.9], [-93.7, -40.6], [-91, -59.1]], NE: readonly P[] = [[-91, -59.1], [-102, -57.4], [-114, -57.8], [-125.2, -60.7]]
const PLAN: P[] = [...NW.map(p => [p[0], p[1]] as P), ...SE, [-102, -57.4], [-114, -57.8]]
/** Middles of the window rows, 3.4 m apart. */
const ROW = [52, 48.6, 45.2, 41.8, 38.4, 35]
/** Cream box frame that stands out of the wall round a small window. */
const boxed = (m: Mesher, x: number, y: number, w: number, h: number, d: number, t = 0.2) => { CREAM(m); if (!full) { block(m, x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0, d, 'nb'); return } block(m, x - w / 2, x + w / 2, y + h / 2 - t, y + h / 2, 0, d, 'n'); block(m, x - w / 2, x + w / 2, y - h / 2, y - h / 2 + t, 0, d, 'n'); for (const s of [-1, 1]) block(m, x + s * (w / 2 - t / 2) - t / 2, x + s * (w / 2 - t / 2) + t / 2, y - h / 2 + t, y + h / 2 - t, 0, d, 'ntb') }

/** The long north-west wall that everybody sees first: small square windows, some in cream boxes, and the signs near the front corner. */
export const nhNorth = (m: Mesher) => row(m, () => {
  for (let k = 0; k + 1 < NW.length; k++) {
    const a = NW[k], b = NW[k + 1], front = k === 3
    on(m, [a[0], a[1]], [b[0], b[1]], L => {
      const cap = Math.min(a[2], b[2]), xs: [number, number][] = []
      if (front) for (const v of [17.3, 15.2, 13.1, 10.9, 8.6, 6.4, 4.15, 1.9]) xs.push([L - v - 0.45, L - v + 0.45]); else if (k === 2) xs.push([L - 6.9, L - 5], [L - 4.4, L - 2.5]); else for (const x of span(2.2, L - 2.2, Math.round(L / 3.4))) xs.push([x - 0.45, x + 0.45])
      const tall = k === 2 ? 0.95 : 0.45, ys = [...ROW].reverse().map(y => [y - tall, y + tall] as const)
      holes(m, OCHRE, glass, 0, L, G, 53, xs, ys, 0.22, (i, j) => (front && (j === 5 && i > 5)) || (k === 2 && j < 2))
      OCHRE(m); if (front) { const n = full ? 8 : 4, top = (x: number) => { const t = 1 - x / L; return 53.2 + 3.4 * Math.sin(Math.min(1, t * 1.02) * Math.PI / 2) }; for (let i = 0; i < n; i++) { const x0 = L * i / n, x1 = L * (i + 1) / n; m.quad([x0, 53, 0], [x1, 53, 0], [x1, top(x1), 0], [x0, top(x0), 0], x0, 53, x1, 56) } } else m.quad([0, 53, 0], [L, 53, 0], [L, b[2], 0], [0, a[2], 0], 0, 53, L, cap)
      if (!front) return
      // the front edge leans out towards the road
      m.tri(m.v(L, G, 0, 0, 0, 1, 0, 0), m.v(L + 2.05, 53.2, 0, 0, 0, 1, 2, 24), m.v(L, 53.2, 0, 0, 0, 1, 0, 24))
      if (full) for (const [r, v] of [[0, 10.9], [1, 10.9], [1, 4.15], [2, 1.9], [3, 4.15], [4, 8.6], [5, 1.9]] as const) boxed(m, L - v, ROW[r], 1.5, 1.5, 0.32, 0.26)
      if (full) { OCHRE(m); block(m, L - 20.4, L - 20.1, G, 56.4, 0, 0.12, 'nb'); STEEL(m); for (const v of [2.4, 4.9]) m.bar([L - v, 51.8, 0.08], [L - v, 54.4, 0.08], 0.04, 0.04, 5) }
      // boards: a blue one (seen in April 2026, its text could not be read) where "Secure-24" hung in 2020, and TestingXperts below it
      plain(0x1f4f9c, 0.4, 0, 0.45)(m); block(m, L - 2.9, L + 0.7, 52.05, 53.05, 0.1, 0.2, 'n'); plain(0xdfe3e6, 0.5)(m); if (full) for (const y of [52.01, 53.04]) block(m, L - 2.95, L + 0.75, y, y + 0.05, 0.08, 0.24, 'n')
      if (!full) return; plain(0x3a3f46, 0.5, 0, 0.3)(m); words(m, 'Testing', L - 4.1, 51.0, 0.1, 0.62, { w: 0.12, d: 0.09 }); plain(0xb3262c, 0.5, 0, 0.45)(m); words(m, 'Xperts', L - 1.35, 51.0, 0.1, 0.62, { w: 0.12, d: 0.09 }); block(m, L - 4.1, L + 0.6, 50.72, 50.78, 0.1, 0.16, 'n')
    })
  }
})
/** Leaning front with cream window boxes, the dark glass bay, the curved grey eave and the blade wall at its end. */
export const nhFront = (m: Mesher) => row(m, () => on(m, [-123.8, -0.13], [-91.4, -2.2], L => {
  const lean = 5.2, H = 52 - G, ys = [35.3, 38.9, 42.5, 46.3, 50]
  m.push().move(0, G, 0).tilt(lean)
  const bay: [number, number] = [19, 27.5], y = (h: number) => h - G
  if (full) {
    OCHRE(m); face(m, 0, L, y(47.2), H); face(m, 0, bay[0], 0, y(47.2)); face(m, bay[1], L, 0, y(47.2)); black(m); glaze(m, bay[0], bay[1], y(32), y(47.2), -0.45, 8, 5); OCHRE(m)
    m.quad([bay[0], y(32), 0], [bay[0], y(32), -0.45], [bay[0], y(47.2), -0.45], [bay[0], y(47.2), 0]).quad([bay[1], y(32), -0.45], [bay[1], y(32), 0], [bay[1], y(47.2), 0], [bay[1], y(47.2), -0.45]).quad([bay[0], y(47.2), -0.45], [bay[1], y(47.2), -0.45], [bay[1], y(47.2), 0], [bay[0], y(47.2), 0])
    face(m, bay[0], bay[1], 0, y(32)); DARK(m); ribs(m, span(bay[0], bay[1], 8), y(32), y(47.2), -0.45, 0.06, 0.05); rails(m, span(y(32), y(47.2), 15), bay[0], bay[1], -0.45, 0.05, 0.05)
  } else { OCHRE(m); face(m, 0, L, 0, H); black(m); glaze(m, bay[0], bay[1], y(32), y(47.2), 0.05, 8, 5) }
  ys.forEach((h, j) => { const xs = j === 4 ? [12.2, 17.1, 21.9, 25.5, 28.2, 30.5] : [2.6, 7.4, 12.2, 29, 31]; for (const x of xs) { if (full) boxed(m, x, y(h), 1.9, 2.05, 0.75, 0.16); glass(j, Math.round(x))(m); glaze(m, x - 0.78, x + 0.78, y(h) - 0.85, y(h) + 0.85, full ? 0.03 : 0.05, 1, 1, x, j) } })
  if (full) { CREAM(m); block(m, 0, L, y(47.6), y(47.72), 0, 0.05, 'nwe') }
  m.pop()
  // attic strip with the dark slot, and the eave of grey sheet that bulges out over the front
  const z0 = (52 - G) * Math.tan(lean * Math.PI / 180), n = full ? 14 : 6, out = (x: number) => z0 + 0.5 + 1.7 * Math.sin(Math.PI * Math.min(1, x / L * 0.96 + 0.04)), edge = span(0, L - 0.6, n).map(x => [x, out(x)] as P)
  OCHRE(m); block(m, 0, L, 51.9, 52.35, z0 - 0.5, z0, 'nb'); DARK(m); face(m, 0, L, 52.35, 53.1, z0 - 0.45); if (full) { CREAM(m); for (const x of span(2, L - 2, 7)) block(m, x - 0.12, x + 0.12, 52.35, 53.1, z0 - 0.45, z0 - 0.1, 'nb') }
  GREY(m); slab(m, [...edge, [L - 0.6, z0 - 5], [0, z0 - 5]], 53.1, 53.75)
  if (full) { STEEL(m); for (const x of span(1.5, L - 2.5, 9)) block(m, x - 0.05, x + 0.05, 52.8, 53.1, z0 - 0.4, out(x) - 0.25, 'n') }
}))
export const nhBlade = (m: Mesher) => row(m, () => {
  // the blade: a wall across the end of the front that widens and leans out over the footpath side
  OCHRE(m); const x0 = -91.55, x1 = -91, q = [[-3.5, G], [-0.45, G], [2.15, 55.2], [-3.5, 55.2]] as const
  m.quad([x0, q[0][1], q[0][0]], [x0, q[1][1], q[1][0]], [x0, q[2][1], q[2][0]], [x0, q[3][1], q[3][0]], 0, 0, 5, 26).quad([x1, q[1][1], q[1][0]], [x1, q[0][1], q[0][0]], [x1, q[3][1], q[3][0]], [x1, q[2][1], q[2][0]], 0, 0, 5, 26)
  m.quad([x0, G, q[1][0]], [x1, G, q[1][0]], [x1, 55.2, q[2][0]], [x0, 55.2, q[2][0]], 0, 0, 0.55, 26); block(m, x0, x1, 55.18, 55.2, -3.5, 2.15, 'b'); m.quad([x1, G, -3.5], [x0, G, -3.5], [x0, 55.2, -3.5], [x1, 55.2, -3.5])
})
/** South-east and north-east walls, from the aerial view: rows of small squares and one tall dark recess in each. */
export const nhBack = (m: Mesher) => row(m, () => {
  const ys = [...ROW].reverse().map(y => [y - 0.45, y + 0.45] as const)
  for (let k = 0; k + 1 < SE.length; k++) on(m, SE[k], SE[k + 1], L => {
    if (k === 2) { BEIGE(m); face(m, 0, L, G, 34); face(m, 0, L, 50, 55.6); black(m); glaze(m, 0, L, 34, 50, full ? -1 : 0, 5, 4); if (full) { BEIGE(m); m.quad([0, 34, 0], [0, 34, -1], [0, 50, -1], [0, 50, 0]).quad([L, 34, -1], [L, 34, 0], [L, 50, 0], [L, 50, -1]).quad([0, 50, -1], [L, 50, -1], [L, 50, 0], [0, 50, 0]) } return }
    const n = Math.round(L / 2.6), xs = span(1.6, L - 1.6, n).map(x => [x - 0.45, x + 0.45] as const); holes(m, BEIGE, glass, 0, L, G, 55.6, xs, ys, 0.2, (i, j) => k === 0 && (j < 1 || i < 2))
  })
  for (let k = 0; k + 1 < NE.length; k++) on(m, NE[k], NE[k + 1], L => {
    const mid = k === 1, xs = span(1.8, L - 1.8, mid ? 3 : 2).map(x => [x - 0.55, x + 0.55] as const)
    holes(m, BEIGE, glass, 0, L, G, 55.2, xs, ys, 0.2, (i, j) => mid && j > 1 && j < 5)
    if (mid) { black(m); glaze(m, 1.2, L - 1.2, 40.2, 50, 0.06, 6, 3); CREAM(m); if (full) { block(m, 1, L - 1, 50, 50.25, 0, 0.35, 'n'); block(m, 1, L - 1, 39.95, 40.2, 0, 0.35, 'n'); for (const x of [1.1, L - 1.1]) block(m, x - 0.12, x + 0.12, 40.2, 50, 0, 0.35, 'ntb') } }
  })
  // crescent of pale sheet along the back edge of the roof
  plain(0xc9c7be, 0.6)(m); slab(m, [[-91, -59.4], [-125.4, -61], [-124.6, -56.5], [-114, -53.4], [-102, -53], [-91.6, -54.6]], 55.6, 56)
  // annex with a flat roof and its chillers
  const an: P[] = [[-93, -59.2], [-93.4, -68], [-124, -69.4], [-124, -60.4]]; CREAM(m); m.prism(an, G, 34.2, false); plain(0x55585a, 0.85)(m); m.cap(an, 34.2)
  if (full) { on(m, an[1], an[2], L => { for (const x of span(2.5, L - 2.5, 9)) { pane('grey', 300 + x, 0.3, office)(m); glaze(m, x - 0.6, x + 0.6, 31.6, 32.9, 0.03, 2) } }) }
  for (const z of [-64, -67]) chiller(m, -123, 34.2, z, 7.4, 2.2, 2, full ? 5 : 1)
})
export const nhRoof = (m: Mesher) => row(m, () => {
  // the roof steps down to the front, as the top line of the north-west wall does
  const flat = paint(TEX.concrete, 0xa7a49b, { age: 0.6 }); roofed(m, [...PLAN.slice(0, 4), [-123.1, -9], [-92.3, -9], ...PLAN.slice(6)], 55.6, 0.9, flat, OCHRE); flat(m); m.cap([[-123.5, -9], [-123.7, -0.4], [-91.6, -2.4], [-92.3, -9]], 52.4); OCHRE(m); face(m, -123.1, -92.3, 52.4, 55.6, -9)
  // sign on steel legs: N HEIGHTS in green and grey on white
  const s = (z: number, f: () => void) => { m.push().move(-117.6, 0, z).turn(-68); f(); m.pop() }
  s(-7.5, () => {
    STEEL(m); for (const x of [-2.6, 0, 2.6]) { m.bar([x, 52.4, -0.2], [x, 60.3, -0.2], 0.06, 0.06, 5); if (full) m.bar([x, 52.4, -2], [x, 58.6, -0.2], 0.04, 0.04, 5) }
    plain(0xf1efe6, 0.5, 0, 0.55)(m); block(m, -3.3, 3.3, 57.9, 60.2, -0.15, 0.05, ''); if (!full) return
    plain(0x3c8f3f, 0.5, 0, 0.5)(m); letters(m, 'N', -2.35, 58.55, 0.06, 1, 0.05, 0.2); plain(0x6d5a48, 0.5, 0, 0.3)(m); m.push().move(-2.35, 59.05, 0.06); const n = 18, a: number[] = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; a.push(m.v(Math.cos(t) * 0.92, Math.sin(t) * 0.92, 0, 0, 0, 1, 0, 0), m.v(Math.cos(t) * 0.8, Math.sin(t) * 0.8, 0, 0, 0, 1, 0, 0)); if (i) { const q = a.length; m.tri(a[q - 4], a[q - 2], a[q - 1]).tri(a[q - 4], a[q - 1], a[q - 3]) } } m.pop()
    words(m, 'HEIGHTS', -1.2, 58.55, 0.06, 1, { w: 0.17, d: 0.05 })
  })
  // telecom lattice in red and white, and the panel antennas on their own poles
  const mast = (x: number, z: number, y0: number, h: number, w: number) => { const seg = full ? 7 : 1; for (let i = 0; i < seg; i++) { const a = y0 + h * i / seg, b = y0 + h * (i + 1) / seg; plain(i % 2 ? 0xe4e2dc : 0xb03a30, 0.55, 0.2)(m); for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.bar([x + sx * w, a, z + sz * w], [x + sx * w, b, z + sz * w], 0.05, 0.05, 4); if (full) { m.bar([x - w, a, z - w], [x + w, b, z - w], 0.025, 0.025, 3).bar([x + w, a, z + w], [x - w, b, z + w], 0.025, 0.025, 3).bar([x - w, a, z + w], [x - w, b, z - w], 0.025, 0.025, 3).bar([x + w, a, z - w], [x + w, b, z + w], 0.025, 0.025, 3) } } }
  mast(-112, -13, 54.7, 13, 0.55); if (full) { plain(0xd9d7d0, 0.6)(m); for (const [a, y] of [[0, 64.5], [120, 64.2], [240, 64.6], [60, 61.4], [200, 61]]) { const t = a * Math.PI / 180; m.push().move(-112 + Math.cos(t) * 0.95, y, -13 + Math.sin(t) * 0.95).turn(a); m.box(0, 0, 0, 0.16, 2, 0.32, ''); m.pop() } STEEL(m); m.lathe(-111.2, 62.6, -12.3, [[0, 0], [0.4, 0.1], [0.5, 0.25]], 10) }
  STEEL(m); m.bar([-109, 54.7, -10], [-109, 72, -10], 0.12, 0.05, 4)
  for (const [x, z, k] of [[-119, -24.5, 5], [-118, -21.5, 6], [-116.6, -23.2, 4]]) { if (!full) break; plain(0xcfcdc6, 0.6)(m); m.bar([x, 54.7, z], [x, 58.6, z], 0.05, 0.05, 5); for (let i = 0; i < k; i++) { const t = i / k * 6.28 + x; m.box(x + Math.cos(t) * 0.4, 58 + rnd(i + x) * 2 - 1, z + Math.sin(t) * 0.4, 0.17, 2.1, 0.2, '') } }
  // stair and lift head, solar, tanks, split units
  paint(TEX.plaster, 0xc9c3b4)(m); block(m, -112, -106, 54.6, 57.8, -34, -29); block(m, -104, -100, 54.6, 57.2, -45, -41); plain(0x2f6ea8, 0.5)(m); if (full) for (const [x, z] of [[-117, -40], [-114.5, -40], [-99, -27]]) m.lathe(x, 54.7, z, [[1, 0], [1, 1.6], [0.35, 2], [0, 2]], full ? 12 : 6)
  solar(m, -118, -107, -52, -45, 54.7, 4); if (full) for (let i = 0; i < 9; i++) condenser(m, -101 + rnd(i) * 2, 54.7, -10 - i * 1.6)
})
/** Axis Bank ATM lodge at the front corner, with its steps; the bank is mapped here in OpenStreetMap. */
export const nhAtm = (m: Mesher, gy: number) => row(m, () => {
  const f = gy + 0.6; m.push().move(-117.2, 0, 6)
  OCHRE(m); block(m, -4.2, 4.2, gy - 0.6, f, -1.6, 2.6); CREAM(m); block(m, -4.4, 4.4, f + 3.25, f + 3.55, -1.6, 2.9, ''); OCHRE(m); block(m, -4.2, -3.9, f, f + 3.25, -1.6, 2.4); block(m, 3.9, 4.2, f, f + 3.25, -1.6, 2.4); face(m, -3.9, 3.9, f, f + 3.25, -1.5)
  plain(0x8c1d40, 0.45, 0, 0.7)(m); block(m, -4.2, 4.2, f + 2.55, f + 3.25, 2.3, 2.45, ''); plain(0xffffff, 0.5, 0, 0.9)(m); words(m, 'AXIS BANK', -3.6, f + 2.72, 2.46, 0.36, { w: 0.07, d: full ? 0.02 : 0 }); words(m, 'ATM', 2.2, f + 2.72, 2.46, 0.36, { w: 0.075, d: full ? 0.02 : 0 })
  // glass front of the lobby on the left, roller shutter on the right
  pane('clear', 9, 1, { ...office, rooms: 3 })(m); glaze(m, -3.9, 0.6, f, f + 2.55, 2.2, 3); m.look({ tex: TEX.shutter, col: 0x9a9c9b, metal: 0.5 }); face(m, 0.9, 3.9, f, f + 2.55, 2.2); OCHRE(m); block(m, 0.6, 0.9, f, f + 2.55, 2, 2.4)
  if (full) { STEEL(m); ribs(m, [-3.9, -2.4, -0.9, 0.55], f, f + 2.55, 2.2, 0.07, 0.07); LAMP(0.8)(m); block(m, -3.4, 0.2, f + 2.5, f + 2.54, -0.4, 1.6, 't'); paint(TEX.concrete, 0xa8a59c)(m); for (let i = 0; i < 4; i++) block(m, -4.2, 1.2, gy - 0.5, f - i * 0.15, 2.6 + i * 0.32, 2.92 + i * 0.32, 'nb'); plain(0x6b4630, 0.5, 0.3)(m); for (const x of [-4.1, 1.1]) { m.bar([x, f + 0.9, 2.6], [x, f + 0.45, 3.9], 0.03, 0.03, 6).bar([x, f, 2.6], [x, f + 0.9, 2.6], 0.03, 0.03, 6).bar([x, gy, 3.9], [x, f + 0.45, 3.9], 0.03, 0.03, 6) } cut(m, PATTERN.bars, 0.12, 0.2, 0x333333) }
  m.pop()
})
