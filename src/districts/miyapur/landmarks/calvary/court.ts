// The paved forecourt between the hall and Water Works Road, and the lower buildings of the campus as simple true shapes: outlines from OpenStreetMap where
// they are mapped, otherwise from the crossing rays of the three pictures (docs/research/landmarks/calvary.json). Everything stands on the ground below it.
import type { Mesher, V3 } from '../../../../core/mesh.ts'
import { edge, ring, type Point } from '../../geometry.ts'
import { letters, textWidth } from '../../../../build/letters.ts'
import { wall, beige, black, blueRoof, bright, brown, carpet, concrete, coping, dark, lawn, orange, pale, paving, slab, terracotta, umber, white, whiteRoof, type Ground } from './site.ts'

const mean = (p: readonly Point[], g: Ground) => p.reduce((s, q) => s + g(...q), 0) / p.length
/** Walls, roof and a darker band under the roof edge, floor at the mean ground of its corners. */
export function shed(m: Mesher, g: Ground, p: Point[], h: number, o: { walls?: typeof white; roof?: typeof white; band?: typeof white; over?: number } = {}) {
  const y = mean(p, g), c: Point = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], k = o.over ?? .3
  const wide = p.map(([x, z]): Point => { const L = Math.hypot(x - c[0], z - c[1]); return [x + (x - c[0]) / L * k, z + (z - c[1]) / L * k] })
  m.look(o.walls ?? white).prism(p, y - 1.5, y + h, false)
  m.look(o.band ?? pale).prism(wide, y + h - .35, y + h, false).cap(wide, y + h - .35, false)
  m.look(o.roof ?? whiteRoof).cap(wide, y + h)
  return y
}
/** Free wall between two points that follows the ground. */
export function fence(m: Mesher, g: Ground, a: Point, b: Point, h: number, look = white, cap = coping, t = .24) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)), at = (i: number): Point => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]
  for (let i = 0; i < n; ++i) {
    const p = at(i), q = at(i + 1), y0 = g(...p), y1 = g(...q)
    edge(m, p, q, w => {
      const l = -w / 2, r = w / 2, z = t / 2, Q = (s: number, a: number, b: number, c: number, d: number, k: number) => s > 0 ? m.quad([l, a, k], [r, b, k], [r, c, k], [l, d, k]) : m.quad([r, b, -k], [l, a, -k], [l, d, -k], [r, c, -k])
      m.look(look); for (const s of [1, -1]) Q(s, y0 - .6, y1 - .6, y1 + h + .1, y0 + h + .1, z) // reaches up behind the coping: no gap from below
      m.look(cap); for (const s of [1, -1]) Q(s, y0 + h, y1 + h, y1 + h + .12, y0 + h + .12, z + .05)
      m.quad([l, y0 + h + .12, z + .05], [r, y1 + h + .12, z + .05], [r, y1 + h + .12, -z - .05], [l, y0 + h + .12, -z - .05])
    })
  }
}
/** Flat canopy on four thin posts. */
function awning(m: Mesher, g: Ground, x: number, z: number, w: number, d: number, h: number, roof = whiteRoof, turn = 0) {
  m.push().move(x, g(x, z), z).turn(turn)
  m.look(roof).quad([-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2])
  m.look(pale).box(0, h - .3, 0, w, .3, d, 't')
  m.look(coping); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * (w / 2 - .2), -.4, b * (d / 2 - .2), .14, h + .15, .14, 'bt')
  m.pop()
}

/** Compound wall: along the north lane and the west side as mapped, grey and stained; the east side is the lawn wall below. */
export const outer: [Point, Point, number][] = [[wall[0], wall[1], 2.3], [wall[1], wall[2], 2.3]]
/** Low walls to the road with the two covered ways in between them. */
export const FRONT: [Point, Point, number][] = [[[75.2, 1.8], [76.2, -18.6], 1.5], [[77.6, -45.8], [77.4, -62], 1.6], [[71.6, 17.8], [73.2, 8.8], 2.1], [[77.4, -62], [75.8, -79.1], 2.1]]
export const kiosks: Point[] = [[9.4, 97.1], [-5, 100], [-19.8, 101.3], [-24, 62.2], [5, 58], [-10.3, 59.1]]
const OCT: Point = [49.8, 31.4]

export function forecourt(m: Mesher, g: Ground, far: boolean) {
  for (const [a, b, h] of outer) fence(m, g, a, b, h, concrete)
  FRONT.forEach(([a, b, h], i) => fence(m, g, a, b, h, i < 2 ? concrete : white))
  // Two covered ways in from the road: flat white roofs on grey side walls.
  for (const [x, z, w, d] of [[75.2, -22.6, 4.8, 6.2], [76.6, -41, 4.9, 6.4]] as const) {
    awning(m, g, x, z, w, d, 2.95)
    m.look(coping); for (const s of [-1, 1]) m.box(x, g(x, z) - .4, z + s * (d / 2 - .1), w, 3.1, .16, 'bt')
  }
  awning(m, g, 75.5, -36, 3.4, 2.1, 2.6)
  awning(m, g, 74.2, 6.2, 4.6, 4.6, 2.9)
  // Long shelter on the strip between the carriageways, a blue and white one by the north lawn.
  awning(m, g, 89.4, -16, 2.6, 20, 2.8, { ...whiteRoof, col: 0xc6c4bf })
  awning(m, g, 83.9, -50, 3.2, 9.6, 2.8, blueRoof)
  if (far) return
  // "GOD'S OWN TEMPLE" on the road side of the lawn wall, white letters.
  m.push().move(75.75 + .2, g(75.7, -8) + .35, -8.2).turn(-87.2)
  const sign = 'GODS OWN TEMPLE', h = .95
  m.look(bright); letters(m, sign, 0, 0, 0, h, .12)
  // The lettering has no apostrophe: a short stroke between D and S.
  m.box(-textWidth(sign, h) / 2 + textWidth('GOD', h) + .12 * h, h * .74, .06, .12, .26, .12, '')
  m.pop()
  // Lawn strips between those walls and the road.
  for (const [a, b, c, d] of [[76.1, 78.6, 1.6, -18.4], [77.9, 80.6, -46, -58.8]]) { m.look(lawn).quad([a, g(a, c) + .14, c], [b, g(b, c) + .14, c], [b, g(b, d) + .14, d], [a, g(a, d) + .14, d]); m.look(coping); fence(m, g, [b, c], [b, d], .16, coping, coping, .2) }
  // Low blue wall and hedge along the pavement in front of the long building.
  fence(m, g, [75.8, 21.5], [74.6, 49], .8, { ...blueRoof, col: 0x4c8dbd }, bright, .2)
  // Umbrellas where they stand in the pictures, and a blue-roofed counter by the north planter.
  const R = 0x9c3532, B = 0x2b527f, M = 0xb8a13c
  for (const [x, z, col] of [[59.8, -1.6, R], [59.2, -11, R], [65.6, -23.3, R], [65.5, -40.2, R], [74, -59.9, R], [62.2, -55.7, B], [61.2, -62.6, B], [67.4, -53.6, B], [74.6, -49.5, M], [74.6, -55.1, M], [9.5, 13.6, R], [3, 13.1, R]] as const) umbrella(m, g, x, z, col)
  awning(m, g, 61.6, -67.2, 3.4, 4.2, 2.8, blueRoof, 2)
  m.look(pale).box(61.6, g(61.6, -67.2) - .2, -67.2, 2.6, 1.2, 3.2)
}
/** Paved ground: the forecourt, and the court south of the hall. Pale, with dark tiles 0.6 m apart in rows of about 1 m, each row half a step on (read off the
 * picture from the north-east). Lawns, garden and planters are left out. */
const PAVED: [number, number, number, number][] = [[57.6, -72, 75, -46], [66.5, -46, 75, -20], [57.6, -20, 74.8, 3.4], [-54, 10.6, 41, 44], [41, 3.4, 72, 23], [57.5, 23, 70, 44], [-54, 3.4, 15, 8.2], [28, 3.4, 41, 10.6]]
const INNER: [number, number, number, number][] = [[57.6, -46, 66.5, -20]]
/** Two hedges and a strip of red tiles beside the south wall. */
const HEDGES: [number, number, number, number][] = [[-6, 9.9, 19.4, 11.3], [-43.4, 9.4, -24.7, 10.8]]
export function pavement(m: Mesher, g: Ground) {
  m.look(paving)
  for (const [x0, z0, x1, z1] of [...PAVED, ...INNER]) {
    const a = Math.ceil((x1 - x0) / 9), b = Math.ceil((z1 - z0) / 9), P = (i: number, j: number): V3 => { const x = x0 + (x1 - x0) * i / a, z = z0 + (z1 - z0) * j / b; return [x, g(x, z) + .03, z] }
    for (let i = 0; i < a; ++i) for (let j = 0; j < b; ++j) m.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j))
  }
  for (const [x0, z0, x1, z1] of HEDGES) m.look({ ...lawn, col: 0x4c6a30 }).box((x0 + x1) / 2, g(x0, z0) - .1, (z0 + z1) / 2, x1 - x0, .55, z1 - z0)
  m.look(orange).box(-33.9, g(-34, 13.6) - .1, 13.6, 16.8, .16, 1.1)
}
export function dots(m: Mesher, g: Ground, areas = [...PAVED.slice(0, 3), ...INNER]) {
  m.look({ ...coping, col: 0x47443f, age: .1 })
  for (const [x0, z0, x1, z1] of areas) for (let r = Math.ceil(z0 / 1.02); r * 1.02 < z1 - .1; ++r) for (let k = Math.ceil(x0 / .6); k * .6 < x1 - .35; ++k) {
    const x = k * .6 + (r & 1) * .3, z = r * 1.02, y = g(x, z) + .036, d = .11
    m.quad([x - d, y, z + d], [x + d, y, z + d], [x + d, y, z - d], [x - d, y, z - d])
  }
}
export const COURT: [number, number, number, number][] = PAVED.slice(4, 6)
function umbrella(m: Mesher, g: Ground, x: number, z: number, col: number) {
  const y = g(x, z), n = 8, C = (i: number, r: number, h: number): V3 => [x + Math.cos(i * Math.PI * 2 / n) * r, y + h, z + Math.sin(i * Math.PI * 2 / n) * r]
  m.look({ col: 0xb8babc, rough: .4, metal: .5 }).bar([x, y - .1, z], [x, y + 2.5, z], .03, .03, 6)
  m.look(coping).lathe(x, y - .02, z, [[.32, 0], [.32, .1], [.06, .14]], 10)
  const mixed = col === 0xb8a13c, S = [0xb8a13c, 0x2f6444, 0xc9c7c1, 0x2d4569, 0x9c3532, 0xc9c7c1, 0x5f6e76, 0xb87f2c]
  for (let i = 0; i < n; ++i) { m.look({ ...carpet, col: mixed ? S[i] : col }); const a = C(i, 1.25, 2.05), b = C(i + 1, 1.25, 2.05), t: V3 = [x, y + 2.5, z]; m.quad(b, a, t, t).quad(a, b, t, t) }
}

/** The two gates over the road's ends: a stepped brown tower and a beam with an orange top across the road in the north, a lower one in the south. */
export const TOWERS: [number, number, number][] = [[84.2, -59.3, 4.6], [101, -57.8, 2.8]]
export function gates(m: Mesher, g: Ground, far: boolean) {
  const tower = (x: number, z: number, w: number, h: number) => {
    const y = g(x, z), n = 6
    for (let i = 0; i < n; ++i) { const a = w / 2 * (1 - i * .075), b = a - .1, y0 = y + h * i / n, y1 = y + h * (i + 1) / n - .1; m.look(umber); for (let k = 0; k < 4; ++k) { m.push().move(x, 0, z).turn(k * 90); m.quad([-a, i ? y0 : y0 - 1, a], [a, i ? y0 : y0 - 1, a], [b, y1, b], [-b, y1, b]); m.look(pale).quad([-b, y1, b], [b, y1, b], [b, y1 + .1, b], [-b, y1 + .1, b]); m.look(umber); m.pop() } }
    const a = w / 2 * .54; m.look(orange).cap([[x - a, z - a], [x + a, z - a], [x + a, z + a], [x - a, z + a]], y + h - .02)
  }
  tower(TOWERS[0][0], TOWERS[0][1], TOWERS[0][2], 8.3)
  // The eastern tower is slimmer and ends in a tall slab with a rounded panel.
  const [tx, tz, tw] = TOWERS[1], ty = g(tx, tz); tower(tx, tz, tw, 7.2)
  m.look(terracotta).box(tx, ty + 6.4, tz, 2.1, 3.4, 1.7)
  if (!far) m.look({ ...terracotta, col: 0xc79c86 }).box(tx, ty + 6.7, tz - .88, 1.4, 2.2, .06, 's').bar([tx, ty + 8.9, tz - .91], [tx, ty + 8.9, tz - .85], .7, .7, 18, true)
  // Beam: names stand on it, but none can be read in the pictures, so it stays plain.
  const z = -58.9, top = Math.max(g(93.9, z), 0)
  for (const [a, b] of [[85, 92.9], [94.9, 100.6]]) { m.look(pale).box((a + b) / 2, top + 6.5, z, b - a, 1.8, .8, ''); m.look(terracotta).box((a + b) / 2, top + 8.3, z, b - a, .18, 1.3, '') }
  m.look(coping).box(93.9, g(93.9, z) - .5, z, 1.9, 9, 1.3); m.look(terracotta).box(93.9, g(93.9, z) + 8.5, z, 2.3, .18, 1.9, '')
  // South gate, seen from above and behind: a terracotta pillar at its north end, a white beam, a dark pillar with a white cross.
  const s0 = g(75, 53)
  m.look(terracotta).box(75.2, s0 - .6, 52.6, 1.5, 7.4, 1.5)
}

/** Buildings south of the forecourt. */
export const LONG: Point[] = [[57.7, 20.3], [71, 21.3], [69.6, 61.3], [55.4, 61.9]]
export const TENT: Point[] = [[24.8, 24.5], [43, 24.5], [43, 35.7], [24.8, 35.7]]
export const BOOKS: Point[] = [[-56.3, 36.9], [-33.9, 37.2], [-34, 43.2], [-56.3, 42.8]], BOOKS2: Point[] = [[52.5, 85.6], [67.4, 85.9], [66.9, 108.7], [51.9, 108.4]]
export const ROWS: Point[][] = [[[-55.4, 30.3], [-16.6, 30.6], [-16.7, 36.4], [-55.4, 36.4]], [[-10.8, 30.7], [19, 31.6], [18.4, 35.7], [-11.2, 35.4]], [[-23.1, 36.8], [-15, 36.8], [-14.8, 42], [-23.1, 41.9]], [[-8.6, 35.8], [-2.6, 35.8], [-2, 41.7], [-8.6, 41.5]], [[1.6, 36], [11.4, 36], [11.5, 42], [1.7, 41.7]], [[12.2, 36.2], [18.3, 36.1], [18.3, 41.9], [11.9, 41.6]]]

export function lodges(m: Mesher, g: Ground, far: boolean) {
  // Long low building beside the road (toilets on OpenStreetMap): white roof, brown band, dark walls, two rows of five skylights.
  const y = shed(m, g, LONG, 4.6, { walls: umber, band: umber })
  if (!far) { m.look(dark); for (let i = 0; i < 5; ++i) for (const u of [-3.6, 3.6]) m.box(63.6 - i * .5 + u, y + 4.6, 26 + i * 7.6, .9, .12, .7) }
  // Open pavilion with a white roof in four slopes.
  const c: V3 = [33.9, 4.9, 30.1], t = g(34, 30), e = 3.4
  ring(TENT, (p, q) => { m.look(whiteRoof).quad([q[0], t + e, q[1]], [p[0], t + e, p[1]], [c[0], t + c[1], c[2]], [c[0], t + c[1], c[2]]).quad([p[0], t + e, p[1]], [q[0], t + e, q[1]], [c[0], t + c[1], c[2]], [c[0], t + c[1], c[2]]) })
  for (const [x, z] of TENT) m.look(coping).box(x + (x < 34 ? .3 : -.3), t - .4, z + (z < 30 ? .3 : -.3), .3, e + .35, .3, 'bt')
  // Round book centre with an eight-sided orange-red roof and a small lantern.
  const o = g(...OCT)
  m.look(beige).lathe(OCT[0], o - 1, OCT[1], [[7.1, 0], [7.1, 3.9]], far ? 8 : 24)
  m.look({ ...orange, col: 0xa85a48 }).lathe(OCT[0], o, OCT[1], [[8.1, 2.7], [8.1, 2.95], [4.4, 4.4], [4.4, 5.1], [2.6, 5.7], [2.6, 5.9], [0, 6.3]], far ? 8 : 24)
  if (!far) { m.look(black); for (let i = 0; i < 16; ++i) { const a = i * Math.PI / 8; m.push().move(OCT[0], o, OCT[1]).turn(a * 180 / Math.PI).quad([-.8, .1, 7.12], [.8, .1, 7.12], [.8, 2.3, 7.12], [-.8, 2.3, 7.12]).pop() } }
  // White and blue sheds along the campus lane, the book centre among them.
  ROWS.forEach((p, i) => shed(m, g, p, i < 2 ? 3.5 : 3.2, { roof: i === 3 ? blueRoof : whiteRoof, walls: i < 2 ? pale : umber }))
  shed(m, g, BOOKS, 3.6, { walls: umber })
  shed(m, g, BOOKS2, 4.4, { roof: blueRoof, walls: brown, band: umber })
}

/** Round garden: low hedge line, six white kiosks, the tall mast. */
export const MAST: Point = [7.8, 86.4]
export function garden(m: Mesher, g: Ground, far: boolean) {
  for (const [x, z] of kiosks) {
    const y = g(x, z)
    m.look(whiteRoof).lathe(x, y, z, [[2.5, 2.75], [2.45, 2.95], [0, 4.4]], far ? 6 : 12)
    if (far) continue
    m.look(white).lathe(x, y - .5, z, [[2.1, 0], [2.1, .75], [0, .76]], 12)
    for (let i = 0; i < 6; ++i) { const a = i * Math.PI / 3; m.bar([x + Math.cos(a) * 1.9, y, z + Math.sin(a) * 1.9], [x + Math.cos(a) * 1.9, y + 2.85, z + Math.sin(a) * 1.9], .07, .07, 6) }
  }
  const [x, z] = MAST, y = g(x, z)
  m.look({ col: 0xb4b9bc, rough: .4, metal: .5 }).bar([x, y - .5, z], [x, y + 55, z], .5, .16, far ? 6 : 14)
}
