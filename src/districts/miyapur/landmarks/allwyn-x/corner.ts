// South-east corner of the crossing, along NH 65: the furniture store with the glass arch, the black shop, the restaurant halls, the pale blue house and
// the shops at the tip. Heights are world heights (the ground is at about 12.5 here), solved from the pictures of December 2026.
import { ROOMS, type Mesher } from '../../../../core/mesh.ts'
import type { Ground } from '../../../../core/ground.ts'
import { TEX } from '../../../../core/texindex.ts'
import { caps } from '../../ornaments.ts'
import { back, hall, lean, pale, red, shop, store, tip, turret, yard } from './site.ts'
import { apron, block, board, cooler, dark, flat, foot, frames, grid, lit, matt, on, paint, pane, panel, pierced, plaster, rect, reveal, roof, sheet, slope, steel, tank, walls, white, type Hole, type Panes } from './kit.ts'

const grey = panel(0xa19f99, .35), frontGrey = panel(0x7d7b76, .4), black = matt(0x1d1f24, .2), olive = panel(0x3f4338), sign = lit(0xf4f2ea, .55)
const showroom: Panes = { tint: 0x15181a, mirror: .24, lit: .8, rooms: ROOMS.shop, seed: 41, depth: .9 }
/** The arch: middle, half its width, height where the curve begins, rise. */
const A = { x: 8.6, w: 6.9, y: 22.3, h: 5.5 }, crown = (x: number) => A.y + A.h * Math.sqrt(Math.max(0, 1 - ((x - A.x) / A.w) ** 2)), half = (y: number) => y <= A.y ? A.w : A.w * Math.sqrt(Math.max(0, 1 - ((y - A.y) / A.h) ** 2))
const FLOORS = [13.35, 15.75, 18.6, 21.6, 24.7]

export function furniture(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, store), top = 29, [sw, se, ne, nw] = store
  on(m, sw, se, w => { m.look(grey); rect(m, 0, y, w, top) })
  on(m, nw, sw, w => { m.look(grey); rect(m, 0, y, w, top) })
  on(m, se, ne, w => {
    m.look(grey); rect(m, 0, y, w, top)
    board(m, 6.1, 26, w - .35, 28.3, 0, black); board(m, 1.6, 26.9, 5.6, 28, 0, paint(0xa23a30))
    m.look(sign); caps(m, 'BAY WINDOW', 11.3, 27.2, .2, 9.2, 1.25, .3, .19)
    if (!far) { m.look(panel(0x8f8d87)); for (const x of [3.9, 8.1, 12.3]) m.box(x, y, .01, .05, top - y - 3.2, .02, 'ntb'); for (let k = 1; k < 5; k++) m.box(w / 2, y + k * 2.7, .01, w, .05, .02, 'news') }
  })
  on(m, ne, nw, w => {
    const n = far ? 8 : 18, X = (i: number) => A.x - A.w * Math.cos(Math.PI * i / n), L = A.x - A.w, R = A.x + A.w, d = -showroom.depth!
    m.look(frontGrey); rect(m, 0, y, L, top); rect(m, R, y, w, top); rect(m, L, y, R, FLOORS[0], -.02)
    for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1); m.quad([a, crown(a), 0], [b, crown(b), 0], [b, top, 0], [a, top, 0], a, crown(a), b, top) }
    m.look(panel(0x6f6d68)); m.quad([L, FLOORS[0], 0], [L, FLOORS[0], d], [L, A.y, d], [L, A.y, 0]).quad([R, FLOORS[0], d], [R, FLOORS[0], 0], [R, A.y, 0], [R, A.y, d]).quad([L, FLOORS[0], 0], [R, FLOORS[0], 0], [R, FLOORS[0], d], [L, FLOORS[0], d])
    for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1); m.quad([a, crown(a), d], [b, crown(b), d], [b, crown(b), 0], [a, crown(a), 0]) }
    // Five storeys of shop windows behind the arch.
    for (let f = 0; f < 5; f++) {
      const lo = FLOORS[f], hi = FLOORS[f + 1] ?? 27.8, k = { ...showroom, seed: 41 + f * 9 }
      if (hi <= A.y) pane(m, k, L, lo, R, hi, d, 6, 1, f * 7)
      else { m.glass(k.tint, k.mirror, k.lit, k.seed, { rooms: ROOMS.shop, spandrel: 0 }); for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1), e = Math.min(hi, crown(a)), h = Math.min(hi, crown(b)); if (Math.max(e, h) <= lo + .01) continue; const u = (x: number) => (x - L) / (R - L) * 6 + f * 7
        m.quad([a, lo, d], [b, lo, d], [b, Math.max(lo, h), d], [a, Math.max(lo, e), d], u(a), 0, u(b), 1) } }
    }
    for (const f of [3, 4]) { const c = FLOORS[f], h = half(c + .35); m.look(olive).box(A.x, c - .45, d + .28, h * 2, .8, .56, 'n'); m.look(steel).box(A.x, c + .42, d + .52, half(c + .55) * 2, .05, .05, 'n') }
    m.look(black).box(A.x, FLOORS[2] - .55, d + .34, A.w * 2, 1.05, .68, 'n').box(A.x, FLOORS[1] - .3, d + .8, A.w * 2, .5, 1.6, 'n')
    m.look(lit(0xe9ece8, .3)); for (const x of [2.1, 5]) m.box(x + 1.15, 13.5, d + .1, 2.3, 1.85, .16, 'n')
    m.look(sign); caps(m, 'BAY WINDOW', A.x, 26.15, d + .12, 7.8, 1.05, .3, .17)
    // Steps up to the doors.
    const s = foot(g, [ne, nw]) + .3; m.look({ tex: TEX.granite_clad, col: 0x9a9a98, rough: .6, age: .5 }); const N = far ? 1 : 5; for (let i = 0; i < N; i++) m.box(9.2, s - .4, .28 * (N - i) + .02, 8, (FLOORS[0] - s) * (i + 1) / N + .4, .56 * (N - i), 'n')
    if (!far) { m.look(steel); for (const x of [2.9, 4.9, 7.2, 9.3, 11.4, 13.4]) m.box(x, FLOORS[0], d + .05, .07, 13.6, .1, 'n') }
    // The dark tower at the west end stands forward of the front.
    m.look(black).box(20, y, -.1, 5.4, top - y, 5.8, 'nt'); m.look(paint(0xc27d73, .5)).box(20, top, -.1, 5.4, .06, 5.8, 'nb')
    m.look(sign); caps(m, 'FURNITURE', 19.7, 26, 2.82, 3.9, .62, .3, .15); caps(m, 'LIGHTING', 19.7, 24.9, 2.82, 3.4, .62, .3, .15); caps(m, 'DECOR', 19.7, 23.8, 2.82, 2.6, .62, .3, .15)
    if (!far) { m.look(panel(0x15171b, .2)); for (let k = 1; k < 13; k++) m.box(20, y + k * 1.31, 2.8, 5.4, .035, .015, 'ntb'); for (const x of [19.1, 20.9]) m.box(x, y, 2.8, .035, top - y, .015, 'ntb') }
  })
  roof(m, store, top, .9, grey)
  // Two flared water tanks of concrete, a cabin and the skylight over the front.
  const turn = -10.8
  for (const [x, z, s, h] of [[-1083.3, 129.6, 4.7, 32.3], [-1089, 131.6, 4.2, 31.6]] as const) {
    m.push().move(x, 0, z).turn(turn); m.look(plaster(0xaeaca6, .6)); const a = s * .34, b = s / 2, lo = 28.1, mid = h - 2.6, hi = h - 1.5
    m.box(0, lo, 0, a * 2, mid - lo, a * 2, 'bt').box(0, hi, 0, b * 2, h - hi, b * 2)
    for (let i = 0; i < 4; i++) { m.quad([-a, mid, a], [a, mid, a], [b, hi, b], [-b, hi, b]); m.turn(90) } m.pop()
  }
  block(m, [-1084.6, 134.4], turn, 28.1, 4.4, 2.6, 2.8, plaster(0xb9b7b0), slabsLight)
  if (!far) { on(m, ne, nw, () => { for (let i = 0; i < 6; i++) { m.look(paint(0x8f9594, .5)); m.quad([2.4 + i * 1.35, 28.45, -2.6], [3.65 + i * 1.35, 28.45, -2.6], [3.65 + i * 1.35, 28.75, -6.6], [2.4 + i * 1.35, 28.75, -6.6], 0, 0, 1, 3) } m.look(white).box(6.4, 28.1, -4.6, 8.4, .34, 4.3) }) }
}
const slabsLight = paint(0xb6b2a8, .7)

export function toys(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, shop), [sw, se, ne, nw] = shop, side = plaster(0xc3beb4)
  on(m, sw, se, w => { m.look(side); rect(m, 0, y, w, 18.6) }); on(m, nw, sw, w => { m.look(side); rect(m, 0, y, w, 18.4) })
  on(m, se, ne, w => { m.look(side); rect(m, 0, y, w, 18.4); if (!far) { for (const x of [.9, 2.1, 3.3, 4.5, 5.7, 10.2, 11.4]) cooler(m, x, 17.1) } })
  on(m, ne, nw, w => {
    const k: Panes = { ...showroom, seed: 12, depth: .5 }
    m.look(black).box(w / 2, 17, -.2, w + .1, 3.65, .55, '')
    pane(m, k, .3, 15, w - .3, 17, -.35, 10, 1, 3); pane(m, k, 1.2, 12.25, w - 1.2, 14.2, -.5, 10, 1, 20); if (!far) { reveal(m, black, .3, w - .3, 15, 17, .35); reveal(m, black, 1.2, w - 1.2, 12.3, 14.2, .5) } m.look(black).box(w / 2, 14.2, -.3, w, .85, .5, 'n')
    m.look(paint(0x3b3a39)); rect(m, 0, y, w, 12.3, -.02); for (const x of [.6, w - .6]) m.box(x, y, -.25, 1.2, 14.4 - y, .5, 'nb')
    slope(m, [[.2, 13.95, 1.9], [w - .2, 13.95, 1.9], [w - .2, 14.95, .02], [.2, 14.95, .02]], sheet(0xb9b9b3, .6), steel, .1)
    if (!far) { m.look(steel); for (let i = 0; i <= 8; i++) { const x = .4 + i * (w - .8) / 8; m.bar([x, 13.1, .05], [x, 13.95, 1.8], .03, .03, 5) } m.look(paint(0x1a1b1c)); for (let i = 1; i < 6; i++) m.box(i * w / 6, 17.05, .085, .04, 3.55, .02, 'ntb')
      m.look(steel); for (let i = 1; i < 10; i++) m.box(1.2 + i * (w - 2.4) / 10, 12.25, -.45, .06, 1.95, .08, 'ntb') }
  })
  // White roof sheets, a little higher at the back, with an orange-red rim.
  slope(m, [[sw[0], 19.1, sw[1]], [se[0], 19.1, se[1]], [ne[0], 18.4, ne[1]], [nw[0], 18.4, nw[1]]], sheet(0xcfcec8, .45), paint(0xa9583d), .3)
}

export function restaurant(m: Mesher, g: Ground, far: boolean) {
  // The hall under blue sheets. Its ridge lies nearer to the western eave.
  const y = foot(g, hall), [ne, nw, sw, se] = hall, blue = sheet(0x3873a8, .4), rim = paint(0x6d8fa8), brown = plaster(0x54382d, .5), side = plaster(0xaaa59b)
  const cut = (a: typeof ne, b: typeof ne, t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n = cut(nw, ne, .37), s = cut(sw, se, .37)
  on(m, nw, sw, w => { m.look(side); rect(m, 0, y, w, 18) }); on(m, se, ne, w => { m.look(side); rect(m, 0, y, w, 17.8) })
  on(m, sw, se, w => { m.look(side); rect(m, 0, y, w, 17.8); m.quad([0, 17.8, 0], [w, 17.8, 0], [w * .37, 20.3, 0], [w * .37, 20.3, 0]) })
  on(m, ne, nw, w => {
    m.look(brown).box(w / 2, y, -.15, w, 18.6 - y, .4, 'b'); m.look(side); m.quad([0, 17.8, -.4], [w, 18, -.4], [w * .63, 20.7, -.4], [w * .63, 20.7, -.4])
    // Six oval pictures hang on this wall; they stay plain fields.
    if (!far) for (const [x, h] of [[4.6, 16.4], [7.2, 17], [9.9, 16.4], [4.6, 14.3], [7.2, 14.9], [9.9, 14.3]]) { m.look(paint(0x71493a, .4)); m.push().move(x, h, .06); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = (i + 1) / 12 * Math.PI * 2; m.quad([0, 0, 0], [Math.cos(a) * .8, Math.sin(a) * .95, 0], [Math.cos(b) * .8, Math.sin(b) * .95, 0], [0, 0, 0]) } m.pop() }
  })
  m.look(blue); for (const [a, b, c, d] of [[[ne[0], 17.9, ne[1]], [n[0], 20.8, n[1]], [s[0], 20.3, s[1]], [se[0], 17.8, se[1]]], [[n[0], 20.8, n[1]], [nw[0], 18, nw[1]], [sw[0], 17.9, sw[1]], [s[0], 20.3, s[1]]]] as const) m.quad(d, a, b, c)
  m.look(rim); if (!far) m.bar([n[0], 20.83, n[1]], [s[0], 20.33, s[1]], .16, .16, 6)
  // White gate house at the kerb.
  const G = g.base(-1047.6, 108.6); m.push().move(-1047.6, G - .3, 107.9).turn(190); m.look(white); for (const x of [-1.35, 1.35]) m.box(x, 0, 0, .6, 3.3, 2.2); m.box(0, 3.3, 0, 3.4, .7, 2.4, ''); m.look(dark); m.box(0, .1, -.7, 2.1, 3.2, .2); m.pop()
}

export function redHall(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, red), [ne, nw, sw, se] = red, tiles = sheet(0x96443a, .5), rim = paint(0x7d3a30), front = plaster(0x2f2824, .35), side = plaster(0xb5aea2), e: [number, number] = [-1007.5, 110.6], w1: [number, number] = [-1028.3, 114.4]
  on(m, se, ne, w => { m.look(side); rect(m, 0, y, w, 17.2); m.quad([0, 17.2, 0], [w, 17.6, 0], [w * .68, 19.6, 0], [w * .68, 19.6, 0]) })
  on(m, nw, sw, w => { m.look(side); rect(m, 0, y, w, 17.2); m.quad([0, 17.6, 0], [w, 17.2, 0], [w * .32, 19.6, 0], [w * .32, 19.6, 0]) })
  on(m, sw, se, w => { m.look(side); rect(m, 0, y, w, 17.2) })
  on(m, ne, nw, w => {
    const holes = [...grid([1.6, 5.2, 8.8], [12.5], 2.6, 2.1, { n: 2 }), { x: 13.2, y: 11.8, w: 2.6, h: 2.8, n: 2 }]
    pierced(m, w, y, 17.6, front, holes, { ...showroom, tint: 0x2a221b, lit: .9, depth: .25, seed: 77 }, far)
    board(m, 2.2, 15.5, 9.4, 16.7, 0, paint(0x3b2b24)); board(m, 13, 15.6, 18, 16.6, 0, paint(0x4a2c25))
    // Lower tiled roof over the way in, on the side of the blue hall.
    slope(m, [[13.6, 14.3, 4.6], [w + 4.2, 14.3, 4.6], [w + 4.2, 15.4, .3], [13.6, 15.4, .3]], tiles, rim); if (!far) { m.look(white); for (const x of [14, 18, w + .4, w + 3.9]) m.box(x, y, 4.3, .26, 14.3 - y, .26) }
  })
  m.look(tiles); m.quad([nw[0], 17.75, nw[1]], [w1[0], 19.7, w1[1]], [e[0], 19.7, e[1]], [ne[0], 17.75, ne[1]]); m.quad([se[0], 17.25, se[1]], [e[0], 19.7, e[1]], [w1[0], 19.7, w1[1]], [sw[0], 17.25, sw[1]])
  m.look(rim); m.bar([e[0], 19.72, e[1]], [w1[0], 19.72, w1[1]], .14, .14, 6); on(m, ne, nw, w => { m.box(w / 2, 17.45, .12, w, .3, .3) })
  // Flat-roofed kitchen behind it and the little tower with a red hipped roof.
  const yy = foot(g, yard); walls(m, yard, yy, 16.6, side); roof(m, yard, 16.6, .35, side, paint(0x85857f, .8))
  const t = foot(g, turret); walls(m, turret, t, 19.4, plaster(0xa7a298)); m.push().move(-1020.75, 19.4, 145.1).turn(-9); m.look(tiles); for (let i = 0; i < 4; i++) { m.quad([-2.3, 0, 2.3], [2.3, 0, 2.3], [0, 1.5, 0], [0, 1.5, 0]); m.turn(90) } m.pop()
  if (!far) { on(m, yard[1], yard[2], () => { for (const x of [4, 5.1, 6.2]) cooler(m, x, 15.3) }); tank(m, [-1012, 128], 16.25, .7, 1.4); tank(m, [-1014, 128.4], 16.25, .7, 1.4) }
}

const homes: Panes = { ...flat, frame: white, hood: undefined, seed: 23 }, BLUE = plaster(0xa4b0c5, .45), POST = plaster(0x9c9fa8, .5)
const paleN: Hole[] = [...grid([.45], [14.2, 17.2, 20.3, 23.4, 26.4], 1.1, 1.7, { n: 1 }), ...grid([4.1, 10, 15.8], [13.9, 16.9, 20, 23.1, 26.2], 1.7, 1.6, { n: 2 })]
const paleE: Hole[] = [...grid([3.1], [16.8, 19.9, 23, 26], 7.4, 1.35, { n: 5 }), { x: .5, y: 13.2, w: 1.2, h: 14.6, n: 1 }, ...grid([11.6], [16.8, 19.9, 23, 26], 1.1, 1.35, { n: 1 })]
const paleW: Hole[] = grid([2.2, 9.4], [16.9, 20, 23.1, 26.2], 1.5, 1.6, { n: 2 })
export function clinicHouse(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, pale), top = 29.4, [sw, se, ne, nw] = pale, w0 = plaster(0xdcdad3)
  on(m, sw, se, w => { m.look(w0); rect(m, 0, y, w, top) })
  on(m, se, ne, w => { pierced(m, w, y, top, w0, paleE, { ...homes, tint: 0x20262a, lit: .4 }, far)
    slope(m, [[1.6, 15.2, 3], [13, 15.2, 3], [13, 16.3, .05], [1.6, 16.3, .05]], sheet(0x4b86b6), steel, .1)
    if (!far) { m.look(white); for (const h of [16.6, 19.7, 22.8, 25.8]) m.box(6.8, h, .12, 8, .16, .26, 'n') } })
  on(m, ne, nw, w => { pierced(m, w, y, top, BLUE, paleN, homes, far); m.look(POST); for (const x of [2.2, 8, 13.8, w - .55]) m.box(x, y, .08, .7, top - y, .18, 'nb'); for (const h of [16.2, 19.3, 22.4, 25.4]) m.box(w / 2, h, .05, w, .14, .1, 'n') })
  on(m, nw, sw, w => pierced(m, w, y, top, BLUE, paleW, homes, far))
  roof(m, pale, top, .8, w0)
  // Striped sheets over the western two thirds, plain grey ones over the low row of openings at the east end.
  on(m, ne, nw, w => {
    const a = 6.2, b = w - .2, n = far ? 6 : 14, d = -13.4
    for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; m.look(sheet(i % 2 ? 0xd6c4a4 : 0xb06a45, .5)); m.quad([p, 31, -.4], [q, 31, -.4], [q, 31.9, d], [p, 31.9, d]) }
    m.look(sheet(0x9b8d7c)); m.quad([a, 30.94, -.4], [a, 31.84, d], [b, 31.84, d], [b, 30.94, -.4]); m.look(steel); for (const x of [a + .2, (a + b) / 2, b - .2]) for (const z of [-.7, -6.8, d + .4]) m.box(x, top - .8, z, .16, 2.4 - z * .06, .16)
    m.look(BLUE).box(3.1, top - .1, -4.6, 5.9, 1.3, 8.4, 'bt'); if (!far) { m.look(dark); for (let i = 0; i < 9; i++) rect(m, .45 + i * .6, top + .25, .85 + i * .6, top + .85, -.38) } slope(m, [[-.1, 30.6, -.1], [6.2, 30.6, -.1], [6.2, 31.1, -9], [-.1, 31.1, -9]], sheet(0x96979a, .6), steel, .1)
    m.look(plaster(0xc9c8c2)).box(13, 31.6, -9.6, 3.6, 2.2, 3); m.look(paint(0x3f8fc4)).box(12.1, 32.6, -8.05, 1.4, .8, .1, 'n')
  })
}
const sideBands: Hole[] = [16.2, 19.3, 22.4, 25.5].map(y => ({ x: 1.4, y, w: 12, h: 1.5, n: 8 }))
export function rear(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, back), top = 29.2, w0 = plaster(0xc9c5ba, .55), k = { ...homes, tint: 0x20262a, seed: 55 }
  back.forEach((p, i) => on(m, p, back[(i + 1) % 6], w => {
    const holes: Hole[] = i === 4 ? sideBands.map(h => ({ ...h, w: w - 2.6 })) : i === 5 ? grid([2, 7, 12, 16.4], [13.6, 16.6, 19.7, 22.8, 25.9], 1.5, 1.5, { n: 2 }).filter(h => h.x + h.w < w) : i === 0 ? grid([3, 8.4, 13.8], [16.6, 19.7, 22.8, 25.9], 1.5, 1.5, { n: 2 }) : []
    pierced(m, w, y, top, w0, holes, k, far); if (i === 4) { m.look(paint(0x8b8d8c)); board(m, 13.8, 17, 14.6, 27.4, 0, paint(0x8c8f90), .5) }
  }))
  roof(m, back, top, .9, w0); block(m, [-1095, 143.4], -8, y, 4.6, 31 - y, 5, plaster(0xbab8b1), slabsLight)
  m.push().move(-1095, 0, 143.4).turn(-8); if (!far) { m.look(dark); for (let i = 0; i < 5; i++) rect(m, -.6, 15 + i * 3.1, .6, 16.2 + i * 3.1, 2.53) } m.turn(90); m.look(dark); for (let i = 0; i < 5; i++) rect(m, -.5, 15 + i * 3.1, .5, 16.1 + i * 3.1, 2.33); m.pop()
  if (!far) for (const [x, z, r] of [[-1079, 149, .9], [-1081.4, 149.6, .9], [-1076.8, 152, .75]]) tank(m, [x, z], 28.3, r, 1.7, 0xe2e1dc)
}

const lower: Panes = { ...showroom, depth: .3, seed: 90, lit: .7 }
export function tipShops(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, tip), top = 19.6, w0 = plaster(0x8d8a83, .7)
  tip.forEach((p, i) => on(m, p, tip[(i + 1) % 6], w => {
    if (i === 5) { // towards NH 65: shops below, blank boards, a pale row of windows above
      pierced(m, w, y, top, plaster(0x5f5d59, .6), [...grid([.5, 5.3, 10.1], [13.1], 4.2, 2.3, { n: 3 }), ...grid([.5, 5.3], [17.1], 4.2, 1.5, { n: 3 }), { x: 10.1, y: 16.7, w: 4.2, h: 2.2, n: 3 }], lower, far)
      board(m, .2, 15.65, 7.4, 16.8, 0, paint(0x54302a), .25); board(m, 7.6, 15.65, w - .2, 16.6, 0, paint(0x9b9890), .25); board(m, .2, 18.75, w - .1, 19.5, 0, paint(0xa9a69d), .2)
      if (!far) { m.look({ tex: TEX.shutter, col: 0x8a8c8b, rough: .55, metal: .3, age: .7 }); rect(m, 5.4, 13.1, 9.4, 15.4, -.1); m.look(steel).box(w / 2, 15.45, .7, w, .06, 1.4, '') }
    } else pierced(m, w, y, top, w0, i === 0 ? grid([1.4, 5.4, 9.4], [17], 2, 1.4, { n: 2 }) : [], lower, far)
  }))
  roof(m, tip, top, .7, w0)
  const L = lean, l = foot(g, L); walls(m, L, l, 15.8, plaster(0x6f6c66, .8)); m.look({ ...sheet(0x4a4b4c, .8) }).cap(L, 16); m.look(white); L.forEach((p, i) => { if (i < 2) on(m, p, L[i + 1], w => { m.box(w / 2, 15.75, .02, w, .3, .14, '') }) })
  if (!far) { block(m, [-1104.5, 121.8], -8, 18.9, 2.6, 2.1, 2.2, plaster(0x9a968e), slabsLight); tank(m, [-1100.6, 122.6], 18.9, .55, 1.3, 0xd9d8d2); tank(m, [-1108.6, 124.4], 18.9, .5, 1.1, 0x2f7fb8); block(m, [-1106.6, 128], -8, 18.9, 3.4, 1.5, 2, sheet(0x86604f, .9)); block(m, [-1098.6, 133.6], -8, 18.9, 2.8, 2.3, 3, plaster(0xa39e95), slabsLight) }
}

/** Forecourts: reddish pavers before the shops, grey ones where the restaurant's guests park. */
export function forecourts(m: Mesher, g: Ground) {
  apron(m, g, store, 2, 11.5, 10.5, 0xa58c80); apron(m, g, shop, 2, 11.5, 9.2, 0xa58c80); apron(m, g, hall, 0, 13.5, 10, 0x9d958b); apron(m, g, red, 0, 19, 15.9, 0x9d958b); apron(m, g, tip, 5, 2.8, 1.8, 0x9c8a80)
}

/** What only a rider beside the houses sees: frames, sills, bars. */
export function cornerClose(m: Mesher) {
  const [, se, ne, nw] = pale, [sw] = pale
  on(m, ne, nw, () => frames(m, paleN, homes, true)); on(m, se, ne, () => frames(m, paleE, homes)); on(m, nw, sw, () => frames(m, paleW, homes, true))
  on(m, tip[5], tip[0], () => frames(m, [...grid([.5, 5.3], [17.1], 4.2, 1.5, { n: 3 })], lower))
}
