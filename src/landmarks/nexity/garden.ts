import { BUCKET, type Mesher, PATTERN } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { gy, PAL, type Piece, Side } from './frame'
/**
 * Lane side of Gowra Palladium after the street survey of October 2026 (stations 1650 and 1700): garden wall 3 m high, cream plaster and panels of rough grey stone with a black fence on top; entrance in a grey frame with black glass;
 * red and blue sun tents on the forecourt. u counts from the north corner, z out towards the lane. guess: lengths of wall and panels, size of the entrance, number of tents.
 */
/** The wall keeps to the plot side of the lane's shoulder, which comes closer to the house towards Knowledge City Road. */
export const WALL = { u0: 26, u1: 79, z: (u: number) => u < 60 ? 15.8 - (u - 26) * 0.09 : 12.74 }, TENTS = [[6, 7.5, 0xb8332c], [11, 8, 0x2c5da8], [16.2, 7.6, 0xb8332c]] as const
export const lane = (m: Mesher) => new Side(m, PAL[2], PAL[3])
export const garden: Piece = (m, ctx) => { const s = lane(m), n = Math.round((WALL.u1 - WALL.u0) / 5.3), w = (WALL.u1 - WALL.u0) / n
  for (let i = 0; i < n; i++) { const a = WALL.u0 + i * w, b = a + w, t = new Side(m, s.at(a, WALL.z(a)), s.at(b, WALL.z(b))), L = t.L, c = L * 0.66, y0 = gy(ctx, t.A), y1 = gy(ctx, t.B), lo = Math.min(y0, y1) - 0.4, y = Math.max(y0, y1) + 2.15; t.in(() => {
    m.look({ tex: TEX.plaster_stained, col: 0xe0d8c2, rough: 0.85, age: 0.4 }); t.box(0, c, lo, y, -0.24, 0); m.look({ tex: TEX.granite_rock, col: 0x8d8b85, rough: 0.95, age: 0.3 }); t.box(c, L, lo, y - 0.05, -0.3, 0.06)
    m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.2, col: 0x1b1d1f, rough: 0.5 }, BUCKET.CUT); t.q(0, L, y, y + 0.85, -0.12); m.look({ col: 0x1b1d1f, rough: 0.5, metal: 0.3 }); t.box(0, L, y + 0.78, y + 0.85, -0.15, -0.09); t.box(0, 0.08, y - 0.05, y + 0.95, -0.17, -0.07) }) }
  s.in(() => {
  const y = gy(ctx, s.at(9.5, 1.5)); m.look({ tex: TEX.granite_clad, col: 0x7d7f80, rough: 0.5, age: 0.25 }); for (const u of [4, 14.2]) s.box(u, u + 0.8, y - 0.8, y + 5.6, 0, 1.6); s.box(4, 15, y + 4.8, y + 5.6, 0, 1.6, ''); m.look({ col: 0x6a6c6c, rough: 0.7 }); s.box(4.8, 14.2, y - 0.8, y + 0.03, 0, 1.6)
  m.glass(PANE.darkGreen[0], 0.3, 0.9, 63, { rooms: 3, spandrel: 0, joints: 2 }); s.q(4.8, 14.2, y + 0.03, y + 4.8, 0.7, 0.7, 0, 0, 6, 1); m.look({ col: 0x0f1113, rough: 0.35, metal: 0.4 }); for (const u of [4.8, 8.2, 9.45, 10.7, 14.1]) s.box(u, u + 0.1, y, y + 4.8, 0.7, 0.82); s.box(4.8, 14.2, y + 2.7, y + 2.82, 0.7, 0.82, ''); m.look({ col: 0xfff0d2, glow: 1, age: 0 }); for (const u of [6.5, 9.5, 12.5]) s.deck(u - 0.15, u + 0.15, 1, 1.3, y + 4.79, false)
  for (const [u, z, col] of TENTS) { const g = gy(ctx, s.at(u, z)); m.look({ col, rough: 0.85, age: 0.35 }).push().move(s.x(u), g, z).turn(45); m.lathe(0, 2.3, 0, [[2.2, 0], [0.9, 0.5], [0.03, 1.15]], 4).lathe(0, 2.05, 0, [[2.2, 0], [2.2, 0.26]], 4); m.pop(); m.look({ col: 0xd9dbd8, rough: 0.5, metal: 0.3 }); for (const a of [-1.5, 1.5]) for (const b of [-1.5, 1.5]) m.box(s.x(u + a), g - 0.1, z + b, 0.06, 2.45, 0.06, 'b') }
}) }
