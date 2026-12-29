// Forecourt and lanes: name pylon, hedges, gates, ticket booth, security at the doors, benches, cones. Placed from photos 55908, 16513,
// 54057 and 87797 (November 2025). Drawn within closeReach only.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import { bush, leafball, palm, tuft } from './green'
import { C, FRONT, GATES, WEST, along, bars, face, offset, world, type Lv, type P2, type V3 } from './site'
import { inorbit, quarters } from './word'
export const PYLON: P2 = [327.44, 509.07], BOOTH: P2 = [377.5, 522], CABIN: P2 = [313.7, 510.5], TOTEM: P2 = [412.7, 252.3]
/** Low wall on the far side of the lane, 16.5 m from the mall (photos 38445 and 16513). */
/** Distances of the wall's corners from its north end. */
const WL = [0, 85.5, 152.1, 206.8]
const LANEWALL: P2[] = [[311, 462], [316, 446.5], [328.5, 411.5], [347.2, 347.7], [360, 304], [368.5, 275]]
/** Red gate piers: x, z, height of the top above the gate's level F (the first four: above the footpath at the west gate). Solved on photo 55908: the big pier of the
 *  sliding gate, then low piers one brick wide with black railings between them. guess: the fourth, and the last three, which close the front wall and the east gate. */
const PIER: [number, number, number][] = [[324.88, 505.53, 2.1], [324.3, 507.55, 1.6], [322.63, 509.78, 1.6], [320.96, 512, 1.6], [330.9, 522.5, 0.55], [367.3, 522.35, -1.9], [384.6, 520.8, -2.2]]
/** Low wall with a fence between the footpath and the planted bank; the shrubs of the bank stand behind it. guess: no photo shows its foot. */
const FRONTWALL: P2[] = [[330.9, 522.5], [341, 521.6], [350.5, 521], [359.5, 521.7], [367.3, 522.35]]
/** Steel lamps bent like a swan's neck beside the drive: x, z, heading of the arm, height. The first two are in photo 55908. guess: the other two. */
export const SWAN: [number, number, number, number][] = [[325.8, 506.2, 8, 10.35], [331.6, 506.4, 8, 5.7], [346, 506.8, 90, 5.7], [360, 506.8, 90, 5.7]]
/** Round shrubs on a short stem along the edge of the drive: x, z, radius. The first three were measured on photo 55908. guess: the rest of the row. */
const BALL: [number, number, number][] = [[334.3, 506.9, 0.55], [339.7, 507, 0.44], [340.9, 507, 0.42], [349.3, 507, 0.46], [350.5, 507, 0.43], [357, 507, 0.5], [364.6, 507, 0.45], [365.8, 507, 0.42]]
/** Benches: centre and heading of the long side in degrees. */
const BENCH: [number, number, number][] = [[366.4, 490.2, 8], [371.3, 489.0, 14]], PLANT: [number, number][] = [[363.7, 490.8], [369, 489.6], [374.2, 488.2], [390.9, 478.6], [377.8, 482.1]]
const BOOM: [number, number, number, number][] = [[375.95, 519.4, 180, 3.6], [379.45, 518.4, 0, 3.6], [317.4, 458, 0, 4.6]], BOLLARD: P2[] = Array.from({ length: 9 }, (_, i) => [379 + i * 2.05, 489.4 - i * 0.5] as P2)
/** Planted island between the two north lanes. */
const ISLE: P2[] = [[401.7, 246.5], [408.2, 248.9], [414, 247.1], [417.7, 259.8], [416.2, 263], [410, 261], [401.4, 262.4], [396.8, 258.8]]
/** Footpath at the west gate, where photo 55908 was taken. */
const gateLevel = (L: Lv) => L.g(321.72, 517.93), pierTop = (L: Lv, i: number) => PIER[i][2] + (i < 4 ? gateLevel(L) : L.F)
const on = (m: Mesher, L: Lv, x: number, z: number, deg = 0) => m.push().move(x, L.g(x, z), z).turn(deg)
const cone = (m: Mesher, L: Lv, x: number, z: number, col: number) => { on(m, L, x, z); m.look({ col: 0x1d1f20, rough: 0.8 }).box(0, 0, 0, 0.36, 0.04, 0.36, 'b').look({ col, rough: 0.6 }).lathe(0, 0, 0, [[0.14, 0.04], [0.03, 0.72], [0.001, 0.73]], 7).look({ col: 0xeeeeea }).lathe(0, 0, 0, [[0.101, 0.3], [0.08, 0.44]], 7); m.pop() }
const steelBench = (m: Mesher, L: Lv, x: number, z: number, deg: number) => { on(m, L, x, z, -deg); m.look({ col: 0x9da3a6, rough: 0.35, metal: 0.8, age: 0.3 }); for (const s of [-0.8, 0.8]) m.box(s, 0, 0, 0.06, 0.42, 0.44); m.look({ tex: PATTERN.holes, pitch: 0.04, fill: 0.6, col: 0xa9afb2, metal: 0.8, rough: 0.4 }, BUCKET.CUT).quad([-0.95, 0.44, 0.24], [0.95, 0.44, 0.24], [0.95, 0.44, -0.24], [-0.95, 0.44, -0.24]).quad([-0.95, 0.44, -0.24], [0.95, 0.44, -0.24], [0.95, 0.86, -0.34], [-0.95, 0.86, -0.34]); m.look({ col: 0x9da3a6, metal: 0.8, rough: 0.35 }).box(0, 0.42, 0.24, 1.92, 0.04, 0.04).box(0, 0.84, -0.34, 1.92, 0.04, 0.04); m.pop() }
/** Slab that faces west, across the road, so that traffic from the west reads it. Position, facing, joints, letters and shield are measured on photo 55908 with the
 *  face rectified; guess: the scale rests on a face one cladding sheet wide (2.44 m), and the back repeats the front. */
const SHIELD = { x: 0.085, y: -0.35, w: 0.85, up: 0.35, down: 0.94, tip: 1.72 }
function pylon(m: Mesher, L: Lv) {
  on(m, L, ...PYLON, 90); const [x, z] = PYLON, W = 2.44, D = 0.3, eye = gateLevel(L) + 1.7 - L.g(x, z), T = eye + 6.69
  m.look({ tex: TEX.granite_clad, col: 0x55585c }).box(0, -0.6, 0, W + 0.5, 0.95, 1); m.look({ tex: TEX.acp_panel, col: 0x2a55a0, rough: 0.45, glow: 0.12, age: 0.35 }).box(0, 0.3, 0, W, T - 0.3, D, 'b'); m.look({ col: 0x16305c, age: 0 }); for (const y of [1.7, 3.41, 5.16]) m.box(0, T - y, 0, W + 0.012, 0.022, D + 0.012); for (const s of [-1, 1]) m.box(s * W / 2, 0.35, -0.03, 0.012, T - 0.36, 0.025, 'bt')
  for (const s of [0, 180]) { m.push().turn(s)
    // Dark steel strip down the left edge and an open frame over the top, black.
    if (!s) { m.look({ col: 0x1b1d20, rough: 0.7 }).box(-W / 2 - 0.035, 0.35, 0.05, 0.07, T - 0.35, 0.2, 'b').bar([-1.28, T + 0.3, 0], [0.8, T + 0.42, 0.05], 0.03, 0.03, 4).bar([-1.28, T + 0.03, 0], [0.8, T + 0.03, 0.05], 0.03, 0.03, 4); for (let i = 0; i < 8; i++) m.box(-1.26 + i * 0.29, T, 0.02, 0.035, 0.31 + i * 0.015, 0.16, 'bt') }
    m.push().move(0, eye + 1.6, D / 2).roll(90); inorbit(m, 0, -0.435, 0, 0.955, 0.17, C.yellow, 0x15161a, 0.62, 14, 1.145); m.pop()
    m.push().move(SHIELD.x, eye + 0.67, D / 2); shield(m); m.pop().pop() } m.pop()
}
/** Pointed panel under the word: flat top, straight sides, a point below; plain rings whose colours change from quarter to quarter. Own pattern in the panel's colours, not the brand mark. */
function shield(m: Mesher) {
  const { w, up, down, tip } = SHIELD, z = 0.17, edge = (a: number, k = 0) => { const c = Math.cos(a), s = Math.sin(a), sl = (tip - down) / w; let r = (w - k) / Math.max(1e-6, Math.abs(c)); if (s > 0) r = Math.min(r, (up - k) / s); else r = Math.min(r, (tip - k * 1.3) / (Math.abs(c) * sl - s)); return r }
  const P: V3[] = [[-w, up, z], [-w, -down, z], [0, -tip, z], [w, -down, z], [w, up, z]]; m.look({ col: 0x1a1b22, rough: 0.6 }); P.forEach((a, i) => { const b = P[(i + 1) % 5]; m.quad([a[0], a[1], 0], [b[0], b[1], 0], b, a) }); m.look({ col: 0xf0dcc0, rough: 0.45, glow: 0.35 }).quad(P[0], P[1], P[3], P[4]).quad(P[1], P[2], P[3], P[1])
  const R = [0, 0.165, 0.215, 0.42, 0.55, 0.64, 0.86, 0.93, 3], NAVY = 0x2b2566, AMBER = 0xf0a23a, YEL = 0xf3d23c, BLUE = 0x2f4f9e, CREAM = 0xf0cda0, col = [[NAVY, NAVY, NAVY, NAVY], [YEL, YEL, YEL, YEL], [YEL, BLUE, YEL, AMBER], [CREAM, AMBER, BLUE, YEL], [NAVY, BLUE, AMBER, AMBER], [AMBER, AMBER, AMBER, CREAM], [NAVY, NAVY, NAVY, NAVY], [AMBER, AMBER, AMBER, BLUE]]; quarters(m, R, col, a => edge(a, 0.03), z + 0.004, 0.35)
}
/** Tapered steel pole with a cable wound round it, bent out and back over like a swan's neck; the lamp hangs at the end. */
function swan(m: Mesher, L: Lv, [x, z, deg, H]: [number, number, number, number], flood: boolean) {
  on(m, L, x, z, deg); m.look({ tex: TEX.concrete, col: 0xb9b6ad, age: 0.5 }).lathe(0, 0, 0, [[0.24, -0.3], [0.22, 0.1], [0.115, 0.34]], 10); m.look({ col: 0x9da3a8, rough: 0.35, metal: 0.8, age: 0.25 })
  // Neck measured on photo 55908 in the plane of the arm: sleeve up to 7.1 m, then a thinner tube that swings out by a third of a metre and rises over the drive.
  const k = H / 10.6, path: V3[] = [[0, 0.3, 0], [0, 3.6, 0], [0, 6.95, 0], [0, 7.2, 0], [0.1, 7.7, 0], [0.31, 8.35, 0], [0.33, 8.8, 0], [0.19, 9.2, 0], [-0.13, 9.5, 0], [-0.66, 9.86, 0], [-1.26, 10.14, 0], [-2, 10.42, 0]].map(q => [q[0] * k, q[1] * k, 0] as V3), r = (i: number) => (i < 3 ? 0.092 - i * 0.015 : 0.047 - (i - 3) * 0.0014) * (0.55 + 0.45 * k)
  path.forEach((q, i) => { if (i) m.bar(path[i - 1], q, r(i - 1), r(i), i < 3 ? 8 : 6) }); const e = path[path.length - 1]; m.push().move(...e).roll(-20).look({ col: 0x83898d, rough: 0.4, metal: 0.6 }).box(-0.27, -0.05, 0, 0.62, 0.1, 0.24).look({ col: 0xfff1d8, glow: 1 }).box(-0.29, -0.065, 0, 0.46, 0.02, 0.18, 't').pop()
  m.look({ col: 0xc3c6c6, rough: 0.7 }); if (H > 8 || flood) for (let i = 0; i < 14; i++) { const y = 1.2 + i * 0.44 * k, a = r(0) - (r(0) - r(2)) * y / path[2][1] + 0.006; m.lathe(0, 0, 0, [[a, y], [a + 0.008, y + 0.02]], 6) } m.look({ col: 0xd6cba6, rough: 0.6 }).box(0.17, 0.95, 0.02, 0.17, 0.26, 0.12)
  if (flood) { m.look({ col: 0x2c2f31, rough: 0.6 }).bar([-0.45, 4.02, -0.1], [0.45, 4.42, 0.12], 0.022, 0.022, 4).look({ col: 0x8f9497, rough: 0.5, metal: 0.5 }); m.push().move(0.5, 4.46, 0.13).tilt(-28).box(0, 0, 0, 0.34, 0.3, 0.08).look({ col: 0xf4f7ff, glow: 0.9 }).box(0, 0.02, 0.045, 0.3, 0.26, 0.01, 'n').pop() } m.pop()
}
/** Gate leaf of flat grey slats in a frame on small wheels, from a to b. */
function leaf(m: Mesher, L: Lv, a: P2, b: P2, h: number, foot = Math.max(L.g(...a), L.g(...b))) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), y = foot; m.push().move((a[0] + b[0]) / 2, y + 0.08, (a[1] + b[1]) / 2).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.296); m.look({ col: 0x9ea2a5, rough: 0.5, metal: 0.35, age: 0.5 })
  for (const v of [0, h * 0.24, h - 0.07]) m.box(0, v, 0, l, 0.07, 0.05); const n = Math.round(l / 0.17); for (let i = 0; i <= n; i++) m.box(-l / 2 + l * i / n, 0.05, 0, i % n ? 0.06 : 0.08, h - 0.08, 0.025, 'bt'); m.look({ col: 0x2b2d2f }); for (const s of [-0.38, 0.38]) m.box(l * s, -0.09, 0, 0.12, 0.12, 0.05); m.pop()
}
function gates(m: Mesher, L: Lv) {
  // Front wall: panels of 2 m with a level top that step down with the road, a black fence on each, so nothing leans.
  const wl = FRONTWALL.reduce((s, q, i) => i ? s + Math.hypot(q[0] - FRONTWALL[i - 1][0], q[1] - FRONTWALL[i - 1][1]) : 0, 0), n = Math.round(wl / 2.05); for (let i = 0; i < n; i++) {
    const a = along(FRONTWALL, wl * i / n + (i ? 0 : 0.36)), b = along(FRONTWALL, wl * (i + 1) / n - (i === n - 1 ? 0.36 : 0)), ga = L.g(a.x, a.z), gb = L.g(b.x, b.z), top = Math.max(ga, gb) + 0.42, lo = Math.min(ga, gb) - 0.6, w = Math.hypot(b.x - a.x, b.z - a.z); m.push().move((a.x + b.x) / 2, 0, (a.z + b.z) / 2).turn(Math.atan2(b.z - a.z, b.x - a.x) * 57.296)
    m.look({ tex: TEX.plaster_stained, col: 0xb7b3a8, age: 0.7 }).box(0, lo, 0, w, top - lo, 0.22, 'bt'); m.look({ tex: TEX.granite_clad, col: 0x6c625b, age: 0.4 }).box(0, top, 0, w + 0.03, 0.05, 0.3, 'b'); m.look({ col: 0x1f2123, rough: 0.6, metal: 0.3 }).box(-w / 2 + 0.03, top + 0.05, 0, 0.05, 0.86, 0.05, 'b'); for (const y of [0.14, 0.8]) m.box(0, top + y, 0, w, 0.04, 0.035, 'ew'); m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.16, col: 0x1f2123, rough: 0.6 }, BUCKET.CUT).quad([-w / 2, top + 0.07, 0], [w / 2, top + 0.07, 0], [w / 2, top + 0.92, 0], [-w / 2, top + 0.92, 0]); m.pop()
  }
  // Red piers of plastered brick, bare cement on the side to the hedge; flat black bars with an angle iron across them; the grey leaf stands open behind.
  for (const [i, [x, zz]] of PIER.entries()) { const y = pierTop(L, i), lo = L.g(x, zz) - 0.5, [w, d] = i > 3 ? [0.5, 0.44] : i ? [0.25, 0.25] : [0.7, 0.56]; m.push().move(x, 0, zz).turn(i < 4 ? 36.9 : 4); m.look({ tex: TEX.plaster_stained, col: 0xc2523c, age: 0.5 }).box(0, lo, 0, w, y - lo, d, 'b'); if (!i || i > 3) m.look({ tex: TEX.concrete, col: 0x9a9384, age: 0.8 }).box(w / 2 + 0.03, lo, 0, 0.07, y - lo - 0.01, d - 0.01, 'b'); m.pop() }
  for (let i = 1; i < 3; i++) { const [a, b] = [PIER[i], PIER[i + 1]], y = pierTop(L, i), lo = Math.min(L.g(a[0], a[1]), L.g(b[0], b[1])) - 0.1; m.look({ col: 0x3a2c28, rough: 0.7, age: 0.6 }); for (const d of [0.24, 1.3]) m.bar([a[0], y - d, a[1]], [b[0], y - d, b[1]], 0.035, 0.035, 4); m.look({ tex: PATTERN.bars, pitch: 0.095, fill: 0.68, col: 0x1b1c1e, rough: 0.55 }, BUCKET.CUT).quad([a[0], lo, a[1]], [b[0], lo, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]) }
  leaf(m, L, [324.5, 506], [321.5, 511.1], 1.98, gateLevel(L)); leaf(m, L, [385.1, 520.9], [389, 522.4], 1.5); m.look({ col: 0x6d7275, metal: 0.5, rough: 0.5 }); for (let i = 0; i < 10; i++) { const p = (t: number): V3 => { const x = 317.7 + 3.8 * t, z = 517.6 - 6.5 * t; return [x, L.g(x, z) + 0.012, z] }; m.bar(p(i / 10), p((i + 1) / 10), 0.025, 0.025, 4) } // rail the leaf rolls on
  // Guard cabin at the west gate and the ticket booth on its island.
  for (const [x, zz, deg, k] of [[CABIN[0], CABIN[1], 12, 0], [BOOTH[0], BOOTH[1], 4, 1]] as const) {
    on(m, L, x, zz, deg); if (k) { m.look({ tex: TEX.concrete, col: 0xb5b2aa }).box(0, -0.3, 0, 1.7, 0.48, 5.2); m.look({ col: 0xf2c230 }); for (let i = 0; i < 10; i++) if (i % 2) m.box(0, -0.05, -2.34 + i * 0.52, 1.72, 0.235, 0.52, 'b') } const y = k ? 0.18 : 0.05
    m.look({ tex: TEX.acp_panel, col: k ? 0x1f4fa3 : 0xd9d5c8, age: 0.4 }).box(0, y, 0, 1.7, 1, 1.3, 'b'); m.look({ col: 0x2b2e31 }); for (const a of [-0.82, 0.82]) for (const b of [-0.62, 0.62]) m.box(a, y + 1, b, 0.07, 1.2, 0.07, 'bt'); m.glass(0x9fb8bb, 0.25, 0.9, 40 + k, { rooms: ROOMS.flat, spandrel: 0, joints: 0 }).box(0, y + 1, 0, 1.62, 1.15, 1.22, 'bt'); m.look({ col: k ? 0xf2f2ee : 0x8a8f91, rough: 0.5 }).box(0, y + 2.15, 0, 2.2, 0.16, 1.8); m.look({ col: 0xf4f7ff, glow: 0.9 }).box(0, y + 2.12, 0.5, 0.9, 0.04, 0.1); m.pop() }
  for (const [x, zz, deg, l] of BOOM) { on(m, L, x, zz, deg); m.look({ col: 0xe07b1c, rough: 0.5 }).box(0, 0, 0, 0.34, 1.05, 0.4, 'b').look({ col: 0x24272a }).box(0, 1.05, 0, 0.36, 0.05, 0.42); m.push().move(0, 0.9, 0.26).roll(84); m.look({ col: 0xf1f1ec }).box(l / 2, -0.045, 0, l, 0.09, 0.05, ''); m.look({ col: 0xc8252d, glow: 0.05 }); for (let i = 0; i < l / 0.9; i++) m.box(0.5 + i * 0.9, -0.048, 0, 0.42, 0.096, 0.056, ''); m.look({ col: 0xc8252d, glow: 1 }).box(l - 0.1, -0.06, 0.03, 0.1, 0.12, 0.03); m.pop().pop() }
}
function lanes(m: Mesher, L: Lv) {
  // Before each pair of doors a detector arch and a lane of steel rails, beside them the bag scanner with its roller table, and two desks. All stand on the level apron.
  const w = face(m, L, ...FRONT), y = L.E, gy = (x: number, z: number) => { const q = along(FRONT, x); return L.g(q.x - q.dz * z, q.z + q.dx * z) }
  for (const x of GATES) {
    m.look({ col: 0xc9cdcf, rough: 0.4, metal: 0.3 }); for (const s of [-0.44, 0.44]) m.box(x + s, y, 2.9, 0.09, 2.12, 0.5, 'b').box(x + s, y, 2.9, 0.16, 0.05, 0.6, 'b'); m.box(x, y + 2, 2.9, 0.98, 0.2, 0.5).look({ col: 0x1e2226, rough: 0.3 }).box(x, y + 2.05, 3.155, 0.5, 0.1, 0.012, 'n').look({ col: 0x47d273, glow: 1 }); for (const s of [-0.44, 0.44]) m.box(x + s, y + 0.5, 3.153, 0.03, 1.3, 0.012, 'n'); m.box(x - 0.17, y + 2.08, 3.162, 0.05, 0.05, 0.01, 'n')
    m.look({ col: 0xc7cccf, metal: 0.9, rough: 0.25, age: 0.1 }); for (const s of [-0.72, 0.72]) { for (let i = 0; i < 3; i++) { const z = 3.5 + i * 1.35, q = gy(x + s, z); m.lathe(x + s, q, z, [[0.11, 0], [0.11, 0.015], [0.022, 0.02], [0.022, 1]], 7) } for (const h of [0.52, 0.95]) m.bar([x + s, gy(x + s, 3.5) + h, 3.5], [x + s, gy(x + s, 6.2) + h, 6.2], 0.036, 0.036, 6) }
  }
  const sx = (GATES[1] + GATES[2]) / 2; m.look({ col: 0xdadcd8, rough: 0.5, age: 0.3 }).box(sx, y + 0.3, 2.2, 0.86, 1.05, 1.5).look({ col: 0x3c62a8, rough: 0.5 }).box(sx, y + 1.02, 2.2, 0.87, 0.1, 1.51, 'bt').look({ col: 0x14171a, rough: 0.9 }).box(sx, y + 0.62, 2.955, 0.62, 0.5, 0.012, 'n').look({ col: 0x2c3034 }); for (let i = 0; i < 6; i++) m.box(sx - 0.26 + i * 0.104, y + 0.62, 2.965, 0.09, 0.44, 0.008, 'n')
  m.look({ col: 0x26292c, rough: 0.8 }).box(sx, y + 0.56, 3.12, 0.6, 0.05, 0.34).look({ col: 0xa9aeb1, metal: 0.8, rough: 0.3 }); for (let i = 0; i < 9; i++) m.bar([sx - 0.29, y + 0.585, 3.34 + i * 0.12], [sx + 0.29, y + 0.585, 3.34 + i * 0.12], 0.05, 0.05, 6); for (const s of [-0.32, 0.32]) m.box(sx + s, y + 0.55, 3.84, 0.04, 0.08, 1.12).box(sx + s, y, 4.34, 0.04, 0.55, 0.04).box(sx + s, y, 3.5, 0.04, 0.55, 0.04); m.look({ col: 0x7c8183 }).box(sx, y, 2.2, 0.8, 0.3, 1.36)
  for (const x of [GATES[0] - 1.9, GATES[2] + 1.75]) { const y = Math.min(gy(x - 0.5, 3.3), gy(x + 0.5, 3.3)) + 0.025; m.look({ tex: TEX.plywood, col: 0x6d4a34 }).box(x, y, 3.1, 1.1, 0.95, 0.5, 'b').look({ col: 0x2a2d30 }).box(x, y + 0.95, 3.1, 1.16, 0.04, 0.56); m.look({ col: 0x2c5f9e, rough: 0.7 }).box(x + 0.25, y + 0.99, 3.1, 0.34, 0.12, 0.26) }
  // Directory on two steel legs.
  m.look({ col: 0xb9bdbf, metal: 0.8, rough: 0.3 }); for (const s of [-0.62, 0.62]) m.box(2.1 + s, y, 1.5, 0.06, 2.25, 0.06, 'b'); m.look({ col: 0x15183f, rough: 0.5 }).box(2.1, y + 0.55, 1.5, 1.2, 1.68, 0.08); m.pop()
}
function guard(m: Mesher, L: Lv) {
  for (const p of BOLLARD) { on(m, L, ...p); m.look({ col: 0xb7bcbf, metal: 0.9, rough: 0.3 }).lathe(0, 0, 0, [[0.06, 0], [0.06, 0.88], [0.001, 0.92]], 8).look({ col: 0xf2c230 }).lathe(0, 0, 0, [[0.063, 0.66], [0.063, 0.76]], 8); m.pop() }
  // Orange spring posts with white bands along the kerb of the wall and a low steel rail on the planted side, photo 55908.
  const foot: P2[] = [[352, 493.1], [362.1, 492.4], [369.6, 490.8], [375.2, 489.1]]; for (let i = 0; i < 9; i++) { const q = along(foot, 1 + i * 2.7); on(m, L, q.x, q.z); m.look({ col: 0x2a2b2c }).lathe(0, 0, 0, [[0.1, 0], [0.09, 0.03], [0.04, 0.05]], 7).look({ col: 0xe85a24, rough: 0.6 }).lathe(0, 0, 0, [[0.038, 0.04], [0.036, 0.72], [0.001, 0.74]], 7).look({ col: 0xf1f0ea }); for (const y of [0.3, 0.52]) m.lathe(0, 0, 0, [[0.041, y], [0.041, y + 0.1]], 7); m.pop() }
  m.look({ col: 0xb4b8ba, metal: 0.7, rough: 0.35, age: 0.3 }); for (let i = 0; i < 9; i++) { const a = 343 + i * 3, y = (x: number) => L.g(x, 506.3); m.box(a, y(a) - 0.1, 506.3, 0.05, 0.9, 0.05, 'b'); if (i < 8) for (const h of [0.42, 0.78]) m.bar([a, y(a) + h, 506.3], [a + 3, y(a + 3) + h, 506.3], 0.04, 0.04, 6) }
  // Cream cloth on a post by the wall, drawn out to four points, with a guard's desk under it.
  on(m, L, 344.2, 493); m.look({ col: 0x4a4e51, metal: 0.6 }).lathe(0, 0, 0, [[0.28, 0], [0.28, 0.08], [0.05, 0.1], [0.04, 2.7]], 10); m.look({ col: 0xefe6d2, rough: 0.85, age: 0.4 }); const R = 2.15, N = 6, sag = (u: number, v: number): V3 => { const a = Math.max(Math.abs(u), Math.abs(v)), k = Math.abs(u * v), r = 1 - 0.24 * (a * a - k); return [u * R * r, 2.05 + 0.72 * (1 - a) ** 1.7 + 0.08 * k, v * R * r] }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const f = (a: number, b: number) => sag(a / N * 2 - 1, b / N * 2 - 1), A = f(i, j), B = f(i + 1, j), D = f(i + 1, j + 1), E = f(i, j + 1); m.quad(E, D, B, A).quad(A, B, D, E) }
  m.look({ tex: TEX.plywood, col: 0x7b5a40 }).box(0.5, 0, 0.75, 1.1, 0.78, 0.5, 'b').look({ col: 0x2e5fa8, rough: 0.6 }).box(-0.3, 0.42, 0.2, 0.44, 0.05, 0.42).box(-0.3, 0.44, -0.02, 0.44, 0.45, 0.04); m.look({ col: 0x2a2c2e }); for (const [a, b] of [[-0.48, 0.02], [-0.12, 0.02], [-0.48, 0.38], [-0.12, 0.38]]) m.box(a, 0, b, 0.04, 0.42, 0.04, 'bt'); m.pop()
}
/** The forecourt in pieces, in building order; each sets its own frame. */
/** Bed under the hedge between the drop-off lane and the forecourt: the plants stand there by data/dossier/clear/inorbit.json, on bare paving. Kerb in yellow and black blocks of 0.5 m, soil a hand's breadth up. guess: the bed */
const BEDLINE: [P2, P2] = [[383.15, 499.63], [392.65, 498.77]], BEDW = 0.62
const bedRing = (): P2[] => { const [a, b] = BEDLINE, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * BEDW, nz = (b[0] - a[0]) / l * BEDW; return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]] }
export function hedgeBed(m: Mesher, L: Lv) {
  const R = bedRing(); world(m, L); let k = 0; R.forEach((a, i) => { const b = R[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.5), H = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI
    for (let j = 0; j < n; j++, k++) { const t = (j + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; m.push().move(x, L.g(x, z), z).turn(H); m.look({ tex: TEX.concrete, col: k % 2 ? 0x1b1b1b : 0xdba61f, rough: 0.8, age: 0.2 }).box(0, -0.2, 0, l / n - 0.012, 0.4, 0.16, 'b'); m.pop() } })
  m.look({ tex: TEX.soil_red, col: 0xc9b8a4, rough: 1 }); const at = (i: number, s: 0 | 3): V3 => { const p = R[s], q = R[s ? 2 : 1], x = p[0] + (q[0] - p[0]) * i / 6, z = p[1] + (q[1] - p[1]) * i / 6; return [x, L.g(x, z) + 0.13, z] }
  for (let i = 0; i < 6; i++) m.quad(at(i, 0), at(i + 1, 0), at(i + 1, 3), at(i, 3)); m.pop()
}
export const COURT: ((m: Mesher, L: Lv) => void)[] = [lanes, ...[pylon, gates, guard, beds, cones, laneLamps, isle].map(f => (m: Mesher, L: Lv) => { world(m, L); f(m, L); m.pop() })]
function beds(m: Mesher, L: Lv) {
  // Hedges, palms and flowers of the planted bank come from the shared plants (data/dossier/clear/inorbit.json); here only the clipped balls on stems.
  const g = L.g; for (const [i, [x, z, r]] of BALL.entries()) { const y = g(x, z); m.look({ tex: TEX.bark_palm, col: 0x6a5843 }).bar([x, y - 0.1, z], [x + 0.03, y + 1.62 - r * 1.5, z], 0.05, 0.045, 5); leafball(m, x, y + 1.62 - r * 2, z, r, r * 2, i, 0x41682b, i < 3 ? 160 : 110) }
  for (const [i, q] of SWAN.entries()) swan(m, L, q, i === 0)
  for (const [x, z, d] of BENCH) steelBench(m, L, x, z, d); for (const [i, [x, z]] of PLANT.entries()) { on(m, L, x, z); m.look({ tex: TEX.concrete, col: 0xcfcbc0, age: 0.5 }).box(0, 0, 0, 0.8, 0.62, 0.8, 'b'); m.look({ col: 0x46382b }).quad([-0.36, 0.622, 0.36], [0.36, 0.622, 0.36], [0.36, 0.622, -0.36], [-0.36, 0.622, -0.36]); m.pop(); if (i % 2) palm(m, x, g(x, z) + 0.6, z, 1.5, 0.55); else leafball(m, x, g(x, z) + 0.6, z, 0.42, 0.85, i, 0x4f6b2a, 110) }
}
/** Street lamps of the lane: metres from the north end, distance from the wall. The first is in photo 38445. guess: the other two. */
export const LANELAMP: P2[] = [[99.1, 13], [62, 13], [26, 13]]
/** Two red boards on the lane that ask drivers to go slow, photo 38445; left to right as one sees them coming from the dock. */
const SLOW: [P2, P2] = [[366.13, 320.61], [370.57, 319.0]]
function laneLamps(m: Mesher, L: Lv) {
  { const [p, q] = SLOW, w = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2; m.push().move(p[0], Math.max(L.g(...p), L.g(...q)), p[1]).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.296); for (const k of [0, 1]) { const x = w * (k + 0.5); m.look({ col: 0xeceae4, rough: 0.5, age: 0.4 }).box(x, 0.12, 0, w - 0.04, 1.12, 0.04, 'b').look({ col: 0x9a9da0, rough: 0.5 }); for (const s of [-0.8, 0.8]) m.box(x + s, -0.1, 0, 0.05, 0.24, 0.05, 'bt').box(x + s, 0, 0, 0.05, 0.04, 0.6) } m.pop() }
  const a = WEST[0], b = WEST[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l
  for (const [s, p] of LANELAMP) { on(m, L, a[0] + dx * s - dz * p, a[1] + dz * s + dx * p, Math.atan2(-dx, dz) * 57.296); m.look({ tex: TEX.concrete, col: 0xb1aea4, age: 0.6 }).box(0, -0.4, 0, 0.5, 0.52, 0.5, 'b').look({ col: 0x9aa0a4, rough: 0.4, metal: 0.7, age: 0.3 }).lathe(0, 0, 0, [[0.09, 0.1], [0.05, 7.1], [0.001, 7.12]], 8); const e: V3 = [1.75, 7.5, 0]; m.bar([0, 6.9, 0], [0.5, 7.25, 0], 0.03, 0.028, 6).bar([0.5, 7.25, 0], e, 0.028, 0.026, 6); m.push().move(...e).roll(9).look({ col: 0x55595c, rough: 0.5, metal: 0.4 }).box(0.42, -0.05, 0, 0.8, 0.09, 0.27).box(0.1, 0.03, 0, 0.3, 0.05, 0.15, 'b').look({ col: 0xfff1d8, glow: 1 }).box(0.5, -0.062, 0, 0.5, 0.014, 0.2, 't').pop(); m.pop() }
}
/** Service lane: red cones with a plastic chain along the wall, blue ones on the lane, low brown wall on the far side. */
function cones(m: Mesher, L: Lv) {
  const g = L.g
  // Rows measured in photo 38445: red ones with a chain 4.4 m from the wall, blue ones down the middle of the lane, 8.9 m from the wall at its north end. South of the way in the chained ones are blue, 87797.
  const wallAt = (s: number, o: number): P2 => { const k = s < WL[1] ? 0 : s < WL[2] ? 1 : 2, a = WEST[k], b = WEST[k + 1], l = WL[k + 1] - WL[k], u = (s - WL[k]) / l; return [a[0] + (b[0] - a[0]) * u - (b[1] - a[1]) / l * o, a[1] + (b[1] - a[1]) * u + (b[0] - a[0]) / l * o] }
  const chain = (from: number, n: number, step: number, o: number, col: number) => { let last: P2 | null = null; for (let i = 0; i < n; i++) { const p = wallAt(from + i * step, o); cone(m, L, ...p, col); if (last) { const a = last, y = (r: P2) => L.g(...r) + 0.66, at = (t: number): V3 => [a[0] + (p[0] - a[0]) * t, y(a) + (y(p) - y(a)) * t - 0.95 * t * (1 - t), a[1] + (p[1] - a[1]) * t]; for (let k = 0; k < 8; k++) m.look({ col: k & 1 ? 0xf2efe8 : 0xc7302b, rough: 0.6 }).bar(at(k / 8), at((k + 1) / 8), 0.02, 0.02, 3) } last = p } }
  chain(98, 10, 2.75, 4.6, 0xc9362b); chain(133, 6, 3.4, 3.4, 0x2a55a0); for (const [s, o] of [[99.6, 6.6], [101.6, 6.7], [97.6, 6.9]]) cone(m, L, ...wallAt(s, o), 0xc9362b)
  for (let i = 0; i < 30; i++) { const s = 62 + i * 4.2; if (s < 159 || s > 181) cone(m, L, ...wallAt(s, s < 153 ? 8.9 - (s - 81) * 0.0097 : 8.2 - (s - 153) * 0.055), 0x2a55a0) }
  for (const u of [16.3, 19.6, 20.4, 29.8]) cone(m, L, ...wallAt(WL[2] + u, 1.9), 0xc9362b) // in front of the dock, photo 16513
  for (const [x, z] of [[378.1, 517], [378.4, 515.7], [372.4, 516.5], [372.7, 515.2], [373.3, 514]]) cone(m, L, x, z, 0xe0561f) // where the two gate lanes meet, on the level part
  m.look({ tex: TEX.plaster_old, col: 0x7a6656, age: 0.9 }); const W = LANEWALL; for (let i = 0; i + 1 < W.length; i++) for (let k = 0; k < 4; k++) { const a: P2 = [W[i][0] + (W[i + 1][0] - W[i][0]) * k / 4, W[i][1] + (W[i + 1][1] - W[i][1]) * k / 4], b: P2 = [W[i][0] + (W[i + 1][0] - W[i][0]) * (k + 1) / 4, W[i][1] + (W[i + 1][1] - W[i][1]) * (k + 1) / 4], ya = g(...a), yb = g(...b), n: P2 = [0.24, 0.07]; m.quad([b[0], yb - 0.5, b[1]], [a[0], ya - 0.5, a[1]], [a[0], ya + 1.2, a[1]], [b[0], yb + 1.2, b[1]]).quad([a[0] + n[0], ya - 0.5, a[1] + n[1]], [b[0] + n[0], yb - 0.5, b[1] + n[1]], [b[0] + n[0], yb + 1.2, b[1] + n[1]], [a[0] + n[0], ya + 1.2, a[1] + n[1]]).quad([a[0], ya + 1.2, a[1]], [a[0] + n[0], ya + 1.2, a[1] + n[1]], [b[0] + n[0], yb + 1.2, b[1] + n[1]], [b[0], yb + 1.2, b[1]]) }
}
/** Office side: stepped planter and the black totem. */
function isle(m: Mesher, L: Lv) {
  const g = L.g
  // Its outline is mapped as building way 1451064953, but photo 82158 stands beside it: three granite steps, red cordyline, umbrella grass, crinum.
  const c: P2 = [407.6, 255.4], I = ISLE.flatMap((q, i) => { const r = ISLE[(i + 1) % ISLE.length]; return [0, 1, 2].map((t): P2 => [q[0] + (r[0] - q[0]) * t / 3, q[1] + (r[1] - q[1]) * t / 3]) }), at = (q: P2, k: number, h: number): V3 => { const x = c[0] + (q[0] - c[0]) * k, z = c[1] + (q[1] - c[1]) * k; return [x, g(x, z) + h, z] }
  // Steps and soil follow the falling ground.
  m.look({ tex: TEX.granite_clad, col: 0x8d9092, age: 0.4 }); I.forEach((a, i) => { const b = I[(i + 1) % I.length]; for (let k = 0; k < 3; k++) { const s = 1 - 0.037 * k, h = 0.17 * (k + 1); m.quad(at(b, s, k ? h - 0.17 : -0.4), at(a, s, k ? h - 0.17 : -0.4), at(a, s, h), at(b, s, h)).quad(at(b, s, h), at(a, s, h), at(a, s - 0.037, h), at(b, s - 0.037, h)) } })
  m.look({ tex: TEX.lawn, col: 0x5a4a38 }); I.forEach((a, i) => { const b = I[(i + 1) % I.length]; m.quad(at(b, 0.89, 0.5), at(a, 0.89, 0.5), at(a, 0.45, 0.46), at(b, 0.45, 0.46)).quad(at(b, 0.45, 0.46), at(a, 0.45, 0.46), at(a, 0.001, 0.46), at(b, 0.001, 0.46)) }); m.look({ col: 0x202326, rough: 0.4 }); for (const [x, z] of [[414.55, 250.2], [415.6, 253.7], [416.6, 257.2]]) m.box(x, g(x, z) + 0.04, z, 0.08, 0.11, 0.34)
  const top = (x: number, z: number) => g(x, z) + 0.42
  const RED = [0x6f3a38, 0x7d4a42, 0x54302f], BED: [number, number, number, number][] = [[410.9, 251.4, 2.5, 7], [409, 250.8, 2.2, 6], [410.2, 253.3, 1.9, 6], [404.6, 249.9, 2.3, 4], [403, 258.6, 2.1, 4]]; for (const [i, [x, z, h, n]] of BED.entries()) for (let k = 0; k < n; k++) { const a = k * 2.4 + i, r = 0.35 + 0.12 * k, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, H = h * (0.45 + 0.55 * ((k * 3 + 2) % n) / n), y = top(X, Z); m.look({ col: 0x5b4a3c }).bar([x + (X - x) * 0.4, y - 0.1, z + (Z - z) * 0.4], [X, y + H * 0.7, Z], 0.03, 0.02, 3); tuft(m, X, y + H * 0.6, Z, 0.78, 0.8, RED[(i + k) % 3], 27, 0.046, 0.42) }
  for (const [x, z, h] of [[413, 254, 1.7], [413.9, 256, 1.5], [411.9, 254.9, 1.8], [407.4, 260, 1.5]]) for (let k = 0; k < 3; k++) tuft(m, x + k * 0.3 - 0.3, top(x, z), z + (k % 2) * 0.35, 1, h * (0.8 + 0.1 * k), k % 2 ? 0x4d6f3c : 0x5d8146, 27, 0.034, 0.45) // umbrella grass beside the totem
  for (let i = 0; i < 16; i++) { const x = 412.6 - (i % 4) * 0.7, z = 249 + (i >> 2) * 0.5 + (i % 4) * 0.12; tuft(m, x, top(x, z), z, 0.85, 0.62, [0x3c6a2c, 0x4c7a36, 0x335a26][i % 3], 15, 0.075, 0.85) }
  for (let i = 0; i < 9; i++) { const x = 407 + (i % 3) * 1.4, z = 254.4 + Math.floor(i / 3) * 1.1; bush(m, x, top(x, z) - 0.15, z, 0.85, 0.5, i, 0x4a3650, 7, 3) }
  for (const [i, q] of I.entries()) { if (i % 24 < 5 && i > 1) continue; const a = at(q, 0.79, 0.3), b = at(q, 0.52, 0.3); bush(m, a[0], a[1], a[2], 0.85, 0.55 + (i % 3) * 0.1, i, [0x9da33c, 0x4f6b2a, 0x5f7d36][i % 3], 7, 3); if (i % 2) bush(m, b[0], b[1], b[2], 0.95, 0.5, i, i % 4 === 1 ? 0x4a3650 : 0x47632a, 7, 3) } // ground cover
  on(m, L, TOTEM[0], TOTEM[1], 16); m.move(0, 0.42, 0); m.look({ col: 0x17181a, rough: 0.4 }).box(0, 0.12, 0, 0.66, 2.9, 0.2, 'b').look({ col: 0xee6a2c }).box(0, 0, 0, 0.66, 0.12, 0.2, 'b'); m.pop()
}
/** Flat boards that need lettering from the atlas. */
export function placeBoards(m: Mesher, L: Lv, put: (m: Mesher, r: string, x0: number, y0: number, x1: number, y1: number, z: number, k: number) => void) {
  world(m, L); const at = (x: number, z: number, d: number, r: string, w: number, h: number, y: number, off: number, k = 1) => { on(m, L, x, z, d); put(m, r, -w / 2, y, w / 2, y + h, off, k); m.pop() }
  { const [p, q] = SLOW, w = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2; m.push().move(p[0], Math.max(L.g(...p), L.g(...q)), p[1]).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.296); for (const k of [0, 1]) put(m, 'slow', w * k + 0.08, 0.18, w * (k + 1) - 0.08, 1.18, 0.024, 0); m.pop() }
  const up = 0.42; at(TOTEM[0], TOTEM[1], 16, 'p3', 0.62, 2.8, 0.17 + up, 0.11); at(TOTEM[0], TOTEM[1], 196, 'p3', 0.62, 2.8, 0.17 + up, 0.11); at(BOOTH[0], BOOTH[1], 4, 'rates', 0.62, 0.92, 0.22, 0.66, 0); m.pop()
  const w = face(m, L, ...FRONT), y = L.E; put(m, 'checks', GATES[1] - 1.25, L.E + 3.22, GATES[1] + 1.25, L.E + 3.76, 0.6, 1); put(m, 'rules', w - 1.7, y + 1, w - 0.98, y + 2, 0.47, 0); put(m, 'sale', 4.25 - 0.44, y + 0.9, 4.25 + 0.44, y + 2.2, 0.46, 0); put(m, 'food', 2.1 - 0.57, y + 0.6, 2.1 + 0.57, y + 2.19, 1.545, 1); m.pop()
}
/** Posts and walls of the forecourt, in world metres. */
export function courtSolids(s: Solids, L: Lv) {
  const post = (x: number, z: number, r: number, h: number) => s.addCircle(x, z, r, L.g(x, z) - 0.5, L.g(x, z) + h); post(...BOOTH, 1.05, 2.5); post(...CABIN, 1.05, 2.4); for (const [x, z] of BOOM) post(x, z, 0.26, 1.1); for (const [x, z] of PLANT) post(x, z, 0.45, 1); for (const p of BOLLARD) post(...p, 0.09, 0.9); post(344.2, 493, 0.3, 2.9); { const a = WEST[0], b = WEST[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; for (const [q, p] of LANELAMP) post(a[0] + dx * q - dz * p, a[1] + dz * q + dx * p, 0.2, 7) } for (const [x, zz, t] of PIER) s.addCircle(x, zz, t === 1.6 ? 0.18 : 0.38, L.g(x, zz) - 0.5, L.g(x, zz) + 2); for (const [x, z] of SWAN) post(x, z, 0.2, 6); for (const [x, z] of BALL) post(x, z, 0.3, 1.6)
  const line = (a: P2, b: P2, h: number) => s.addWall(a[0], a[1], b[0], b[1], Math.min(L.g(...a), L.g(...b)) - 0.5, Math.max(L.g(...a), L.g(...b)) + h); { const R = bedRing(); R.forEach((p, i) => line(p, R[(i + 1) % 4], 0.2)) } for (let i = 0; i + 1 < FRONTWALL.length; i++) line(FRONTWALL[i], FRONTWALL[i + 1], 1.4); line([PYLON[0], PYLON[1] - 1.25], [PYLON[0], PYLON[1] + 1.25], 8); line([324.5, 506], [321.5, 511.1], 2); for (let i = 1; i < 3; i++) line([PIER[i][0], PIER[i][1]], [PIER[i + 1][0], PIER[i + 1][1]], 1.4); line([385.1, 520.9], [389, 522.4], 1.5); line(...SLOW, 1.2); line([343, 506.3], [367, 506.3], 0.8); ISLE.forEach((q, i) => line(q, ISLE[(i + 1) % ISLE.length], 0.6))
  const W = LANEWALL; for (let i = 0; i + 1 < W.length; i++) line(W[i], W[i + 1], 1.2); for (const [x, zz, d] of BENCH) { const c = Math.cos(d * Math.PI / 180) * 0.95, q = Math.sin(d * Math.PI / 180) * 0.95; line([x - c, zz + q], [x + c, zz - q], 0.8) }
}
