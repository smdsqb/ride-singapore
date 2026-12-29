import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { gy, PAL, rnd, Side } from './frame'
/**
 * Gowra Palladium. Seen in three aerial pictures and one drone panorama: mirror glass in dark blue green with fine level lines, one line a storey; a bright double ledge that runs low round the south corner,
 * climbs the south-east wall in a slot and goes on under the roof to the east corner; blank light grey strips on two walls. 19 storeys above ground as the builder publishes: one stone storey at the foot, 18 of glass.
 */
export const ROOF = 112.8, FOOT = 39, FLOORS = 18, PH = (ROOF - 1.4 - FOOT) / FLOORS
const PW = 1.5, LINE = 0x16232a, LEDGE = { col: 0xeff1ee, rough: 0.45, glow: 0.5, age: 0.2 }, y = (k: number) => FOOT + k * PH
/** South-west (road), south-east, north-east, north-west; each counts from its left end seen from outside. */
export const pal = (m: Mesher) => [new Side(m, PAL[3], PAL[0]), new Side(m, PAL[0], PAL[1]), new Side(m, PAL[1], PAL[2]), new Side(m, PAL[2], PAL[3])]
/** Height as share below the roof edge. */
const down = (t: number) => ROOF - t * (ROOF - 30.5)
const LOW = [down(0.785), down(0.725)] as const, HIGH = [86.1, 90.2] as const, EAST = [91, 94.7] as const
/** Lane side, owner's picture 26: the double ledge comes round the west corner, turns down 46 m from it and runs on to the north corner. Kandukuri side, picture 31: three short double ledges across the pale strip. */
const TURN = [34.5, 38.5] as const, SUNK = [54.2, 58.6] as const, SHORT = [[108.6, 110.9], [76, 78.2], [59.6, 61.7]] as const
/** Double ledge with the storey between a little greener. */
function ledge(s: Side, u0: number, u1: number, [a, b]: readonly [number, number], near: boolean) { const m = s.m; m.glass(0x2b5049, 0.42, 0.6, 77, { spandrel: 0.1 }); s.g(u0, u1, u0, u1, a, b, 0.12, 0.12, a, b - a, PW); m.look(LEDGE); for (const h of [a, b]) near ? s.box(u0 - 0.35, u1 + 0.35, h - 0.22, h + 0.22, 0, 0.85, 'n') : s.q(u0, u1, h - 0.3, h + 0.3, 0.6) }
export function body(m: Mesher, near: boolean) {
  const S = pal(m), glass = (i: number) => m.glass(near ? 0x1c3a40 : 0x21424a, 0.5, 0.4, 40 + i, { spandrel: 0.22, joints: 1 }), top = ROOF - 1.4
  // fields of glass between slots and blank strips, as shares of each wall
  const fields: [number, number][][] = [[[0, 0.5], [0.58, 1]], [[0, 0.352], [0.39, 1]], [[0, 0.39], [0.75, 1]], [[0, 1]]]
  S.forEach((s, i) => s.in(() => {
    for (const [a, b] of fields[i]) { glass(i); s.g(a * s.L, b * s.L, a * s.L, b * s.L, FOOT, top, 0, 0, FOOT, PH, PW); if (near) { m.look({ col: LINE, rough: 0.35, metal: 0.35, age: 0.2 }); for (let k = 0; k <= FLOORS; k++) s.q(a * s.L, b * s.L, y(k) - 0.16, y(k) + 0.16, 0.07); m.look({ col: 0xb9c4c4, rough: 0.4, glow: 0.3, age: 0.2 }); for (let k = 0; k < FLOORS; k++) for (let u = a * s.L + 5; u < b * s.L - 2; u += 9) if (rnd(k * 3.7 + u + i * 11) < 0.36) s.q(u, u + 1.1, y(k) + 1.5, y(k) + 3, 0.05) } }
    const slot = (a: number, b: number, d: number) => { m.glass(0x10181b, 0.4, 0.15, 49, { spandrel: 0.35 }); s.g(a, b, a, b, FOOT, top, -d, -d, FOOT, PH, PW); s.r(a, 0, -d, FOOT, top, 1, 2, FLOORS); s.r(b, 0, -d, FOOT, top, -1, 2, FLOORS); m.look(LEDGE); if (near) { s.box(a - 0.16, a + 0.16, FOOT, top, -0.1, 0.4, 'b'); s.box(b - 0.16, b + 0.16, FOOT, top, -0.1, 0.4, 'b') } }
    const blank = (a: number, b: number, top = ROOF - 1.4) => { m.look({ tex: TEX.acp_panel, col: 0xb4b8b8, rough: 0.5, age: 0.4 }); s.box(a, b, FOOT, top, 0, 0.3, 'bn') }
    if (i === 0) { slot(0.5 * s.L, 0.58 * s.L, 2.2); if (near) { m.look({ col: 0x7f8d8f, rough: 0.5 }); for (let k = 0; k < FLOORS; k++) for (const h of [0.3]) s.box(0.5 * s.L + 0.4, 0.58 * s.L - 0.4, y(k) + h, y(k) + h + 0.12, -1.4, -0.6, '') } ledge(s, 0.3, 0.5 * s.L - 0.6, HIGH, near); ledge(s, 0.58 * s.L + 0.6, s.L + 0.4, LOW, near) }
    if (i === 1) { slot(0.352 * s.L, 0.39 * s.L, 1.2); blank(0.576 * s.L, 0.755 * s.L); ledge(s, 0, 0.352 * s.L, LOW, near); m.look(LEDGE); s.box(0.352 * s.L, 0.39 * s.L, EAST[0] - 0.3, EAST[1] + 0.3, 0, 0.7, 'n'); ledge(s, 0.39 * s.L, s.L + 0.4, EAST, near); if (near) { for (const [a, b] of SHORT) { m.look(LEDGE); s.box(0.446 * s.L, 0.879 * s.L, a - 0.18, a + 0.18, 0, 0.7, 'n'); m.look({ ...LEDGE, col: 0x9aa2a1, glow: 0.2 }); s.box(0.446 * s.L, 0.879 * s.L, b - 0.12, b + 0.12, 0, 0.5, 'n') } } }
    if (i === 2) { blank(0.39 * s.L, 0.75 * s.L); ledge(s, 0, 0.39 * s.L, EAST, near) }
    if (i === 3) { const [o, n] = TURN, [a, b] = HIGH, [c, d] = SUNK, W = s.L + 0.4, D = near ? 0.6 : 0.5; m.glass(0x2b5049, 0.42, 0.6, 78, { spandrel: 0.1 }); s.g(o, s.L, o, s.L, a, b, 0.12, 0.12, a, b - a, PW); s.g(o, n, o, n, d, a, 0.12, 0.12, FOOT, PH, PW); s.g(0, n, 0, n, c, d, 0.12, 0.12, c, d - c, PW)
      m.look(LEDGE); for (const [p, q, h] of [[o, W, b], [n, W, a], [0, o, d], [0, n, c]] as const) near ? s.box(p - 0.2, q + (q > n ? 0 : 0.2), h - 0.2, h + 0.2, 0, D, 'n') : s.q(p, q, h - 0.25, h + 0.25, D); for (const [u, p, q] of [[o, d + 0.2, b - 0.2], [n, c + 0.2, a - 0.2]] as const) near ? s.box(u - 0.2, u + 0.2, p, q, 0, D, 'nbt') : s.q(u - 0.25, u + 0.25, p, q, D) }
    m.look({ col: 0x14191b, rough: 0.4, age: 0.2 }); s.q(0, s.L, top, ROOF, 0.02); m.look({ col: 0xe9ebe8, rough: 0.5, age: 0.35 }); if (!near) s.q(0, s.L, ROOF - 0.45, ROOF, 0.4); if (near) { s.box(-0.3, s.L + 0.3, ROOF - 0.45, ROOF, -0.4, 0.45, ''); s.m.quad([s.L, top, -0.4], [0, top, -0.4], [0, ROOF, -0.4], [s.L, ROOF, -0.4]) }
  }))
  m.look({ tex: TEX.concrete, col: 0xc6c5bf, rough: 0.9, age: 0.55 }).cap(PAL, ROOF - 0.9)
}
export function roof(m: Mesher, near: boolean) {
  const [s] = pal(m), Y = ROOF - 0.9; s.in(() => {
    m.look({ tex: TEX.plaster_clean, col: 0xe6e6e0, rough: 0.8, age: 0.45 }); m.box(16, Y, -26, 14, 4.2, 17); m.box(44, Y, -30, 13, 4.2, 15)
    m.look({ col: 0x1a2430, rough: 0.22, metal: 0.25 }); for (const [x, z] of [[16, -26], [44, -30]]) for (let i = 0; i < (near ? 5 : 1); i++) { const w = 5.6, d = near ? 2.4 : 14, a = near ? z - 7 + i * 3 : z - 7; m.quad([x - w, Y + 4.4, a + d], [x + w, Y + 4.4, a + d], [x + w, Y + (near ? 5.1 : 4.4), a], [x - w, Y + (near ? 5.1 : 4.4), a]) }
    // steel and glass cage near the east corner, 8 m high
    m.look({ col: 0x8c979b, rough: 0.4, metal: 0.4 }); const X0 = 40, X1 = 58, Z0 = -74, Z1 = -50; if (!near) { m.box(49, Y, -62, 18, 7.6, 24); return }
    m.look({ tex: PATTERN.mesh, pitch: 1.2, fill: 0.14, col: 0x99a3a6, rough: 0.45 }, BUCKET.CUT); m.quad([X0, Y, Z1], [X1, Y, Z1], [X1, Y + 8, Z1], [X0, Y + 8, Z1]).quad([X1, Y, Z1], [X1, Y, Z0], [X1, Y + 8, Z0], [X1, Y + 8, Z1]).quad([X0, Y, Z0], [X0, Y, Z1], [X0, Y + 8, Z1], [X0, Y + 8, Z0]).quad([X1, Y, Z0], [X0, Y, Z0], [X0, Y + 8, Z0], [X1, Y + 8, Z0])
    m.look({ col: 0xaab2b4, rough: 0.4, metal: 0.4 }); for (let i = 0; i < 5; i++) { const x = X0 + i * 4.5; for (const z of [Z0, Z1]) m.box(x, Y, z, 0.3, 8, 0.3); m.box(x, Y + 7.8, (Z0 + Z1) / 2, 0.3, 0.3, Z1 - Z0, '') } for (const z of [Z0, Z1]) m.box((X0 + X1) / 2, Y + 7.8, z, X1 - X0, 0.3, 0.3, '')
    for (let i = 0; i < 12; i++) { m.look({ tex: i % 3 ? TEX.galvanised : TEX.plaster_clean, col: i % 2 ? 0xc6c9c8 : 0x7f8f86, rough: 0.6, age: 0.5 }); m.box(5 + (i % 3) * 5.4, Y, -44 - Math.floor(i / 3) * 7 , 3.6, 1.6 + rnd(i) * 1.8, 4.4) }
    m.look({ col: 0x1d1f22, rough: 0.6 }); for (const x of [30, 34, 38]) m.lathe(x, Y, -12, [[1.3, 0], [1.3, 1.9], [0.4, 2.2], [0.01, 2.25]], 10); m.look({ tex: TEX.lawn, col: 0x55703c, rough: 0.95 }).box(30, Y, -5, 40, 0.5, 2.2)
    // dark sign board at the notch of the south corner; its letters cannot be read in the pictures, so it stays blank
    m.look({ col: 0x20272b, rough: 0.5 }).box(s.L - 7.5, Y + 0.6, -1.4, 11, 3.6, 0.3, '')
  })
}
/** Stone storey, glass recess at the west corner towards the lane, garage gates on the south-east. */
export function foot(m: Mesher, ctx: Ctx, near: boolean) {
  pal(m).forEach((s, i) => s.in(() => {
    const lo = Math.min(gy(ctx, s.at(0, 1)), gy(ctx, s.at(s.L, 1))) - 1.5, gl = i === 0 ? [0, 24] : i === 3 ? [s.L - 26, s.L] : [0, 0]; m.look({ tex: TEX.granite_clad, col: 0xd3d0c6, rough: 0.6, age: 0.35 })
    for (const [a, b] of i === 0 ? [[24, s.L]] : i === 3 ? [[0, s.L - 26]] : [[0, s.L]]) s.q(a, b, lo, FOOT, 0); if (gl[1]) { m.glass(PANE.darkGreen[0], 0.35, 0.95, 60, { rooms: 3, spandrel: 0.1, joints: 2 }); s.q(gl[0], gl[1], lo, FOOT - 0.9, -2.6, -2.6, 0, 0, 12, 1); m.look({ tex: TEX.granite_clad, col: 0xd3d0c6, rough: 0.6 }); s.q(gl[0], gl[1], FOOT - 0.9, FOOT, 0); s.r(i === 0 ? 24 : s.L - 26, 0, -2.6, lo, FOOT, i === 0 ? -1 : 1); m.look({ col: 0xf4ead2, glow: 0.5, rough: 0.6 }); s.deck(gl[0], gl[1], -2.6, 0, FOOT - 0.9, false) }
    if (!near) return
    m.look({ col: 0xe9ebe8, rough: 0.5, age: 0.3 }); s.box(-0.3, s.L + 0.3, FOOT - 0.35, FOOT + 0.1, 0, 0.6, 'n')
    for (let u = i === 0 ? 27 : i === 3 ? s.L - 30 : 4; i === 3 ? u > 3 : u < s.L - 3; u += i === 3 ? -7 : 7) { const g = gy(ctx, s.at(u, 1)), door = i === 1 && u > 40, head = Math.min(FOOT - 1, g + (FOOT - g > 7.5 ? 6.2 : 4.2)); m.look({ tex: door ? TEX.shutter : 0, col: door ? 0x8b9396 : 0x232b2e, rough: 0.5, age: 0.2 }); s.q(u - 2, u + 2, door ? g - 0.1 : g + 1.4, head, 0.04); m.look({ col: 0x8f8a7c, rough: 0.6 }); s.box(u - 2.2, u + 2.2, head, head + 0.2, 0, 0.16, 'n') }
    if (gl[1]) { m.look({ tex: TEX.granite_clad, col: 0x8f8b82, rough: 0.5 }); for (let u = gl[0] + 0.7; u <= gl[1]; u += 7.7) s.box(u - 0.55, u + 0.55, lo, FOOT - 0.9, -1.2, -0.1, 'bt') }
  }))
}
