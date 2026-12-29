import { ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { DECK, on, type P, plaster, plasterIn, railPane, rnd, steel, stone, teal, white } from './frame'
/** Pool terrace on the lake side. Floor, pool, edge and roofs of the pavilions triangulated from two aerial views (+-1 m); the pavilions A and C are mapped (way/759754734), B is not. */
export const FLOOR = 33, TOP = 34.2, T: P = [194.2, 716.4], J: P = [216.2, 687.9], K: P = [226, 673.6], Q: P = [240, 656.5]
/** Outer edge, outside on the right hand, then back along the slab. J to K: the wall stands flush to the ground; K to Q: glass storey under a white ledge. */
export const RING: readonly P[] = [[171, 693.5], [176, 705], [181.4, 711.1], [189.6, 717.3], T, J, K, Q, [239.9, 659.7], [196.4, 663.5], [177.4, 684.5]]
const PAV: readonly (readonly P[])[] = [[[183.3, 691.2], [185.4, 698.9], [186.5, 700.1], [188.1, 699.5], [195.8, 688.4], [193.4, 683.2], [189.5, 683.6]], [[196.9, 683.4], [198.1, 683.5], [206.7, 673.6], [207, 671], [204.8, 667], [200.4, 666.6], [195, 672.8], [194.6, 678.6]], [[174.6, 689], [176.6, 690.4], [189.4, 680.2], [189.6, 678.4], [185.6, 675.4], [183.4, 675.2], [174.8, 684.8]]]
/** Glass storey with the red court on its roof. */
const BLOCK: readonly P[] = [K, Q, [228.5, 661.5], [218.5, 669.5]], BTOP = 35.6
const len = (A: P, B: P) => Math.hypot(B[0] - A[0], B[1] - A[1]), LEAF = (col: number) => ({ tex: 14, tri: true, col, rough: 0.9, age: 0 })
const grow = (p: readonly P[], k: number): P[] => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k] as P) }
/** Pool in metres from T along the edge and inwards: long, with a beach step at its inner side. */
const POOL: readonly P[] = [[7.4, 3.1], [6.4, 8.4], [14.6, 8.2], [15.6, 7], [24.6, 8.8], [29.6, 7.8], [34, 3.1]]
export function terrace(m: Mesher, ctx: Ctx, far = false) {
  const g = Math.min(...RING.map(p => ctx.ground.at(p[0], p[1], 60).y)) - 0.6
  stone(m); m.wall(far ? [RING[0], RING[2], T] : RING.slice(0, 5), g, TOP).wall([J, K], g, TOP); m.look({ tex: TEX.footpath_tile, col: 0xb9ab9a, rough: 0.8, age: 0.4 }).cap(RING, FLOOR)
  for (const [i, p] of PAV.entries()) { const o = grow(p, 1.08), y0 = i === 2 ? g : FLOOR; if (far) { teal(m, 51, 0.7); m.wall(p, y0, 40.2, true, 1 / 1.5, 1 / 3.9) } else { m.glass(0x2b3638, 0.3, 0.7, 52, { rooms: ROOMS.lobby, spandrel: 0.04, joints: 1 }); m.wall(p, y0, 37, true, 1 / 1.7, 1 / 4); teal(m, 51, 0.7); m.wall(p, 37, 40.1, true, 1 / 1.5, 1 / 3.4) }
    plaster(m); m.wall(o, 40.1, 40.75, true); if (far) { m.look({ tex: TEX.lawn, col: 0x647038, rough: 1 }).cap(o, 40.75); continue }
    m.cap(o, 40.1, false); m.look(LEAF(0x6b5a3e)).cap(o, 40.75); m.look({ tex: TEX.lawn, col: 0x66763a, rough: 1 }).cap(grow(p, 0.82), 40.95); m.look(LEAF(0x8f9c45)).wall(grow(p, 0.82), 40.7, 41.05, true); steel(m); const r = grow(p, 1.04), n = r.length; for (let k = 0; k < n; k++) m.bar([r[k][0], 41.6, r[k][1]], [r[(k + 1) % n][0], 41.6, r[(k + 1) % n][1]], 0.03, 0.03, 4) }
  if (far) { m.wall([T, J], g, TOP).wall([K, Q], g, BTOP); m.look({ col: 0x8d463b, rough: 0.9 }).cap(BLOCK, BTOP); return }
  // glass storey: plain wall below, dark glass, white ledge; red court with a planted edge on its roof
  on(m, K, Q, () => { const L = len(K, Q); stone(m); m.box(L / 2, g, 0.1, L, 31.9 - g, 1, 'n'); m.glass(0x3a4a4c, 0.35, 0.7, 54, { rooms: ROOMS.lobby, spandrel: 0.04, joints: 1 }); m.quad([0, 31.9, 0], [L, 31.9, 0], [L, 35.2, 0], [0, 35.2, 0], 0, 0, L / 1.3, 1); stone(m); m.box(0.4, 31.9, 0.12, 0.8, 3.3, 0.3, 'nb'); white(m); m.box(L / 2, 35.2, 0.1, L + 0.4, 0.42, 1.3, '')
    m.look({ col: 0xd8d9d5, rough: 0.6 }).box(3.4, 29.6, 1.1, 2.4, 0.1, 1.4, ''); m.look({ col: 0x202324, rough: 0.9 }); for (const x of [7.4, 9.6]) m.box(x, 28, 0.61, 0.9, 1.5, 0.02, 'nlrtb') })
  plaster(m); m.wall([Q, ...BLOCK.slice(2), K], FLOOR, BTOP); m.look({ tex: TEX.concrete, col: 0x8d463b, rough: 0.95, age: 0.4 }).cap(BLOCK, BTOP); { const b = grow(BLOCK, 0.9); m.look(LEAF(0x6a4a40)); for (let i = 0; i < 4; i++) on(m, b[i], b[(i + 1) % 4], () => { const L = len(b[i], b[(i + 1) % 4]); m.box(L / 2, BTOP, 0, L, 0.85, 0.7, 'b') }) }
  on(m, T, J, () => { // parapet storey that juts out: a deep open bay at the south-west end, then a wall set back under it with doors and two garages
    const L = len(T, J), y = (x: number) => ctx.ground.at(T[0] + (J[0] - T[0]) * x / L, T[1] + (J[1] - T[1]) * x / L, 60).y, C = -3, D = -0.8, X = 8.4
    stone(m); m.quad([0, 32.1, 0], [L, 32.1, 0], [L, TOP, 0], [0, TOP, 0], 0, 0, L, 2.1).quad([X, g, D], [L, g, D], [L, 32.1, D], [X, 32.1, D], 0, 0, L - X, 32.1 - g).box(0.5, g, C / 2, 1, 32.1 - g, -C, 'bt').box(X, g, C / 2 - 0.2, 0.8, 32.1 - g, -C - 0.4, 'bt'); m.look({ col: 0x55483a, rough: 0.9 }).quad([1, g, C], [X, g, C], [X, 32.1, C], [1, 32.1, C]); plasterIn(m); m.quad([0, 32.1, C], [L, 32.1, C], [L, 32.1, 0], [0, 32.1, 0]); stone(m); for (const x of [15.5, 22.4, 29.1, 35.6]) m.box(x, g, D / 2 - 0.05, 0.5, 32.1 - g, -D - 0.1, 'nb')
    m.look({ col: 0x1a1c1d, rough: 0.95 }); for (const [x, w, h] of [[25.7, 5.8, 2.8], [32.3, 5.6, 2.8], [14, 1, 2.2], [19.6, 1, 2.2]]) m.box(x, y(x) - 0.2, D + 0.02, w, h, 0.04, 'nlrb'); m.look({ col: 0x9fa6a5, rough: 0.6 }); for (const x of [17.4, 21]) m.box(x, y(x) + 1.2, D + 0.02, 0.9, 1, 0.04, 'nlrb'); white(m); m.box(11.4, y(11.4) + 2.8, D + 0.8, 3, 0.1, 1.6, '') })
  on(m, J, K, () => { const y = (x: number) => ctx.ground.at(J[0] + (K[0] - J[0]) * x / 17.3, J[1] + (K[1] - J[1]) * x / 17.3, 60).y; m.look({ tex: TEX.corrugated, col: 0xa8adad, rough: 0.5, metal: 0.4 }).box(13.7, y(13.7) - 0.1, 0.04, 3.3, 3.6, 0.08, 'nb'); m.look({ col: 0xd8d9d5, rough: 0.6 }).box(17.6, y(17) + 2.8, 1, 2.6, 0.1, 1.5, ''); m.look(LEAF(0x4f6a33)).box(4.4, y(4) - 0.3, 0.85, 14.4, 2, 1.5, 'nb') })
  // coping and glass rail
  { const R = RING.slice(0, 7); m.look({ tex: TEX.concrete, col: 0xbfb6a8, rough: 0.85, age: 0.5 }); for (let i = 0; i + 1 < R.length; i++) on(m, R[i], R[i + 1], () => { const L = len(R[i], R[i + 1]); m.box(L / 2, FLOOR, -0.32, L, TOP + 0.08 - FLOOR, 0.7, 'sb'); }); for (let i = 0; i + 1 < R.length; i++) on(m, R[i], R[i + 1], () => { const L = len(R[i], R[i + 1]); railPane(m); m.quad([0, TOP, -0.9], [L, TOP, -0.9], [L, TOP + 0.6, -0.9], [0, TOP + 0.6, -0.9]); steel(m); m.bar([0, TOP + 0.62, -0.9], [L, TOP + 0.62, -0.9], 0.035, 0.035, 4) }) }
  // planting at the foot of the pavilions. guess: which shrub stands where
  for (let i = 0; i < 11; i++) { const p: P = i < 6 ? [189.2 + i * 1.5, 700.2 - i * 2.1] : [199.4 + (i - 6) * 1.9, 685 - (i - 6) * 2.2], r = 0.9 + 0.7 * rnd(i * 3); m.look(LEAF([0x5b6f3c, 0x72805c, 0x4b6132][i % 3])).lathe(p[0] + 2.4 * rnd(i) - 0.8, FLOOR, p[1] + 2 * rnd(i * 5 + 1) - 1, [[r * 0.8, 0], [r, r * 0.35], [r * 0.7, r * 0.8], [0.02, r]], 7) }
  // pool, warm whirl basin at its end, beds, two arc lamps with white shades, one sail
  on(m, T, J, () => { const ring = (k: number, y: number) => { const p = grow(POOL, k); m.cap(p.map(([x, z]) => [x, -z] as P), y) }
    m.look({ tex: TEX.ceramic_tile, col: 0xb9b5aa, rough: 0.5 }); ring(1.05, FLOOR + 0.05); m.look({ col: 0x245f86, rough: 0.05, glow: 0.12, age: 0 }); ring(1, FLOOR + 0.09); m.look({ col: 0x4f93a8, rough: 0.05, glow: 0.12, age: 0 }).cap([[7.4, -8.2], [14.4, -8.1], [13.6, -6.6], [8, -6.8]], FLOOR + 0.12)
    m.look({ tex: TEX.stone_rubble, col: 0xc9c6bd, rough: 0.8 }).box(8.6, FLOOR, -10, 5, 0.95, 2.6, 'b'); m.look({ col: 0x2d6f8d, rough: 0.05, glow: 0.12, age: 0 }).box(8.6, FLOOR + 0.95, -10, 4.2, 0.03, 1.9, 'b')
    for (let i = 0; i < 8; i++) { const x = -1.6 + (i % 4) * 1.7, z = -5 - Math.floor(i / 4) * 5.2; m.look({ col: i % 3 ? 0x8fa3ad : 0xe4e2da, rough: 0.8 }).box(x, FLOOR + 0.05, z, 0.75, 0.32, 1.9, 'b') }
    for (const [x, z] of [[-0.6, -13], [6, -11.6]]) { white(m); m.bar([x, FLOOR, z], [x, FLOOR + 3.6, z], 0.06, 0.06, 6).bar([x, FLOOR + 3.6, z], [x + 1.2, FLOOR + 4.1, z], 0.05, 0.05, 6).lathe(x + 1.4, FLOOR + 3.2, z, [[1.05, 0], [0.95, 0.55], [0.5, 0.95], [0.02, 1.05]], 12) }
    white(m); m.quad([21, FLOOR + 3, -11.4], [26, FLOOR + 2.5, -11], [26.6, FLOOR + 3.4, -14.4], [22, FLOOR + 2.7, -14.6]).quad([22, FLOOR + 2.68, -14.6], [26.6, FLOOR + 3.38, -14.4], [26, FLOOR + 2.48, -11], [21, FLOOR + 2.98, -11.4]); steel(m); for (const [x, z, h] of [[21, -11.4, 3], [26, -11, 2.5], [26.6, -14.4, 3.4], [22, -14.6, 2.7]]) m.bar([x, FLOOR, z], [x, FLOOR + h, z], 0.05, 0.05, 5) })
}
/** Plant on the roof, behind the parapet: rows of solar tables on the W arm, low plant house at the outer bend, coolers and pipes along the north side, a dark pit at the inner bend, big ducts along the E arm. Measured in the aerial view 31; places +-2 m. */
export function plant(m: Mesher, far = false) {
  const y = DECK, a = Math.atan2(663.1 - 702.4, 191.5 - 160) * 180 / Math.PI
  m.look({ tex: TEX.concrete, col: 0x8b8882, rough: 0.9, age: 0.7 }).push().move(185.6, y, 648.4).turn(-3).box(0, 0, 0, 12, 2, 8.4).pop(); if (far) return
  m.push().move(165.5, y, 680.5).turn(a); for (let i = 0; i < 14; i++) { const x = -15 + i * 2.25; m.look({ col: 0x1f2630, rough: 0.2, age: 0.3 }).quad([x, 0.45, 4.6], [x + 1.7, 0.8, 4.6], [x + 1.7, 0.8, -4.6], [x, 0.45, -4.6]); m.look({ col: 0x9a9da0, rough: 0.6 }).quad([x + 1.7, 0.78, 4.6], [x, 0.43, 4.6], [x, 0.43, -4.6], [x + 1.7, 0.78, -4.6]) } m.pop()
  const unit = (x: number, z: number, t: number, w: number, h: number, d: number, col = 0xbfc3c2) => { m.push().move(x, y, z).turn(t); m.look({ col, rough: 0.6, age: 0.45 }).box(0, 0.25, 0, w, h, d, ''); m.look({ col: 0x2b2f30, rough: 0.9 }).lathe(0, h + 0.25, 0, [[Math.min(w, d) * 0.38, 0.02], [0, 0.04]], 8); m.pop() }
  for (let i = 0; i < 9; i++) unit(194.6 + i * 2.9, 645.7 + 0.35 * rnd(i), 0, 2.2, 1.5 + 0.4 * rnd(i + 7), 1.7, i % 3 ? 0xbfc3c2 : 0xd6d7d3)
  for (const [z, c, r] of [[648.6, 0xb7bbb9, 0.16], [649.4, 0x8d5a3c, 0.12], [650.1, 0xd9dcda, 0.14], [650.8, 0x5d8d86, 0.1]] as const) m.look({ col: c, rough: 0.5, metal: 0.3 }).bar([192.6, y + 0.7, z], [222, y + 0.7, z], r, r, 6)
  m.look({ col: 0x3f9fd0, rough: 0.5 }).box(189.6, y + 2, 645.4, 4, 0.12, 1.7, ''); m.look({ col: 0x101314, rough: 1 }).box(235, y, 648.4, 7, 0.06, 5.4, 'b').push().move(256.6, y, 625.6).turn(-54).box(0, 0, 0, 6, 0.06, 2.6, 'b').box(-8, 0, 0.4, 3.6, 0.06, 2.4, 'b').pop(); m.look({ col: 0x6d665a, rough: 0.9 }); for (let i = 0; i < 5; i++) m.box(232 + i * 1.5, y + 0.9, 648.4, 0.14, 0.14, 5.8, '')
  for (const [x, z, w, h, d] of [[242.6, 645.6, 1.7, 1.5, 1.5], [244.8, 647, 1.7, 1.7, 1.5], [244.6, 643.2, 1.7, 1.4, 1.5], [246.7, 644.6, 1.6, 1.6, 1.5], [248.9, 645.6, 1.6, 1.3, 1.5], [251, 636.4, 3.6, 1.9, 2.2], [254, 632.2, 3, 1.7, 2.2], [262.2, 621.4, 2.6, 1.3, 1.8]]) unit(x, z, -53, w, h, d)
  // big ducts just inside the north parapet
  m.look({ col: 0xb9c0c3, rough: 0.5, metal: 0.35, age: 0.3 }).bar([243, y + 1.5, 638.4], [262.4, y + 1.5, 612.8], 0.45, 0.45, 8).bar([245.4, y + 0.8, 638.8], [263.6, y + 0.8, 614.8], 0.28, 0.28, 6).push().move(243.4, y, 639.4).turn(-53).box(0, 0, 0, 2.2, 2.6, 2, 'b').pop()
}
