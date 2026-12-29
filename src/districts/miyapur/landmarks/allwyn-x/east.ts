// East of the crossing on the south side of NH 65: the metro mall in its brown louvred box, the white hotel with the dark glass corner, the long apartment
// slab with rounded balconies, and the canopy of the petrol station. The ground is at about 11.5. Heights from two pictures, less sure than those at the crossing.
import { ROOMS, type Look, type Mesher } from '../../../../core/mesh.ts'
import type { Ground } from '../../../../core/ground.ts'
import { TEX } from '../../../../core/texindex.ts'
import { caps } from '../../ornaments.ts'
import { canopy, hotel, mall, slab } from './site.ts'
import { dark, flat, foot, frames, grid, lit, matt, on, paint, pane, panel, pierced, plaster, rect, reveal, roof, sheet, slabs, slope, solar, steel, walls, white, type Hole, type Panes, type Point } from './kit.ts'

const louvre = matt(0x3b2a21, .35), blade = matt(0x2c1f18, .3), front = matt(0x262220, .3), ledge = paint(0xcfcfca, .35), sign = lit(0xf4f2ea, .55)
const shopGlass: Panes = { ...flat, tint: 0x101312, mirror: .2, lit: .75, rooms: ROOMS.shop, seed: 21, depth: .3 }
export function metroMall(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, mall), top = 43, r = mall
  r.forEach((p, i) => on(m, p, r[(i + 1) % 4], w => {
    const N = i === 0, box = N ? 37.7 : 32.7
    m.look(louvre); rect(m, 0, box, w, top); if (N) rect(m, w - 3.4, 32.7, w, 37.7)
    if (i !== 2) { m.look(blade); const n = far ? 0 : Math.floor((top - box) / .55); for (let k = 0; k < n; k++) m.box(w / 2, box + .2 + k * .55, .06, w, .16, .14, 'nb'); if (!far) for (let k = 1; k < 9; k++) m.box(w * k / 9, box, .09, .1, top - box, .16, 'nb') }
    if (N) pane(m, shopGlass, 0, 32.7, w - 3.4, 37.7, -.35, 26, 2, 2)
    // Two pale ledges with a dark gap between them run round the building, the upper one stepping out.
    m.look(ledge).box(w / 2, 31, .25, w + .6, 1.7, .9, ''); m.look(dark); rect(m, 0, 29.6, w, 31, -.1); m.look(ledge).box(w / 2, 28.7, .12, w + .4, .9, .6, '')
    if (!N) { m.look(front); rect(m, 0, y, w, 28.7); if (i === 1 && !far) { m.look(panel(0x211d1b)); for (let k = 1; k < 5; k++) m.box(w / 2, 13 + k * 3.1, .02, w, .05, .03, 'n') } return }
    // Below: dark panels with fields whose posters are left out, a thin pale ledge, glass between a few white piers at the ground.
    m.look(front); rect(m, 0, 16.6, w, 28.7); pane(m, { ...shopGlass, lit: .9, rooms: ROOMS.lobby }, 1, y + .9, w - .5, 16.6, -.4, 28, 1, 60); m.look(front); rect(m, 0, y, w, y + 1, -.3); rect(m, 0, y, 1, 16.6); rect(m, w - .5, y, w, 16.6); if (!far) { reveal(m, front, 1, w - .5, y, 16.6, .4); reveal(m, louvre, 0, w - 3.4, 32.7, 37.7, .35) }
    m.look(paint(0xd3d6d6, .25)).box(32.5, 19, .1, 8.6, 7, .2, 'n'); m.look(paint(0x33485a, .3)).box(47.5, 18.8, .1, 9.4, 9, .2, 'n'); m.look(paint(0x6e5c2c, .3)).box(3.6, 22.6, .1, 5.2, 4, .2, 'n'); m.look(paint(0x4e4436)).box(11, 20.4, .1, 6, 4.4, .2, 'n'); pane(m, shopGlass, 17, 18.6, 26.6, 28, .04, 8, 3, 90)
    m.look(ledge).box((w + 20) / 2, 17.8, .7, w - 20, .4, 1.5, 'n'); m.look(front).box(w / 2, 16.3, .5, w, 1.2, 1, 'n'); m.look(ledge); for (const x of [22.5, 35.5]) m.box(x, y, .3, 1.7, 16.4 - y, .9, 'nt'); m.look(front); for (const x of [5, 13.5, 29, 42, 49.5]) m.box(x, y, .1, .8, 16.4 - y, .7, 'nt')
    // The tall sign pier at the east end, its boards blank, and the name on the box.
    m.look(ledge).box(-4, y, .95, 7, 39.4 - y, 1.8, 'b'); m.look(front); rect(m, -7.1, 15.2, -.9, 38.7, 1.88); if (!far) { m.look(steel); for (const h of [19.6, 24.2, 28.8, 33.6]) m.box(-4, h, 1.9, 6.2, .12, .06, 'n') }
    m.look(panel(0x201d1f, .2)).box(8.9, 38.7, .12, 11.6, 3.7, .24, 'n'); m.look(sign); caps(m, 'SMR VINAY', 8.9, 41.5, .27, 9.6, 1.15, .3, .17); caps(m, 'METRO MALL', 8.9, 39.7, .27, 9.6, 1.15, .3, .17); m.look(ledge).box(w / 2, 37.55, .1, w, .22, .3, 'n')
    if (!far) { m.look(steel); for (let k = 1; k < 26; k++) m.box(k * (w - 3.4) / 26, 32.7, -.32, .07, 5, .08, 'ntb'); m.box((w - 3.4) / 2, 35.2, -.32, w - 3.4, .07, .08, 'n') }
  }))
  roof(m, r, top, 1, louvre, paint(0x6c6761, .8)); for (const [u, v, w, h, d] of [[20, -10, 5, 2.2, 4], [27, -10, 5, 2.2, 4], [40, -20, 9, 3, 6]]) on(m, r[0], r[1], () => { m.look(u > 30 ? plaster(0xd5d3cc) : white).box(u, 42, v, w, h, d) })
  // Forecourt: a paved bank with shallow steps between the service road and the shopfronts.
  if (!far) on(m, r[0], r[1], w => { const s = (x: number, z: number): number => { const [p, q] = r, l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = (q[0] - p[0]) / l, d = (q[1] - p[1]) / l; return g.base(p[0] + c * x - d * z, p[1] + d * x + c * z) }
    for (let k = 0; k < 8; k++) { m.look({ tex: TEX.footpath_tile, col: k % 2 ? 0x8f8a82 : 0xb5b0a6, rough: .85, bump: .4, age: .6 }); for (let i = 0; i < 10; i++) { const a = 2 + i * (w - 4) / 10, b = 2 + (i + 1) * (w - 4) / 10, z0 = 1.2 + k * 1.1, z1 = z0 + 1.1; m.quad([a, s(a, z1) + .035, z1], [b, s(b, z1) + .035, z1], [b, s(b, z0) + .035, z0], [a, s(a, z0) + .035, z0], a * .4, -z1 * .4, b * .4, -z0 * .4) } } })
}

const ink: Panes = { ...flat, tint: 0x0f1318, mirror: .2, lit: .4, rooms: ROOMS.office, seed: 67, depth: .1 }, bed: Panes = { ...flat, tint: 0x1d2122, mirror: .22, lit: .45, seed: 68, frame: white, depth: .2 }
const hotelW: Hole[] = [...grid([9.4, 13, 16.4, 20.4, 23.6], [27.9, 31.2, 34.6], 1.5, 1.8, { n: 2 }), ...grid([9.3, 13, 16.3, 20.3, 23.5], [18.2], 1.7, 8.7, { n: 1 }), ...grid([12.6, 16.2, 20.2, 23.4], [15.3], 1.9, 1.9, { n: 2 }), { x: 28.6, y: 28.4, w: 1, h: 8, n: 1 }, { x: 28.6, y: 18.2, w: 1, h: 8.4, n: 1 }]
const hotelN: Hole[] = [...grid([4.4, 7.3, 10.2], [15.6, 18.9, 28.8, 32.1, 35.4], 1.5, 1.7, { n: 2 }), ...grid([4.4], [22.2, 25.5], 7.3, 1.8, { n: 5 })]
export function whiteHotel(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, hotel), top = 41.6, r = hotel, w0 = plaster(0xe5e4df, .3), granite = { tex: TEX.granite_clad, col: 0x6d655d, rough: .45, bump: .3, age: .3 }, bars = (x: number, w: number) => { m.look(white); for (let i = 0; i < 7; i++) m.box(x, 17.6 + i * 3.1, .14, w, .5, .5, 'n') }
  const c = 8.2, e = 15.3 // where the dark glass begins on the west side and ends on the north side
  on(m, r[0], r[1], w => { m.push(); pierced(m, e, y, top, w0, hotelN, bed, far); m.pop(); pane(m, ink, e, 14.6, w, top, .02, 3, 9, 2); m.look(granite); rect(m, e, y, w, 14.6, .06); m.look(w0).box(w / 2, 14.3, .5, w + .8, .5, 1.6, '') })
  on(m, r[1], r[2], w => {
    pane(m, ink, 0, 14.6, c, top, .02, 5, 9, 20); m.look(granite); rect(m, 0, y, c, 14.6, .06); bars(1.7, 3.6)
    m.push().move(c, 0, 0); pierced(m, w - c, y, top, w0, hotelW.map(h => ({ ...h, x: h.x - c })), bed, far); m.pop()
    m.look(w0); for (const x of [11.9, 15.3, 19, 22.4, 26]) m.box(x, 14.9, .16, .85, 23.8, .34, 'nb'); m.box((w + 26.8) / 2, 14.9, .1, w - 26.8 - 2.2, .01, .2, 'n'); m.look(paint(0x5f6265)); rect(m, c + 1, 39.8, 26, 40.9, .05); m.look(granite); rect(m, c, y, w, 14.8, .05); m.look(w0).box(w / 2, 14.7, .3, w + .4, .4, .7, 'n')
    if (!far) { m.look(white); for (const h of hotelW) if (h.y > 27 && h.w > 1.2) m.box(h.x + h.w / 2, h.y + h.h + .05, .14, h.w + .5, .12, .3, 'n').box(h.x + h.w / 2, h.y - .16, .1, h.w + .5, .12, .24, 'n') }
  })
  on(m, r[2], r[3], w => pierced(m, w, y, top, w0, grid([3, 8.6, 14.2], [18.4, 21.7, 25, 28.3, 31.6, 34.9], 1.5, 1.7, { n: 2 }), bed, far)); on(m, r[3], r[0], w => { m.look(w0); rect(m, 0, y, w, top) })
  m.look(slabs).cap(r, top - .6); const o = .7, A = r.map((p, i) => { const q: Point = [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2], l = Math.hypot(p[0] - q[0], p[1] - q[1]); return [p[0] + (p[0] - q[0]) / l * o, i === 0 || i === 3 ? 42.6 : 41.8, p[1] + (p[1] - q[1]) / l * o] as [number, number, number] })
  slope(m, A, sheet(0xd6d6d2, .3), white, .3); on(m, r[1], r[2], () => { m.look(dark).box(3.2, 42, -4.4, 3.6, .22, 1.8) })
}

// The slab: seven stacks of flats, 11 m wide each, with a dark slot between two of them. Fourteen storeys: the ground floor and thirteen of flats.
const PITCH = 13.86, STACK = 10.9, BASE = 15, FLOOR = 3.045, LEVELS = 13, TOP = BASE + LEVELS * FLOOR
const homes: Panes = { ...flat, tint: 0x232321, mirror: .13, lit: .38, seed: 91 }, shade = plaster(0x8e908f, .6), pier = plaster(0xa4a6a6, .55), rail = plaster(0xc9c9c5, .5), gap = plaster(0x57534e, .65), shadow: Look = { col: 0x2a2927, rough: .95, age: .6 }
/** The white band of one balcony. It turns down at one end into an upright that stands on the band below, right and left by turns. */
function hook(m: Mesher, x0: number, x1: number, y: number, left: boolean, last: boolean) {
  const r = .75, D = 1.35, H = .72, f = (x: number) => left ? x : x0 + x1 - x, q = (a: [number, number], b: [number, number], z0: number, z1: number) => { if (left) m.quad([f(a[0]), a[1], z1], [f(a[0]), a[1], z0], [f(b[0]), b[1], z0], [f(b[0]), b[1], z1]); else m.quad([f(b[0]), b[1], z1], [f(b[0]), b[1], z0], [f(a[0]), a[1], z0], [f(a[0]), a[1], z1]) }
  const face = (a: [number, number], b: [number, number], c: [number, number], d: [number, number]) => { const [A, B, C, E] = left ? [a, b, c, d] : [b, a, d, c]; m.quad([f(A[0]), A[1], D], [f(B[0]), B[1], D], [f(C[0]), C[1], D], [f(E[0]), E[1], D]) }
  const down = last ? y - H : y - FLOOR, o: [number, number][] = [[x0, down], [x0, y - r], [x0 + r * .29, y - r * .29], [x0 + r, y], [x1, y]], i: [number, number][] = [[x0 + .28, down], [x0 + .28, y - H - .2], [x0 + .4, y - H - .06], [x0 + r, y - H], [x1, y - H]]
  if (last) { o.splice(1, 2, [x0, y - .4], [x0 + .12, y - .12]); i.splice(0, 3, [x0 + .1, y - H], [x0 + .2, y - H], [x0 + .4, y - H]) } // the lowest one ends square, there is nothing below to stand on
  for (let k = 0; k < 4; k++) { q(o[k], o[k + 1], 0, D); face(o[k], i[k], i[k + 1], o[k + 1]) } q([x1, y - H], [x0 + r, y - H], 0, D); m.quad([f(x1), y - H, left ? D : 0], [f(x1), y - H, left ? 0 : D], [f(x1), y, left ? 0 : D], [f(x1), y, left ? D : 0])
}
/** One stack, x from its left edge. `rich` is the side towards the road, the only long side in the pictures. */
export function stack(m: Mesher, x: number, k: number, y: number, far: boolean, rich: boolean) {
  const P = k === 0 && rich ? 2.2 : 1.3, L = x + P, B0 = L + 2, B1 = B0 + 4.6, E = x + STACK
  m.look(pier); rect(m, x, y, L, 56.5); rect(m, E - .45, BASE, E, 56.5)
  // Ground floor: parking behind pillars on the side of the lane, a plain wall on the garden side. guess: that it is open under every stack; three of them show it.
  if (rich) { m.look(shadow); rect(m, L, y, E, BASE - .7, far ? 0 : -1.2); m.look(pier); rect(m, L, BASE - .7, E, BASE); rect(m, L, y, E, y + .85, far ? .02 : 0); const n = 4; for (let i = 1; i <= n; i++) { const c = L + (E - L) * i / n - .3; if (far) rect(m, c - .3, y, c + .3, BASE - .7, .02); else m.box(c, y, -.6, .6, BASE - .7 - y, 1.2, 'nbt') } if (!far) { m.quad([L, BASE - .7, -1.2], [E, BASE - .7, -1.2], [E, BASE - .7, 0], [L, BASE - .7, 0]).quad([L, y, 0], [L, y, -1.2], [L, BASE - .7, -1.2], [L, BASE - .7, 0]) } } else rect(m, L, y, E, BASE)
  pane(m, homes, L, BASE, B0, TOP, -.05, 2, LEVELS, k * 9); pane(m, { ...homes, seed: 17 }, B0, BASE, B1, TOP, -.25, 3, LEVELS, k * 9 + 3); pane(m, homes, B1, BASE, E - .45, TOP, -.05, 2, LEVELS, k * 9 + 6)
  m.look(shade); rect(m, L, TOP, E - .45, 56.5); if (!far) { m.quad([B0, BASE, -.05], [B0, BASE, -.25], [B0, TOP, -.25], [B0, TOP, -.05]).quad([B1, BASE, -.25], [B1, BASE, -.05], [B1, TOP, -.05], [B1, TOP, -.25]); for (let f = 0; f < LEVELS; f++) m.box((L + B0) / 2, BASE + f * FLOOR - .2, .04, B0 - L, 1, .2, 'nb').box((B1 + E - .45) / 2, BASE + f * FLOOR - .2, .04, E - .45 - B1, 1, .2, 'nb') } else for (let f = 0; f < LEVELS; f++) { const h = BASE + f * FLOOR - .2; rect(m, L, h, rich ? B0 : E - .45, h + 1, .02); if (rich) rect(m, B1, h, E - .45, h + 1, .02) }
  m.look(rail)
  for (let f = 0; f < LEVELS; f++) { const h = BASE + f * FLOOR + .85, left = f % 2 === 0, a = B0 + (left ? -.35 : .25), b = B1 + (left ? -.25 : .35); if (far) { if (rich) { rect(m, a, h - .76, b, h, .9); const e = left ? a : b - .3; if (f) rect(m, e, h - FLOOR, e + .3, h - .76, .9) } continue } if (rich) hook(m, a, b, h, left, f === 0); else m.box((B0 + B1) / 2, h - .72, .6, 4.6, .72, 1.2, 'n') }
}
export function slabShell(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, slab), r = slab, [ne, nw, sw, se] = r, D = 3
  for (const [a, b, rich] of [[nw, sw, true], [se, ne, false]] as const) on(m, a, b, () => {
    for (let k = 0; k < 7; k++) { const x = k * PITCH; if (far) stack(m, x, k, y, true, rich); if (k < 6) { const u = x + STACK, v = x + PITCH; m.look(gap); m.quad([u, BASE, 0], [u, BASE, -D], [u, 56.5, -D], [u, 56.5, 0]).quad([v, BASE, -D], [v, BASE, 0], [v, 56.5, 0], [v, 56.5, -D]); pane(m, homes, u, BASE, v, 56, -D, 2, LEVELS, k * 5 + 40); m.look(pier); rect(m, u, y, v, BASE); m.quad([u, BASE, 0], [v, BASE, 0], [v, BASE, -D], [u, BASE, -D]) } } })
  // Narrow ends: two wide openings a storey with a pale parapet each.
  for (const [a, b] of [[ne, nw], [sw, se]] as [Point, Point][]) on(m, a, b, w => { m.look(pier); rect(m, 0, y, w, BASE); for (const [p, q] of [[0, 1.2], [w * .5 - .5, w * .5 + .5], [w - 2.4, w]]) rect(m, p, BASE, q, 56.5); m.look(shade); rect(m, 0, TOP, w, 56.5, -.02)
    for (const [p, q, s] of [[1.2, w * .5 - .5, 0], [w * .5 + .5, w - 2.4, 9]]) { pane(m, homes, p, BASE, q, TOP, -.4, 6, LEVELS, s); if (!far) reveal(m, pier, p, q, BASE, TOP, .4); m.look(rail); for (let f = 0; f < LEVELS; f++) { const h = BASE + f * FLOOR; if (far) rect(m, p, h, q, h + 1, -.02); else m.box((p + q) / 2, h, -.12, q - p, 1.05, .3, 'n') } } })
  // Roof with its slots cut out, so that they show from above.
  m.push().move(nw[0], 0, nw[1]).turn(Math.atan2(sw[1] - nw[1], sw[0] - nw[0]) * 180 / Math.PI); const w = 26, len = Math.hypot(sw[0] - nw[0], sw[1] - nw[1]); m.look(slabs)
  for (let k = 0; k < 7; k++) { const a = k * PITCH, b = a + STACK; m.look(slabs).quad([a, 55.4, 0], [b, 55.4, 0], [b, 55.4, -w], [a, 55.4, -w]); if (k < 6) m.quad([b, 55.4, -D], [a + PITCH, 55.4, -D], [a + PITCH, 55.4, -w + D], [b, 55.4, -w + D])
    m.look(pier); for (const [x0, x1, z] of [[a, b, -.12], [a, b, -w + .12]]) m.box((x0 + x1) / 2, 55.4, z, x1 - x0, 1.12, .24, 'b'); for (const x of [a + .1, b - .1]) if (!(k === 0 && x < a + 1) && !(k === 6 && x > b - 1)) m.box(x, 55.4, -D / 2, .2, 1.12, D, 'b'), m.box(x, 55.4, -w + D / 2, .2, 1.12, D, 'b') }
  for (const x of [.12, len - .12]) m.box(x, 55.4, -w / 2, .24, 1.12, w, 'b')
  // Pool terrace at the north end, rooms on the roof, slotted screens and the solar racks over the southern stacks.
  m.look(paint(0x3d86b4, .15)).box(3.4, 55.4, -7, 5, .5, 8.5); m.look(paint(0x2f6f9e, .3)).box(4.6, 55.4, -17, 8.4, 3.6, 6.5); m.look(slabs).box(4.6, 59, -17, 8.8, .16, 6.9, 'b'); m.look(paint(0xbb7a4e, .4)).box(8.7, 55.4, -7, 3.6, .3, 8); m.look(plaster(0xd2d2ce)).box(19, 55.4, -16, 14, 3.4, 9).box(47, 55.4, -14, 7, 3.4, 9)
  for (const k of [0, 5]) { const a = k * PITCH + .3, b = k * PITCH + STACK - .3; m.look(pier).box((a + b) / 2, 58.1, -.2, b - a, .4, .4, ''); for (let i = 0; i <= (far ? 4 : 9); i++) m.box(a + (b - a) * i / (far ? 4 : 9), 56.4, -.2, .28, 1.75, .3, 'tb') }
  for (const [a, b] of [[58, 67.5], [71.5, 81.5], [84.5, 93.5]]) { const N = far ? 1 : 4; for (let i = 0; i < N; i++) { const z0 = -1.6 - i * 5.6, z1 = far ? -22 : z0 - 5.2; m.look(solar).quad([a, 58.4, z0], [b, 60.2, z0], [b, 60.2, z1], [a, 58.4, z1]); m.look(steel).quad([a, 58.3, z1], [b, 60.1, z1], [b, 60.1, z0], [a, 58.3, z0]); if (!far) for (const x of [a + .4, b - .4]) for (const z of [z0 - .4, z1 + .4]) m.box(x, 55.4, z, .14, (x < (a + b) / 2 ? 3 : 4.7), .14, 'tb') } }
  if (!far) for (const x of [31, 33, 35]) { m.look(dark).lathe(x, 55.4, -12, [[.8, 0], [.8, 1.5], [0, 1.8]], 9) } m.pop()
  if (!far) { // Low wall and gate posts towards the lane, as in the picture.
    on(m, nw, sw, w => { m.look(plaster(0xa7a49c, .7)); for (let i = 0; i < 14; i++) { const x = 5 + i * 6.6; if (x + 5.4 < w) m.look(pier).box(x, y, .35, .8, BASE - y, .7, 'nbt') } }) }
}
const lane = (k: number) => (m: Mesher, g: Ground, far: boolean) => { const y = foot(g, slab); on(m, slab[1], slab[2], () => stack(m, k * PITCH, k, y, far, true)) }
const garden = (m: Mesher, g: Ground, far: boolean) => { const y = foot(g, slab); on(m, slab[3], slab[0], () => { for (let k = 0; k < 7; k++) stack(m, k * PITCH, k, y, far, false) }) }
export const stacks = [...Array.from({ length: 7 }, (_, k) => lane(k)), garden]

export function petrol(m: Mesher, g: Ground, far: boolean) {
  const r = canopy, top = 17.3, low = 16.3, rib = sheet(0x98958d, .8)
  m.look(rib).cap(r, top); m.look({ ...white, glow: .28 }).cap(r, low, false); walls(m, r, low, top, paint(0x9c5a36, .5)); r.forEach((p, i) => on(m, p, r[(i + 1) % 4], w => { m.look(white).box(w / 2, top - .16, .02, w, .18, .06, 'n') }))
  if (!far) { m.look(paint(0x8d8a83, .7)); on(m, r[1], r[2], w => { for (let i = 1; i < 6; i++) m.box(w * i / 6, top, -7, .1, .06, 13.6, 'b') }) }
  // One row of columns on kerbed islands, a plain pump on each side. guess: the pumps, which lie in the dark under the roof in the pictures.
  for (const z of [101.6, 108.4, 114.6]) { const x = -983.6, y = g.base(x, z); m.look(steel).box(x, y, z, .5, low - y, .5, 'bt'); if (far) continue; m.look(paint(0xc9c6bd, .6)).box(x, y - .2, z, 1.2, .38, 4.6); for (const s of [-1, 1]) { m.look(white).box(x, y + .18, z + s * 1.5, .5, 1.55, .85); m.look(dark).box(x, y + 1.05, z + s * 1.5, .52, .45, .6) } }
  const x = -982.2, z = 92.6, y = g.base(x, z); m.push().move(x, y - .3, z).turn(75); m.look(plaster(0x9a9b9b)).box(0, 0, 0, 2.2, 5, .6); m.look(paint(0xd8d6cf)).box(0, 5, 0, 2.4, 2.4, .7, ''); m.pop()
}
export function eastClose(m: Mesher) { on(m, hotel[1], hotel[2], () => frames(m, hotelW.filter(h => h.w > 1.2 && h.h < 3), bed)); on(m, hotel[0], hotel[1], () => frames(m, hotelN, bed)) }
