// Along Gachibowli-Miyapur Road: the white house with the wide windows, the bare concrete frame, the stepped flats and the pink house under white sheets.
import { ROOMS, type Mesher } from '../../../../core/mesh.ts'
import type { Ground } from '../../../../core/ground.ts'
import { flats, frame, pink, wide } from './site.ts'
import type { Look } from '../../../../core/mesh.ts'
import { apron, block, board, concrete, flat, foot, frames, grid, inset, on, paint, pierced, plaster, rect, roof, sheet, slabs, slope, solar, steel, tank, walls, white, type Hole, type Panes, type Point } from './kit.ts'

const office: Panes = { ...flat, tint: 0x15191b, mirror: .24, lit: .5, rooms: ROOMS.office, seed: 19, depth: .3 }
// Left and right end as a share of the wall: every storey has its own division, as in the picture.
const wideRows: [number, [number, number][]][] = [[28, [[.07, .28], [.33, .65], [.69, .95]]], [24.9, [[.05, .27], [.32, .43], [.5, .74], [.78, .95]]], [21.8, [[.07, .28], [.36, .95]]], [18.7, [[.06, .26], [.32, .6], [.65, .95]]]]
const W = Math.hypot(wide[1][0] - wide[0][0], wide[1][1] - wide[0][1]), wideFront: Hole[] = wideRows.flatMap(([y, l]) => l.map(([a, b]) => ({ x: a * W, y, w: (b - a) * W, h: 1.75, n: Math.max(2, Math.round((b - a) * W / 1.3)) })))
const wideSide: Hole[] = grid([5.2, 8.6, 12, 15.4, 18.8], [16.4, 19.4, 22.4, 25.4, 28.4], 1, 1.2, { n: 1 })
export function whiteHouse(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, wide), top = 32.2, r = wide, w0 = plaster(0xe3e1da, .35), w1 = plaster(0xc2c2be, .45), tile = sheet(0xb5653b, .4)
  on(m, r[0], r[1], w => {
    pierced(m, w, y, top, w0, [...wideFront, { x: 1, y: 15.6, w: w - 2, h: 2.2, n: 9 }], office, far)
    // Tiled edge under the parapet, a dull metal awning over the ground floor.
    slope(m, [[-.3, 30.5, .95], [w + .3, 30.5, .95], [w + .3, 31.35, .02], [-.3, 31.35, .02]], tile, paint(0x8d4d2e), .1); slope(m, [[4, 17.5, 3.4], [w - 1, 17.5, 3.4], [w - 1, 18.3, .02], [4, 18.3, .02]], sheet(0x6f8494, .6), steel, .08)
    if (!far) { m.look(steel); for (const x of [4.2, 8.4, 12.6, w - 1.2]) m.box(x, y, 3.2, .1, 17.5 - y, .1) }
  })
  on(m, r[1], r[2], w => { pierced(m, w, y, top, w1, wideSide, office, far); board(m, .5, 24.6, 3.4, 29.8, 0, paint(0x6e3f30), .2); if (!far) { m.look(paint(0xc9b9a9)); for (let i = 0; i < 6; i++) rect(m, .8, 25.1 + i * .78, 3.1, 25.45 + i * .78, .23) } })
  on(m, r[2], r[3], w => pierced(m, w, y, top, w1, grid([3, 9, 14], [19.4, 22.4, 25.4, 28.4], 1.4, 1.3, { n: 2 }), office, far)); on(m, r[3], r[0], w => pierced(m, w, y, top, w1, [], office, far))
  roof(m, r, top, 1, w0, paint(0x7f8181, .8)); block(m, [-1113.8, 213.4], -42.5, 31.2, 9.6, 2.8, 5.4, w0, slabs)
  if (!far) for (const [x, z] of [[-1096, 206], [-1098.8, 203], [-1101.6, 200.4], [-1106.4, 202.8], [-1109, 205.2]]) { m.look(paint(0x77503c)).box(x, 31.2, z, .5, .4, .5); m.look({ col: 0x47602d, rough: .95, age: .4 }).lathe(x, 31.55, z, [[0, 0], [.5, .25], [.45, .8], [0, 1.2]], 6) }
}

const bare: Look = { ...concrete, col: 0x827e76, age: .95 }
/** Five bare storeys: slabs on columns, a stair core set back between two wings towards the road. */
export function skeleton(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, frame), r = frame, F = [15.6, 18.6, 21.6, 24.65, 27.7, 30.7], L = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), D = 16.8, concrete = bare
  on(m, r[0], r[1], () => {
    const parts: [number, number, number][] = [[0, 11, 0], [11, 14.6, 3], [14.6, L, 0]], inner = { ...concrete, col: 0x5b5852 }
    F.forEach((h, f) => { if (f) for (const [a, b, d] of parts) { m.look(concrete).box((a + b) / 2, h - .16, -(d + D) / 2, b - a, .16, D - d, ''); if (!far) m.look(inner).box((a + b) / 2, h - .6, -d - .2, b - a, .44, .3, 'nt').box((a + b) / 2, h - .6, -D + .2, b - a, .44, .3, 'st') } })
    m.look(concrete); for (const x of [.25, 5.5, 10.75, 14.85, 20.9, L - .25]) for (const z of far ? [-.25, -D + .25] : [-.25, -5.6, -11.2, -D + .25]) m.box(x, y, z, .42, 30.6 - y, .42, 'bt')
    // Walls of the core and the few bays already filled in at the back.
    m.look(inner); m.box(11.1, y, -9, .16, 30.6 - y, 10, 'bt').box(14.5, y, -9, .16, 30.6 - y, 10, 'bt').box(12.8, y, -13.9, 3.4, 30.6 - y, .16, 'bt'); for (const [a, b, f] of [[.4, 10.6, 1], [.4, 5.3, 2], [.4, 10.6, 3], [5.7, 10.6, 4], [15, 20.7, 0], [15, L - .4, 1], [15, L - .4, 2], [21, L - .4, 3], [15, 20.7, 4]]) m.box((a + b) / 2, F[f], -11.2, b - a, 2.5, .14, 'b')
    if (!far) { m.look(concrete); for (let f = 0; f < 5; f++) { m.push().move(12.8, F[f], -5.2); for (let i = 0; i < 9; i++) m.box(-.85, i * .165, -i * .3, 1.5, .165, .3, 'nb').box(.85, 1.5 + i * .165, -2.7 + i * .3, 1.5, .165, .3, 'sb'); m.pop() } m.look(steel); for (const x of [.25, 5.5, 10.75, 20.9, L - .25]) for (const z of [-.25, -11.2]) for (const a of [-.1, .1]) m.box(x + a, 30.6, z + a, .025, 1.1, .025) }
  })
}

const home: Panes = { ...flat, seed: 37, lit: .4, hood: plaster(0xa6a29a, .7), inside: { col: 0x332f2b, rough: .9 } }, ys = [16.1, 19.4, 22.7, 26]
/** Openings of one side of the stepped flats: the long sides look north-west and have open sit-outs, the short ones small windows. */
const flatHoles = (w: number, i: number): Hole[] => w > 12 ? [...grid([1.4], ys, 4.2, 2, { open: true }), ...grid([7.2, 10.6], ys, 1.4, 1.3, { n: 2, hood: true })] : w > 7.5 ? [...grid([1.3], ys, 1.4, 1.3, { n: 2, hood: true }), ...grid([4.2], ys, 3, 2, { open: true })] : w > 5 ? grid([1, 3.6], ys, 1.2, 1.3, { n: 2, hood: i % 2 > 0 }) : []
export function stepped(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, flats), top = 30.6, w0 = plaster(0xb9b3a6, .7), w1 = plaster(0xd6cdb9, .55), blue = plaster(0xa9b9d2, .5), n = flats.length
  flats.forEach((p, i) => { const q = flats[(i + 1) % n]; on(m, p, q, w => {
    // Sides that look north-east get the sun and are cream, the others are grey.
    const nw = q[1] > p[1] && q[0] < p[0], holes = flatHoles(w, i); pierced(m, w, y, top, nw ? w0 : w1, holes, home, far)
    if (nw && w > 5 && i % 4 !== 3) { m.look(blue); const a = w > 12 ? 5.9 : 3.8, b = Math.min(w - .15, a + 5.6); if (w > 12) { for (const [c, d] of [[a, 7.2], [8.6, 10.6], [12, b]]) if (d > c) rect(m, c, 25.2, d, 29.7, .025); rect(m, 7.2, 27.45, 8.6, 29.7, .025); rect(m, 10.6, 27.45, 12, 29.7, .025) } else rect(m, .2, 27.9, w - .2, 29.7, .025) }
    if (!far && holes.some(h => h.open)) { m.look(w0); for (const h of holes) if (h.open) m.box(h.x + h.w / 2, h.y - .1, .06, h.w + .1, .95, .16, '') }
  }) })
  roof(m, flats, top, .9, w0)
  for (const [x, z, w, h, d] of [[-989, 217, 7, 3, 5.4], [-1001, 218, 4, 4.4, 5], [-973, 222, 6, 2.6, 4.6], [-978, 240, 6, 2.8, 5]]) block(m, [x, z], 45, 29.7, w, h, d, plaster(0xa9a69d, .8), slabs)
  if (!far) { for (const [x, z] of [[-962, 224], [-964, 225.4], [-984, 226], [-986, 227.4], [-972, 236], [-992, 224]]) tank(m, [x, z], 29.7, .65, 1.3); slope(m, [[-986, 31.8, 229], [-982.6, 32.4, 225.2], [-988.6, 32.4, 219.6], [-992, 31.8, 223.4]], sheet(0x9aa0a2, .7), steel, .1); m.look(steel); for (const [x, z] of [[-986, 228.6], [-991.6, 223.6], [-988.6, 220], [-983, 225.2]]) m.box(x, 29.7, z, .12, 2.4, .12) }
}

const rosy: Panes = { ...flat, seed: 47, lit: .4, hood: plaster(0xe5cdbf, .4) }, pinkNE: Hole[] = grid([2.4, 8.4], [15, 18.1, 21.2, 24.3, 27.3], 1.5, 1.3, { n: 2, hood: true }), pinkNW: Hole[] = grid([3, 9.4, 15.8, 20], [18.1, 21.2, 24.3, 27.3], 1.2, 1.2, { n: 1, hood: true })
export function pinkHouse(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, pink), top = 30.2, r = pink, p0 = plaster(0xd2b4a6, .5), w1 = plaster(0xc4c3bf, .5)
  on(m, r[0], r[1], w => pierced(m, w, y, top, p0, pinkNE, rosy, far)); on(m, r[1], r[2], w => pierced(m, w, y, top, w1, pinkNW, rosy, far)); on(m, r[2], r[3], w => { m.look(w1); rect(m, 0, y, w, top) }); on(m, r[3], r[0], w => { m.look(p0); rect(m, 0, y, w, top) })
  m.look(slabs).cap(r, top); walls(m, inset(r, .5), top, 31.9, paint(0x4c5053, .5)); const e = inset(r, -.5), h = [32.6, 31.9, 31.9, 32.6], q = e.map((p, i) => [p[0], h[i], p[1]] as [number, number, number])
  slope(m, q, sheet(0xd4d4d0, .3), white, .25)
  // Two long rows of solar panels on the sheets.
  const P = (u: number, v: number, up = .14): [number, number, number] => { const a = q[1], b = q[2], c = q[0], d = q[3], M = (s: number[], t: number[], k: number) => s.map((x, i) => x + (t[i] - x) * k), A = M(a, b, u), B = M(c, d, u), o = M(A, B, v); return [o[0], o[1] + up, o[2]] }
  for (const v of [.24, .5]) { const n = far ? 1 : 9; for (let i = 0; i < n; i++) { const a = .1 + i * .66 / n, b = a + .66 / n - (far ? 0 : .008); m.look(solar).quad(P(a, v, .2), P(b, v, .2), P(b, v + .2, .2), P(a, v + .2, .2)) } }
  block(m, [-1018.4, 197.2], 45, 30, 4.6, 5.2, 4, plaster(0xe2dfd8), slabs)
}

export const kerbside = (m: Mesher, g: Ground) => apron(m, g, wide, 0, 5.2, 6, 0x8f8c86)

export function roadClose(m: Mesher) {
  on(m, wide[0], wide[1], () => frames(m, wideFront, office)); on(m, wide[1], wide[2], () => frames(m, wideSide, office, true)); on(m, pink[0], pink[1], () => frames(m, pinkNE, rosy, true)); on(m, pink[1], pink[2], () => frames(m, pinkNW, rosy, true))
  flats.forEach((p, i) => { const q: Point = flats[(i + 1) % flats.length]; on(m, p, q, w => frames(m, flatHoles(w, i), home, w > 7)) })
}
