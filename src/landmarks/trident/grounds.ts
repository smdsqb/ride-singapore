import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { block, concrete, face, fine, ground, hotel, type P, slate, slats, tile } from './frame'
/** Street edge and forecourt. Places in the hotel frame: the footpath's inner edge from the ground map, gatehouse, switch frame, sign and steps read off picture 28 with its camera solved (+-2 m). */
export const EDGE: readonly P[] = [[-3, 21.4], [0, 22], [10, 23.8], [20, 25.8], [30, 28.2], [40, 30.2], [50, 32.7], [60, 34.7], [70, 37.1], [80, 39.1], [90, 41.6], [100, 43.4], [107.8, 44.8]]
/** Openings in the wall: louvred gates (u from, to). guess: which panels are gates, and the steps' width. */
export const LOUVRE: readonly P[] = [[14, 18], [44, 48]], STEPS: P = [24, 27]
export const HOUSE = { u0: -16.6, u1: -11.6, o0: 3, o1: 7, y: 36 }, FRAME = { u: -25.2, o: 6.6 }, SIGN = { u: -4.2, o: 12.6 }, BOARD = { u: -3.6, o: 19.6 }
/** Lamps under the edge of its roof. guess */
export const HLAMPS: readonly P[] = [[-11.45, 5], [-16.75, 5], [-14.1, 7.18]]
/** Barriers across the two gate lanes: post, tip. */
export const BARS: readonly (readonly [P, P])[] = [[[-10.6, 7.6], [-5.2, 7.6]], [[-17.4, 7.4], [-22.4, 7.4]]]
export const at = (u: number) => { let i = 0; while (i < EDGE.length - 2 && EDGE[i + 1][0] < u) i++; const [a, b] = EDGE[i], [c, d] = EDGE[i + 1]; return b + (d - b) * (u - a) / (c - a) }
/** Low grey stone wall along the footpath in level pieces, coping, louvred gates, steps up through it. */
export const wall = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const cut = [...LOUVRE, STEPS].flat().sort((a, b) => a - b), us = [-3, ...cut, 107.8]
  for (let i = 0; i + 1 < us.length; i++) { const open = i % 2 === 1, n = open ? 1 : Math.max(1, Math.round((us[i + 1] - us[i]) / (fine() ? 5 : 20)))
    for (let k = 0; k < n; k++) { const a = us[i] + (us[i + 1] - us[i]) * k / n, b = us[i] + (us[i + 1] - us[i]) * (k + 1) / n, oa = at(a), ob = at(b), y0 = Math.min(ground(ctx, a, oa), ground(ctx, b, ob)) - 0.4, y1 = Math.max(ground(ctx, a, oa), ground(ctx, b, ob)) + 1.25, louvre = open && LOUVRE.some(l => l[0] === a)
      m.push().move(-a, 0, oa).turn(Math.atan2(ob - oa, a - b) * 180 / Math.PI); const w = Math.hypot(a - b, ob - oa) // x runs south, z points away from the road
      if (louvre) { if (fine()) { slats(m, 0x2c3134, 0.12, 0.72); m.quad([w, y0 + 0.45, -0.02], [0, y0 + 0.45, -0.02], [0, y1 + 0.35, -0.02], [w, y1 + 0.35, -0.02]).quad([0, y0 + 0.45, 0.02], [w, y0 + 0.45, 0.02], [w, y1 + 0.35, 0.02], [0, y1 + 0.35, 0.02]); m.look({ col: 0x2c3134, rough: 0.5 }); for (const x of [0.06, w / 2, w - 0.06]) m.box(x, y0, 0, 0.09, y1 + 0.4 - y0, 0.09, 'b') } }
      else if (!open) { m.look({ tex: 22, col: 0x96948d, rough: 0.8, age: 0.6 }); m.box(w / 2, y0, 0, w, y1 - y0, 0.32, 'b'); m.look({ tex: 22, col: 0xb3b0a8, rough: 0.7, age: 0.5 }); m.box(w / 2, y1, 0, w, 0.08, 0.42, '') }
      else if (fine()) { const g = y0 + 0.4; m.look({ tex: 22, col: 0xa3a097, rough: 0.8, age: 0.5 }); for (let s = 0; s < 4; s++) m.box(w / 2, g - 0.3, 0.3 + s * 0.35 + (4 - s) * 0.0, w, 0.3 + (s + 1) * 0.15, 0.35, 'b') }
      m.pop() } }
})
/** Bed walls: before the south box, and along the drive under the date palms. */
export const BED_S: readonly P[] = [[66.4, 14], [66.8, 18.2], [78, 18.7], [90, 19], [103, 19.4]], BED_N: readonly P[] = [[-3.2, 11.2], [4.6, 12], [11, 13.6]]
/** Low pale wall that holds the bed in front of the south box, and the dark deck between that box and the south building (picture 28; heights +-1 m). */
export const beds = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  tile(m, 0xb7b6b0); for (const P0 of [BED_S, BED_N]) for (let i = 0; i + 1 < P0.length; i++) { const [a, b] = P0[i], [c, d] = P0[i + 1], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / 6)); for (let k = 0; k < n; k++) { const u = a + (c - a) * k / n, o = b + (d - b) * k / n, y = Math.min(ground(ctx, u, o), ground(ctx, u + (c - a) / n, o + (d - b) / n)); m.push().move(-u, y - 0.4, o).turn(Math.atan2(d - b, a - c) * 180 / Math.PI); m.box(L / n / 2, 0, 0, L / n, 1.3, 0.3, 'b'); m.pop() } }
  slate(m); block(m, 103, 109, 11, 19.6, ground(ctx, 106, 19) - 1, 37.6, 'b'); slate(m, 0x7a7f82); block(m, 103, 109, 19.3, 19.7, 37.6, 38.3, 'b')
})
/** Gatehouse between the lanes: flat white roof far over a small glazed cabin. */
export const gatehouse = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const { u0, u1, o0, o1, y } = HOUSE, g = Math.min(ground(ctx, u0, o0), ground(ctx, u1, o1), ground(ctx, u0, o1), ground(ctx, u1, o0)); concrete(m, 0x8d8d88); block(m, u0, u1, o0, o1, g - 0.5, g + 0.32, 'b'); m.look({ tex: 23, col: 0xe2e2de, rough: 0.55, age: 0.4 }); block(m, u0 - 0.35, u1 + 0.35, o0 - 0.35, o1 + 0.35, y - 0.38, y)
  tile(m, 0xc4c4be); block(m, u0 + 0.5, u1 - 0.5, o0 + 0.4, o1 - 0.4, g + 0.32, g + 1.3, 'tb'); m.glass(0x24303a, 0.4, 0.8, 9, { rooms: 1, spandrel: 0, joints: 1 }); for (const [s, a, b, k] of [['N', o0 + 0.4, o1 - 0.4, u0 + 0.5], ['S', o0 + 0.4, o1 - 0.4, u1 - 0.5], ['E', u0 + 0.5, u1 - 0.5, o1 - 0.4], ['W', u0 + 0.5, u1 - 0.5, o0 + 0.4]] as const) face(m, s, a, b, g + 1.3, y - 0.38, k, 0, 0, 3, 1)
  if (!fine()) return; tile(m, 0xc4c4be); for (const u of [u0 + 0.6, u1 - 0.6]) for (const o of [o0 + 0.5, o1 - 0.5]) block(m, u - 0.14, u + 0.14, o - 0.14, o + 0.14, g + 1.3, y - 0.38, 'tb'); slate(m, 0x7a7f82); block(m, u0 + 0.2, u1 - 0.2, o1 + 0.35, o1 + 1.15, g - 0.4, g + 0.45, 'b')
  m.look({ col: 0xfff0d2, glow: 1, rough: 0.6 }); for (const [u, o] of HLAMPS) m.quad([-u - 0.15, y - 0.4, o - 0.15], [-u - 0.15, y - 0.4, o + 0.15], [-u + 0.15, y - 0.4, o + 0.15], [-u + 0.15, y - 0.4, o - 0.15])
  for (const [p, t] of BARS) { const h = ground(ctx, p[0], p[1]), s = Math.sign(t[0] - p[0]); m.look({ col: 0xd9a21d, rough: 0.5 }); block(m, p[0] - 0.17, p[0] + 0.17, p[1] - 0.17, p[1] + 0.17, h - 0.2, h + 1.05, 'b'); for (let i = 0; i < 8; i++) { const a = p[0] + s * (0.2 + i * 0.6), b = a + s * 0.6; m.look({ col: i % 2 ? 0x26282a : 0xeeeeea, rough: 0.5 }); m.bar([-a, h + 0.95 + i * 0.6 * 1.9, p[1]], [-b, h + 0.95 + (i + 1) * 0.6 * 1.9, p[1]], 0.045, 0.045, 5) } } // raised, so that the way in stays open
})
/** White steel frame with two storeys of insulators beside the gate. guess: number of insulators. */
export const switchyard = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const { u, o } = FRAME, g = ground(ctx, u, o) - 0.3; m.look({ col: 0xdedfdd, rough: 0.5, age: 0.4 }); for (const a of [-2.2, 0, 2.2]) for (const b of [-1.8, 1.8]) m.bar([-u + a, g, o + b], [-u + a, g + 7.6, o + b], 0.09, 0.08, 4); if (!fine()) return
  for (const y of [3.2, 5.4, 7.4]) { for (const b of [-1.8, 1.8]) m.bar([-u - 2.2, g + y, o + b], [-u + 2.2, g + y, o + b], 0.07, 0.07, 4); for (const a of [-2.2, 0, 2.2]) m.bar([-u + a, g + y, o - 1.8], [-u + a, g + y, o + 1.8], 0.07, 0.07, 4) }
  m.look({ col: 0x6b3324, rough: 0.35 }); for (const y of [3.3, 5.5]) for (const a of [-1.4, -0.7, 0.7, 1.4]) for (const b of [-1.8, 1.8]) m.lathe(-u + a, g + y, o + b, [[0.05, 0], [0.13, 0.1], [0.07, 0.2], [0.13, 0.32], [0.07, 0.42], [0.13, 0.54], [0.05, 0.75]], 6); m.look({ col: 0x8c9296, rough: 0.6, age: 0.5 }); block(m, u - 1.2, u + 1.2, o - 0.8, o + 0.8, g, g + 2.2, 'b')
})
/** guess: where both stand; the street frames show them, the aerial pictures do not. Tall pale stone slab with the name beside the way in, and the maroon board with the white head at the footpath. */
export const boards = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const g = ground(ctx, SIGN.u, SIGN.o) - 0.4; tile(m, 0xc9c6bc); block(m, SIGN.u - 0.22, SIGN.u + 0.22, SIGN.o - 1.1, SIGN.o + 1.1, g, g + 5.4, 'b'); const h = ground(ctx, BOARD.u, BOARD.o) - 0.3; m.look({ col: 0x6d1f2d, rough: 0.5 }); block(m, BOARD.u - 0.14, BOARD.u + 0.14, BOARD.o - 0.7, BOARD.o + 0.7, h, h + 1.9, 'b'); m.look({ col: 0xefece6, rough: 0.5, glow: 0.4 }); block(m, BOARD.u - 0.14, BOARD.u + 0.14, BOARD.o - 0.7, BOARD.o + 0.7, h + 1.9, h + 2.6, 'b')
  m.look({ col: 0x7a2430, rough: 0.5 }); for (const s of [1, -1]) { m.push().move(-BOARD.u + s * 0.145, 0, BOARD.o).turn(-90 * s); words(m, 'TRIDENT', 0, h + 2.14, 0, 0.19, { mid: true, w: 0.18, gap: 0.12 }); m.pop(); m.push().move(-SIGN.u + s * 0.225, 0, SIGN.o).turn(-90 * s); words(m, 'TRIDENT', 0, g + 4.5, 0, 0.26, { mid: true, w: 0.18, gap: 0.2 }); m.pop() }
})
/** Mouth of the way in between the footpath and the island, world metres: edge towards the garden, edge under the island's kerb. guess: dark setts with a pale stone edge; the map's soil runs out over the asphalt there in steps. */
const MOUTH: readonly (readonly [P, P])[] = [[[-392.3, -1333.1], [-392.3, -1340.2]], [[-396, -1334.2], [-396, -1340]], [[-399, -1335.1], [-399, -1340.4]], [[-403, -1336.2], [-403, -1341.3]], [[-409, -1337.4], [-409, -1342.8]]]
/** Convex piece 2 cm over the ground, cut along the 4 m squares of the height field and both their diagonals. */
function pave(m: Mesher, ctx: Ctx, poly: readonly P[], lift = 0.02) {
  const S = 4, xs = poly.map(p => p[0]), zs = poly.map(p => p[1]), cut = (r: P[], a: number, b: number, c: number) => { const o: P[] = []; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length], d = a * p[0] + b * p[1] - c, e = a * n[0] + b * n[1] - c; if (d >= 0) o.push(p); if (d > 0 && e < 0 || d < 0 && e > 0) { const t = d / (d - e); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]) } } return o }
  for (let x = Math.floor(Math.min(...xs) / S) * S; x < Math.max(...xs); x += S) for (let z = Math.floor(Math.min(...zs) / S) * S; z < Math.max(...zs); z += S) {
    const c = cut(cut(cut(cut([...poly], 1, 0, x), -1, 0, -x - S), 0, 1, z), 0, -1, -z - S); if (c.length < 3) continue
    for (const s of [1, -1]) for (const t of [1, -1]) { const r = cut(cut(c, s, s, s * (x + z + S)), t, -t, t * (x - z)); if (r.length < 3) continue; let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a += p[0] * n[1] - n[0] * p[1] }
      const v = (a > 0 ? [...r].reverse() : r).map(p => m.v(p[0], ctx.ground.base(p[0], p[1]) + lift, p[1], 0, 1, 0, p[0], p[1])); for (let i = 1; i + 1 < v.length; i++) m.tri(v[0], v[i], v[i + 1]) }
  }
}
export function mouth(m: Mesher, ctx: Ctx) { for (let i = 0; i + 1 < MOUTH.length; i++) { const [a, b] = MOUTH[i], [c, d] = MOUTH[i + 1], e = (p: P): P => [p[0], p[1] + 0.35]; m.look({ tex: 5, col: 0x77746f, rough: 0.9, age: 0.6 }); pave(m, ctx, [a, b, d, c]); m.look({ tex: 22, col: 0xb3b0a8, rough: 0.8, age: 0.5 }); pave(m, ctx, [e(a), a, c, e(c)]) } }
