import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { letters, words } from '../../build/letters'
import { along, dist, fence, fine, ground, on, type P, q, rnd, slab } from './frame'
import { floor } from './yard'
/** Walls, gates, cabins and pylons round the three plots. */
export const PLOT_N0: P = [-669.5, 343.4], PLOT_N1: P = [-585.5, 420.4]
/** Substation: road wall on Dallas Centre Road with the gap of its gate; painted wall and ivy wall in the north; high wall to the main road; south wall. */
export const ROADWALL: readonly (readonly [P, P])[] = [[[-793.2, 231.6], [-760.8, 261.2]], [[-753.4, 267.9], [-671.4, 344]]]
export const MURAL: readonly [P, P] = [[-854, 237.9], [-793.4, 230]], IVY: readonly [P, P] = [[-876.5, 240.9], [-854, 237.9]], WEST: readonly P[] = [[-888.9, 260], [-884.4, 315.7], [-879.8, 371.9]], SOUTH: readonly P[] = [[-879.8, 372.2], [-761.7, 355.9], [-671.4, 344]]
const PALE = 0xc9c5bb, MTOP = 25.7
export function walls(m: Mesher, ctx: Ctx) {
  for (const [a, b] of ROADWALL) fence(m, ctx, a, b, 1.9, 0.2, { col: 0xbdbcb5, step: fine() ? 9 : 40, age: 0.85 })
  m.look({ tex: 18, col: 0xc7c5bd, rough: 0.9, age: 0.85 }); on(m, MURAL[0], MURAL[1], L => { m.box(L / 2, 16.6, 0, L, MTOP - 16.6, 0.3, 'b') })
  m.look({ tex: 14, col: 0x4d6b34, rough: 0.95, age: 0.2 }); on(m, IVY[0], IVY[1], L => { m.box(L / 2, 16, 0, L, 5.6, 0.7, 'b') })
  for (let i = 0; i < 2; i++) { const a = WEST[i], b = WEST[i + 1], n = fine() ? 7 : 1; fence(m, ctx, a, b, 3.1, 0.25, { col: 0xb9a996, tex: 17, step: dist(a, b) / n, age: 0.4 }); on(m, b, a, L => { for (let k = 0; k < n; k++) { const x0 = L * k / n, x1 = L * (k + 1) / n, y = Math.max(ground(ctx, along(b, a, x0)), ground(ctx, along(b, a, x1))) + 3.1; m.look({ col: 0x43474c, rough: 0.6 }).box((x0 + x1) / 2, y, 0, x1 - x0, 0.6, 0.32, 'b') } }) }
  for (let i = 0; i < 2; i++) fence(m, ctx, SOUTH[i], SOUTH[i + 1], 2.6, 0.22, { col: i ? 0xcbc9c1 : 0xa9a7a1, step: fine() ? 11 : 60, age: 0.7 })
}
/** The painted wall as seen from the yard: sky, hills, a dam, pylons, orange tower blocks, houses, and lettering of which only POWER can be read. guess: everything finer than that. */
export function mural(m: Mesher) {
  on(m, MURAL[0], MURAL[1], L => {
    const z = 0.17, y0 = 19.2, p = (col: number) => m.look({ tex: 17, col, rough: 0.85, age: 0.35 }), poly = (a: P, b: P, c: P, d: P, k = 0) => m.quad([a[0], a[1], z + k], [b[0], b[1], z + k], [c[0], c[1], z + k], [d[0], d[1], z + k])
    p(0xa9d3e2); q(m, 0, L, 22, MTOP, z); p(0x7fbcd6); q(m, 0, L, 24.5, MTOP, z + 0.004); p(0xd5e4dc); q(m, 0, L, 17, 22, z)
    for (let i = 0; i < 9; i++) { p([0x5f8f4a, 0x7ba35a, 0x4c7a45][i % 3]); const x = i * 7.2 - 3, w = 6 + rnd(i) * 5, h = 1.4 + rnd(i * 3) * 1.6; poly([Math.max(0, x), 21.4], [Math.min(L, x + w * 1.6), 21.4], [Math.min(L, x + w), 21.4 + h * 0.8], [Math.max(0, x + w * 0.45), 21.4 + h], 0.007 + (i % 3) * 0.003) }
    p(0x5e8c45); q(m, 0, L, 17, 21.45, z + 0.006); p(0x4f97b8); poly([21, 17.6], [34, 17.6], [31, 21], [25, 21], 0.012); p(0xbfc4c0); poly([24.6, 20.6], [31.4, 20.6], [31, 22.4], [25, 22.4], 0.016); p(0x8fa0a3); for (let i = 0; i < 4; i++) q(m, 25.6 + i * 1.4, 26.2 + i * 1.4, 20.6, 22, z + 0.02)
    p(0xcf6f3c); for (const x of [36.4, 38.6]) q(m, x, x + 1.5, y0 + 1.4, 24.6, z + 0.016); p(0xe8d9c0); for (const x of [36.4, 38.6]) for (let k = 0; k < 4; k++) q(m, x + 0.3, x + 1.2, y0 + 2 + k * 0.95, y0 + 2.35 + k * 0.95, z + 0.02); if (!fine()) return
    p(0xf0f1ec); for (const x of [6, 12.5, 18]) { for (const s of [-1, 1]) poly([x + s * 1.1 - 0.06, 20.4], [x + s * 1.1 + 0.06, 20.4], [x + 0.06, 24.4], [x - 0.06, 24.4], 0.02); for (const [y, w] of [[22.6, 1.3], [23.4, 1]]) q(m, x - w, x + w, y, y + 0.1, z + 0.022) } p(0xf2c43c); { const c = [48, 24.2]; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, a = 0.42; poly([c[0], c[1]], [c[0] + Math.cos(t) * 0.8, c[1] + Math.sin(t) * 0.8], [c[0] + Math.cos(t + a) * 0.95, c[1] + Math.sin(t + a) * 0.95], [c[0] + Math.cos(t + 0.785) * 0.8, c[1] + Math.sin(t + 0.785) * 0.8], 0.02) } }
    for (let i = 0; i < 6; i++) { const x = 42 + i * 1.9, y = y0 + 1.7 + (i % 2) * 0.4; p([0xe9d7b0, 0xd7e3e6, 0xe7c3b4][i % 3]); q(m, x, x + 1.4, y, y + 1, z + 0.018); p(0xa9422f); poly([x - 0.15, y + 1], [x + 1.55, y + 1], [x + 1, y + 1.55], [x + 0.4, y + 1.55], 0.02) } p(0x9b3b2f); q(m, 0, L, 17, 18.6, z + 0.01); p(0xb8452f); letters(m, 'POWER', 56.4, 20.9, z + 0.02, 1.15, 0, 0.2, 0.42)
  })
}
/** Gate to the main road under a brown concrete frame, dark board with the owner's name, black sliding gate; gate to Dallas Centre Road; guard house and cabin. */
export function gates(m: Mesher, ctx: Ctx) {
  const g = 16.6; m.look({ tex: 17, col: 0x7a5a45, rough: 0.85, age: 0.4 }); for (const z of [245.6, 247.4, 257.2, 259]) m.box(-889.6, g - 1, z, 1, 7.4, 0.8); m.box(-889.6, g + 6.2, 252.3, 2.6, 1.1, 16.6, '')
  on(m, WEST[1], WEST[0], L => { const x = L - 5.2; m.look({ col: 0x26282c, rough: 0.5 }); slab(m, x - 3.6, x + 3.6, g - 0.9, g + 1.9, 0.12, 0.3, 'n'); m.look({ col: 0xc3271f, rough: 0.5, glow: 0.3 }); letters(m, 'TG TRANSCO', x, g + 0.75, 0.3, 0.62, 0.04, 0.18, 0.42) })
  m.look({ tex: 17, col: 0xd6d5cd, rough: 0.9, age: 0.6 }).box(-842.4, 16.4, 253.2, 5, 7.6, 5.6); m.look({ tex: 20, col: 0xa9a69d }).box(-842.4, 24, 253.2, 5.6, 0.2, 6.2, ''); if (!fine()) return
  for (const y of [18.2, 21.6]) { m.look({ col: 0xa5926f, rough: 0.8 }); on(m, [-839.9, 256], [-839.9, 250.4], () => q(m, 0.3, 5.3, y - 1, y, 0.03)); m.glass(0x33434a, 0.45, 0.6, 5, { joints: 2, spandrel: 0 }); on(m, [-839.9, 256], [-839.9, 250.4], () => q(m, 1, 4.6, y, y + 1.2, 0.04, 0, 0, 3, 1)); on(m, [-844.9, 256], [-839.9, 256], () => q(m, 1, 4, y, y + 1.2, 0.04, 0, 0, 3, 1)) }
  m.look({ col: 0xdfe0dc, rough: 0.6, age: 0.5 }).box(-846.3, 16.2, 267, 3, 3, 4.2); m.look({ col: 0x9aa0a2 }).box(-846.3, 19.2, 267, 3.3, 0.12, 4.5, '')
  // sliding gate on the main road pushed open behind the wall; leaves of the Dallas Centre Road gate folded back
  m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.3, col: 0x24272a, rough: 0.5 }, BUCKET.CUT); on(m, [-887.9, 268.4], [-887.9, 260.2], L => q(m, 0, L, g - 0.8, g + 1.6, 0)); for (const [a, b] of [[[-760.8, 261.2], [-763.6, 264.1]], [[-753.4, 267.9], [-756, 271.2]]] as const) { const y = ground(ctx, a); on(m, a, b, L => q(m, 0, L, y + 0.08, y + 2.1, 0)); on(m, b, a, L => q(m, 0, L, y + 0.08, y + 2.1, 0)) }
  m.look({ tex: 18, col: 0xcfcdc5, age: 0.7 }); for (const a of [[-760.8, 261.2], [-753.4, 267.9]] as const) m.box(a[0], ground(ctx, a) - 0.4, a[1], 0.6, 2.9, 0.6)
}
/** Planted garden walls before Cafe Niloufer, on the plot line of the map; way in between the two parts, low fence of champagne fins, cabin. */
export const GARDEN: readonly (readonly [P, P])[] = [[[-586, 420], [-613.6, 394.7]], [[-622.8, 386.2], [-646.4, 364.6]]], INNER: readonly (readonly [P, P])[] = [[[-588, 423.4], [-612, 401.4]], [[-624.6, 389.9], [-644, 372.1]]]
export const CORNER: readonly P[] = [[-748, 463.3], [-686.2, 454.6], [-633, 446.9], [-603, 443], [-576.4, 439.2], [-574.4, 436.4], [-574.2, 433.6], [-575, 431], [-586, 420]], WAY: readonly [P, P] = [[-613.6, 394.7], [-622.8, 386.2]]
export function garden(m: Mesher, ctx: Ctx) {
  const st = fine() ? 6 : 30, o = { col: PALE, tex: 20, cop: undefined, age: 0.4 }; for (const [a, b] of GARDEN) fence(m, ctx, a, b, 1.05, 0.3, { ...o, step: st }); for (const [a, b] of INNER) fence(m, ctx, a, b, 1.9, 0.3, { ...o, step: st }); for (let i = 0; i + 1 < CORNER.length; i++) fence(m, ctx, CORNER[i], CORNER[i + 1], 0.75, 0.3, { ...o, step: st })
  for (const [k, a] of [[0, GARDEN[0][1]], [1, GARDEN[1][0]]] as const) { const b = INNER[k][k ? 0 : 1]; fence(m, ctx, a, b, 1.05, 0.3, { ...o, step: 9 }) } if (!fine()) return
  const y = Math.max(ground(ctx, WAY[0]), ground(ctx, WAY[1])); on(m, WAY[1], WAY[0], L => { m.look({ col: 0xb08a55, rough: 0.5, metal: 0.3 }); for (let i = 0; i * 0.26 < L - 4.6; i++) slab(m, 0.2 + i * 0.26, 0.31 + i * 0.26, y - 0.3, y + 0.95 + rnd(i * 1.7) * 0.4, -0.05, 0.06, ''); m.look({ col: 0x2b2c2e }); slab(m, 0.1, L - 4.4, y + 0.25, y + 0.32, -0.1, -0.05, '') })
  const c: P = [-619.6, 395], g = ground(ctx, c); m.push().move(c[0], g, c[1]).turn(43); m.look({ col: 0x2a2f33, rough: 0.5 }).box(0, -0.3, 0, 3.2, 3.3, 2.4, 'b'); m.look({ col: 0xd2cdc0, rough: 0.6, age: 0.4 }).box(0, 3, 0, 3.9, 0.35, 3.3, ''); m.look({ col: 0x3a3f42, rough: 0.8 }).quad([-1.2, 3.37, 0.95], [1.2, 3.37, 0.95], [1.2, 3.37, -0.95], [-1.2, 3.37, -0.95]); m.glass(0x3f5a62, 0.4, 1, 3, { spandrel: 0, joints: 2 }); for (const s of [0, 180]) { m.push().turn(s); q(m, -1.3, 1.3, 1, 2.6, 1.22, 0, 0, 2, 1); m.pop() } m.pop()
}
/** Drive-in canopy at the north corner: long roof of dark sheet with a champagne edge on grey piers, dark back wall, barrier. Its north end runs along the plot wall, so the inner edge is `skew` longer (pictures 09 and 24). */
export const CANOPY = { A: [-647.3, 368.4] as P, B: [-671, 346.9] as P, d: 8.2, y: 23.1, skew: 8.6 }
export function canopy(m: Mesher, ctx: Ctx) {
  const { A, B, d, y, skew } = CANOPY, g = ground(ctx, A); on(m, A, B, L => {
    const c = [[-0.4, 0.4], [L + 0.2, 0.4], [L + skew + 0.4, -d - 0.4], [-0.4, -d - 0.4]], v = (i: number, h: number) => [c[i][0], h, c[i][1]] as const; m.look({ col: 0xb79a6c, rough: 0.5, metal: 0.25, age: 0.3 }); for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; m.quad(v(i, y - 1.15), v(k, y - 1.15), v(k, y), v(i, y)); m.bar(v(i, y), v(k, y), 0.16, 0.16, 4) }
    m.look({ col: 0x53616a, rough: 0.5, metal: 0.25, age: 0.4 }).quad(v(0, y - 0.06), v(1, y - 0.06), v(2, y - 0.06), v(3, y - 0.06)); m.look({ col: 0x6d6a64, rough: 0.8, glow: 0.12 }).quad(v(3, y - 1.1), v(2, y - 1.1), v(1, y - 1.1), v(0, y - 1.1)); if (fine()) { m.look({ col: 0x77848b, rough: 0.5, metal: 0.3 }); m.bar([-0.2, y - 0.03, -d / 2], [L + skew / 2, y - 0.03, -d / 2], 0.05, 0.05, 3); for (let i = 1; i < 20; i++) { const x = i * (L / 20); m.bar([x, y - 0.05, 0.3], [x + skew * i / 20, y - 0.05, -d - 0.3], 0.03, 0.03, 3) } }
    m.look({ tex: 22, col: 0x8b8f90, rough: 0.5 }); m.box(3.4, g - 1.4, -d + 0.5, 6.4, y - g + 0.25, 0.5, 'b'); m.box(6.2, g - 1.4, -d / 2 - 1, 0.8, y - g + 0.25, 1.4, 'b'); m.look({ col: 0x2a2d30, rough: 0.6 }).box(L - 7, g - 1.4, -d + 0.6, 13.4, y - g + 0.25, 0.4, 'b'); m.look({ col: 0x9da1a2, rough: 0.6 }); for (const x of [0.8, 11.5, 17.6]) m.box(x, g - 1.4, -0.7, 0.55, y - g + 0.25, 0.55, 'b'); if (!fine()) return
    m.glass(0x29404a, 0.55, 0.9, 6, { spandrel: 0, rooms: ROOMS.lobby, joints: 2 }); q(m, 11, 16.6, g - 0.4, y - 1.15, -d + 0.9, 0, 0, 5, 1); m.look({ col: 0xb79a6c, rough: 0.5, metal: 0.3 }); for (const x of [8, 10.8, 13.8, 16.8]) m.box(x, g - 1, -d + 1, 0.18, y - g - 0.2, 0.3, 'b'); m.look({ col: 0xfff0d2, glow: 0.9 }); for (let i = 0; i < 7; i++) m.quad([2.4 + i * 4.2, y - 1.12, -3.6], [3 + i * 4.2, y - 1.12, -3.6], [3 + i * 4.2, y - 1.12, -3], [2.4 + i * 4.2, y - 1.12, -3])
    const h = ground(ctx, along(A, B, 13, 0.5)); m.look({ col: 0x34383b, rough: 0.5 }).box(11.5, h - 0.2, 0.7, 0.4, 1.25, 0.5); for (let i = 0; i < 9; i++) { m.look({ col: i % 2 ? 0xc9342b : 0xf1f1ee, rough: 0.5, glow: 0.05 }); m.bar([11.7 + i * 0.6, h + 0.95, 0.7], [12.3 + i * 0.6, h + 0.95, 0.7], 0.045, 0.045, 5) }
  })
}
/** Black pylon of Orbit at the corner: V-shaped champagne lines, ten lit plates a side, a white box with the name on top. The plates are blank here, as nearly all were in the photo. */
export function pylon(m: Mesher, ctx: Ctx) {
  const x = -579.6, z = 431.2, g = ground(ctx, [x, z]); m.push().move(x, g, z).turn(35); m.look({ col: 0x17191b, rough: 0.35, age: 0.15 }).box(0, -0.4, 0, 1.8, 5.7, 1.8, 'b'); m.look({ col: 0xe9ebec, rough: 0.5, glow: 0.35 }).box(0, 5.35, 0, 2.05, 1.35, 2.05, ''); if (!fine()) { m.pop(); return }
  for (let s = 0; s < 4; s++) { m.push().turn(s * 90); m.look({ col: 0xeff2f6, rough: 0.5, glow: 0.95 }); for (let i = 0; i < 10; i++) q(m, -0.55, 0.55, 0.75 + i * 0.44, 1.09 + i * 0.44, 0.915); m.look({ col: 0xc0a473, rough: 0.4, metal: 0.4 }); for (const k of [-1, 1]) for (const e of [0.68, 0.8]) q(m, k * e - 0.025, k * e + 0.025, 0.5, 5.3, 0.915); orbit(m, 0, 5.75, 1.04, 0.52, 0.03, 0x33373b, 0xb99b3a, 0); m.pop() } m.pop()
}
/** The name as on the building: thin round letters, the b in yellow with a doubled slanted stem. */
export function orbit(m: Mesher, x: number, y: number, z: number, h: number, d: number, col: number, b: number, glow: number) {
  const w = [0.78, 0.4, 0.62, 0.14, 0.34], g = 0.2, L = w.reduce((s, v) => s + v + g, -g) * h; let p = x - L / 2; const pen = (c: number) => m.look({ col: c, rough: 0.5, glow }), ring = (cx: number, cy: number, r: number, t: number) => { const n = 12, f = z + d; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, e = (i + 1) / n * Math.PI * 2, P = (q: number, k: number) => [cx + Math.cos(q) * k, cy + Math.sin(q) * k, f] as const; m.quad(P(a, r), P(e, r), P(e, r - t), P(a, r - t)) } }
  pen(col); ring(p + 0.4 * h, y + 0.4 * h, 0.42 * h, 0.13 * h); p += (w[0] + g) * h; words(m, 'r', p, y, z, h, { d, w: 0.13 }); p += (w[1] + g) * h; pen(b); ring(p + 0.36 * h, y + 0.3 * h, 0.31 * h, 0.12 * h); for (const s of [0, 0.17]) m.quad([p + (0.05 - s) * h, y + 0.3 * h, z + d], [p + (0.17 - s) * h, y + 0.3 * h, z + d], [p + (0.32 - s) * h, y + (1.12 - s) * h, z + d], [p + (0.2 - s) * h, y + (1.12 - s) * h, z + d]); p += (w[2] + g) * h; pen(col); words(m, 'i', p + 0.02 * h, y, z, h, { d, w: 0.13 }); p += (w[3] + g) * h; words(m, 't', p, y, z, h, { d, w: 0.13 })
}
/** Middle of the scooter shed north of Orbit: pictures 09 and 24 agree to 2 m. */
export const SHED: P = [-705, 360]
/** Things of the Twitza plot: concrete slab with upright yellow letters, cabin at the north gate, glass canopy, humps, pergolas; long bicycle and scooter shed of Orbit. */
export function twitzaPlot(m: Mesher, ctx: Ctx) {
  const s: P = [-857.4, 476], g = ground(ctx, s); m.push().move(s[0], g, s[1]).turn(-38); m.look({ tex: 20, col: 0xb7b8b4, rough: 0.9, age: 0.5 }).box(0, -0.6, 0, 4.4, 9.8, 0.7); for (const t of [0, 180]) { m.push().turn(t); m.look({ col: 0xf0b92c, rough: 0.5, glow: 0.7 }); 'TWITZA'.split('').forEach((c, i) => letters(m, c, 0, 7.55 - i * 1.3, 0.36, 0.95, 0.06, 0.2)); m.pop() } m.pop()
  const c: P = [-869.3, 387], y = ground(ctx, c); m.push().move(c[0], y, c[1]).turn(-7); m.look({ col: 0xd7d8d3, rough: 0.7, age: 0.5 }).box(0, -0.4, 0, 3.6, 3.1, 2.6, 'b'); m.look({ col: 0xb9bcba, rough: 0.6 }).box(0, 2.7, 0.4, 5, 0.25, 4.2, ''); m.glass(0x3d5c5a, 0.4, 1, 2, { spandrel: 0, joints: 2 }); q(m, -1.4, 1.4, 1, 2.3, 1.32, 0, 0, 2, 1); m.pop()
  on(m, [-769.3, 389], [-846.8, 399.2], () => { const a = 46, b = 62, h = ground(ctx, [-823, 394]) + 5.3; m.glass(0x6fa59a, 0.4, 0, 2, { spandrel: 0, rooms: ROOMS.empty, joints: 2 }); m.quad([a, h, 0], [a - 2, h - 0.8, 7.4], [b + 2, h - 0.8, 7.4], [b, h, 0], 0, 0, 8, 4); m.quad([a, h - 0.02, 0], [b, h - 0.02, 0], [b + 2, h - 0.82, 7.4], [a - 2, h - 0.82, 7.4], 0, 0, 8, 4); m.look({ col: 0xdfe3e2, rough: 0.5 }); for (const t of [0, 0.25, 0.5, 0.75, 1]) m.bar([a + 16 * t, h + 0.05, 0], [a - 2 + 20 * t, h - 0.75, 7.4], 0.08, 0.08, 4) })
  const k = ground(ctx, SHED); m.push().move(SHED[0], k, SHED[1]).turn(-7); m.look({ col: 0x8d9395, rough: 0.6, age: 0.6 }).box(0, 2.7, 0, 21, 0.14, 8.8, ''); m.look({ col: 0x5d6264, rough: 0.6, metal: 0.4 }); for (let i = 0; i < 6; i++) for (const z of [-4, 4]) m.bar([-10 + i * 4, -0.6, z], [-10 + i * 4, 2.7, z], 0.07, 0.07, 5); m.pop(); if (!fine()) return
  for (const [x, z] of [[-794.6, 367.6], [-785, 366.2]] as const) { const f = ground(ctx, [x, z]); m.look({ col: 0x7d5a3f, rough: 0.75, age: 0.4 }); for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, u = t + Math.PI / 3, r = 2.1; m.bar([x + Math.cos(t) * r, f - 0.3, z + Math.sin(t) * r], [x + Math.cos(t) * r, f + 2.6, z + Math.sin(t) * r], 0.08, 0.08, 4); m.bar([x + Math.cos(t) * r, f + 2.65, z + Math.sin(t) * r], [x + Math.cos(u) * r, f + 2.65, z + Math.sin(u) * r], 0.09, 0.09, 4); m.bar([x + Math.cos(t) * r, f + 2.75, z + Math.sin(t) * r], [x, f + 3.3, z], 0.06, 0.06, 4) } m.look({ col: 0x8b8a86 }).box(x, f - 0.2, z, 1.8, 0.62, 1.8) }
  for (const [x, z] of [[-855.4, 420], [-854.1, 430]] as const) { const e = ground(ctx, [x, z]); for (let i = 0; i < 9; i++) { m.look({ col: i % 2 ? 0x1f2022 : 0xe2ae27, rough: 0.8, age: 0.6 }); m.push().move(x, e, z).turn(-8); m.box(-2 + i * 0.5, 0, 0, 0.5, 0.05, 0.5, 'b'); m.pop() } }
}
/** Lawn between the painted wall and the corner of the two roads, and the small one in the yard. */
export function lawns(m: Mesher, ctx: Ctx) { m.look({ tex: 13, col: 0x587a35, rough: 0.95 }); floor(m, ctx, [[-856, 230.2], [-829, 212], [-807.5, 225.4], [-853.5, 236.4]], fine() ? 3.5 : 24); m.look({ tex: 13, col: 0x7e7c3c, rough: 0.95 }); floor(m, ctx, [[-835, 251], [-821.6, 249.6], [-821.2, 257.9], [-835, 258.6]], fine() ? 3.5 : 14) }
