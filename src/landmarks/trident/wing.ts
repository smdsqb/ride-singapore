import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { block, concrete, face, fine, foot, glass, ground, hotel, ribbon, slate, tile } from './frame'
/** The plain third slab south of the hotel and its west arm: glazed, never finished on top. Outline from the map (moved with the raster), levels and joints from picture 28 (+-2 m). */
export const U0 = 109.6, U1 = 202, OE = 19.6, OW = -0.9, Y0 = 50.2, YG = 76.3, YR = 82.2, YT = 83
const RAW = 0x85827c, F = 2.9
const dark = (m: Mesher, s: 'N' | 'S' | 'E' | 'W', a: number, b: number, y0: number, y1: number, at: number, seed: number) => glass(m, s, a, b, y0, y1, at, seed, { tint: 0x29343b, mirror: 0.52, lit: 0.04, rooms: ROOMS.empty, base: Y0, fh: F, pw: 1.5, spandrel: 0.24 })
/** Two open concrete storeys over the glass: slab edges, columns, dark inside. */
function raw(m: Mesher, s: 'E' | 'W' | 'S' | 'N', a: number, b: number, at: number) {
  const d = s === 'E' || s === 'S' ? -1 : 1; m.look({ col: 0x1d1c1a, rough: 0.95 }); face(m, s, a, b, YG, YR, at + d * 1.8); concrete(m, RAW, 0.95)
  const bar = (y0: number, y1: number) => { if (s === 'E' || s === 'W') block(m, a, b, Math.min(at, at + d * 1.8), Math.max(at, at + d * 1.8), y0, y1); else block(m, Math.min(at, at + d * 1.8), Math.max(at, at + d * 1.8), a, b, y0, y1) }
  bar(YG, YG + 0.6); bar(79.2, 79.7); bar(YR - 0.5, YR + 0.35); if (!fine()) return
  for (let x = a + 1; x < b; x += 6.2) for (const y of [YG + 0.6, 79.7]) if (s === 'E' || s === 'W') block(m, x, x + 0.45, Math.min(at + d * 0.2, at + d * 0.7), Math.max(at + d * 0.2, at + d * 0.7), y, y < 79 ? 79.2 : YR - 0.5, 'tb'); else block(m, Math.min(at + d * 0.2, at + d * 0.7), Math.max(at + d * 0.2, at + d * 0.7), x, x + 0.45, y, y < 79 ? 79.2 : YR - 0.5, 'tb')
}
export const slab3 = (m: Mesher) => hotel(m, () => {
  tile(m, 0xb1b3b3); block(m, U0, U0 + 1, 11.9, 21.4, 45.4, YT + 0.4); m.look({ col: 0x1b1e20, rough: 0.8 }); face(m, 'N', OW, 11.9, 45.4, YR, U0 + 3.2); concrete(m, RAW, 0.9)
  for (let k = 0; k < 7; k++) { const y = 46.6 + k * F * 2; block(m, U0 + 1.05, U0 + 3.2, OW + 0.06, 11.9, y, y + 0.55, 'SE') } if (fine()) for (const o of [OW + 0.08, 5.4]) block(m, U0 + 0.8, U0 + 1.3, o, o + 0.5, 45.4, YR, 'tb')
  dark(m, 'E', U0 + 1, U1, Y0, YG, OE, 91); raw(m, 'E', U0 + 1, U1 - 1.8, OE); dark(m, 'S', OW, OE, Y0, YG, U1, 92); raw(m, 'S', OW + 1.8, OE, U1); m.look({ col: 0x6d757a, rough: 0.6, age: 0.6 }); for (const u of [137, 161]) block(m, u, u + 1.1, OE, OE + 0.18, Y0, YG, 'Wtb')
  if (fine()) { m.look({ col: 0x59636a, rough: 0.5 }); for (let y = Y0; y < YG - 1; y += F) face(m, 'E', U0 + 1, U1, y - 0.06, y + 0.06, OE + 0.03) }
})
export const back3 = (m: Mesher) => hotel(m, () => {
  dark(m, 'W', U0 + 1, 168, 47.3, YG, OW, 93); raw(m, 'W', U0 + 1, 168, OW); tile(m, 0xb9bab7); face(m, 'W', 168, 174.5, 46, YT, OW - 0.25); face(m, 'N', OW - 0.25, OW, 46, YT, 168)
  // west arm: ribbed end wall with two dark grooves to the hotel, open slabs to the garden
  tile(m, 0x8f979c); block(m, 174.5, 175.3, -35.6, OW, 44, YT, 'S'); m.look({ col: 0x151b1f, rough: 0.5 }); for (const o of [-10.5, -6.4]) face(m, 'N', o, o + 2, 45, YT - 0.4, 174.46)
  dark(m, 'W', 175.3, 205, 47.3, YG, -35, 94); raw(m, 'W', 175.3, 205, -35); tile(m, 0x8f979c); block(m, 205, 211.4, -36.2, OW, 44, YT, 'b')
  if (fine()) { m.look({ col: 0x7b8388, rough: 0.6 }); for (let o = -35; o < -1.4; o += 1.2) if (o < -10.7 || o > -4.2) face(m, 'N', o, o + 0.14, 44, YT, 174.44); concrete(m, RAW, 0.9); for (let k = 0; k < 3; k++) block(m, 199, 205, -35.8, -34.6, 56 + k * F * 2, 56.4 + k * F * 2) }
  concrete(m, 0x7f7b73, 0.95).cap([[-U0 - 1, OE], [-U0 - 1, OW], [-174.5, OW], [-174.5, -35], [-210, -35], [-210, OW], [-U1, OW], [-U1, OE]], YR + 0.36)
})
/** Bare steel beams laid over the roof, stub columns, two stair heads. */
export const pergola = (m: Mesher) => hotel(m, () => {
  m.look({ col: 0xc3b8a8, rough: 0.7, age: 0.8 }); const y = YR + 2.9; for (let i = 0; i < 14; i++) { const u = 114 + i * 6.5; block(m, u, u + 0.3, -3, 23.5, y, y + 0.35, 'NS'); if (fine()) block(m, u - 0.05, u + 0.27, 3 + (i % 3) * 5, 3.32 + (i % 3) * 5, YR + 0.3, y, 'tb') } for (const o of [-2, 6.5, 14.8, 22.4]) block(m, 113, 200, o, o + 0.16, y + 0.35, y + 0.55, 'EW')
  concrete(m, RAW, 0.9); block(m, 150, 157, 1, 6, YR + 0.3, YR + 2.4, 'b'); block(m, 188, 197, -18, -10, YR + 0.3, YR + 3.4, 'b')
})
/** Grey podium of the third slab: ledge under the glass, stained wall with three small windows, slate block with five pale slits at the hotel end. */
export const podium3 = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const y = foot(ctx, 110, 202, 10, 27); concrete(m, 0x8f8c86, 0.95); block(m, 110, 203, OE, 22.6, 48.4, Y0 + 0.1, 'Wb'); block(m, 127, 203, 22.6, 24.4, 46.6, 47.1, 'Wb'); m.look({ tex: 18, col: 0x8f9aa0, rough: 0.9, age: 0.95 }); face(m, 'E', 110, 203, 46.6, 48.4, 22.4); face(m, 'E', 127, 203, y, 46.6, 24.2); m.look({ tex: 18, col: 0xa9a69d, rough: 0.9, age: 1 }); block(m, 127, 203, 24.2, 26, y, 42.4, 'Wb'); face(m, 'S', OW, 24.2, y, 46.6, 203)
  m.look({ col: 0x16191b, rough: 0.8 }); for (const u of [142.4, 151.5, 160.3]) face(m, 'E', u, u + 1.5, 43.2, 44.5, 24.23)
  slate(m); block(m, 109, 127, -0.5, 25.6, y, 47, 'b'); face(m, 'W', 127, 174.5, foot(ctx, 127, 174, -3, 0), 47.4, -0.5); face(m, 'W', 174.5, 211, foot(ctx, 174, 211, -36, -34), 47.4, -34.6); face(m, 'N', -34.6, OW, foot(ctx, 174, 175, -35, 0), 44, 176); face(m, 'S', -34.6, OW, foot(ctx, 210, 212, -35, 0), 47.4, 211); m.look({ col: 0xc9cac6, rough: 0.6 }); for (let i = 0; i < 5; i++) face(m, 'E', 118 + i * 1, 118.5 + i * 1, 38.5, 46.4, 25.63)
})
/** Outer line of the ramp along the metro, from the forecourt up to the roof of the low part. */
export const RAMP: readonly (readonly [number, number, number])[] = [[108, 35.6, 34.3], [118, 38, 35.2], [130, 39.8, 36.4], [142, 40.6, 37.6], [154, 40.9, 38.7], [166, 40.3, 39.7], [178, 38.8, 40.4], [190, 36.2, 40.8], [200, 33, 41], [206, 30, 41]]
/** Ramp on a curved wall of posts and stone-filled panels; its foot stands in dense trees. */
export const ramp = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  concrete(m, 0x66665f, 0.8); for (let i = 0; i + 1 < RAMP.length; i++) { const [a, b, y] = RAMP[i], [c, d, z] = RAMP[i + 1]; m.quad([-c, z, d], [-a, y, b], [-a, y, 26], [-c, z, 26]) }
  const low = (u: number, o: number) => ground(ctx, u, o) - 0.5; m.look({ tex: 16, col: 0x55554f, rough: 0.95, age: 0.8 }); ribbon(m, RAMP.map(([u, o, y]) => [u, o, low(u, o), y + 1]), 0.35); const e = RAMP[RAMP.length - 1]; face(m, 'S', 24, e[1], low(e[0], e[1]), e[2] + 1, e[0])
  m.look({ tex: 18, col: 0xbdbab0, rough: 0.8, age: 0.8 }); for (let i = 0; i + 1 < RAMP.length; i++) { const [a, b, y] = RAMP[i], [c, d, z] = RAMP[i + 1], n = fine() ? 5 : 1; for (let j = 0; j < n; j++) { const t = j / n, u = a + (c - a) * t, o = b + (d - b) * t, h = y + (z - y) * t; block(m, u - 0.14, u + 0.14, o - 0.1, o + 0.36, low(u, o), h + 1.05, 'Wb') }
    if (fine()) for (const f of [0.25, 0.5, 0.75]) { const l0 = low(a, b) + 0.5, l1 = low(c, d) + 0.5; m.bar([-a, l0 + (y + 1 - l0) * f, b + 0.24], [-c, l1 + (z + 1 - l1) * f, d + 0.24], 0.05, 0.05, 4) } }
})
/** Low square pavilion between hotel and south building: three levels of dark glass behind a lattice of crossing bars (picture 29). */
export const PAV = { u0: 121, u1: 138, o0: -21, o1: -2.6, y1: 49.4 }
export const pavilion = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const { u0, u1, o0, o1, y1 } = PAV, y = foot(ctx, u0, u1, o0, o1), g = y + 0.5; for (const [s, a, b, at] of [['W', u0, u1, o0], ['N', o0, o1, u0], ['S', o0, o1, u1]] as const) {
    glass(m, s, a, b, g, y1 - 0.6, at, 96, { tint: 0x2a363c, mirror: 0.45, rooms: ROOMS.office, base: g, fh: (y1 - g) / 3, pw: 1.6, lit: 0.2 }); const v = (x: number, h: number): readonly [number, number, number] => s === 'W' ? [-x, h, at - 0.16] : s === 'N' ? [-at + 0.16, h, x] : [-at - 0.16, h, x]
    m.look({ col: 0x9da3a5, rough: 0.55, age: 0.4 }); if (fine()) { const n = Math.round((b - a) / 1.55), w = (b - a) / n, h = (y1 - 0.6 - g) / 3; for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const x = a + i * w, z = g + r * h; m.bar(v(x, z), v(x + w, z + h), 0.05, 0.05, 3); m.bar(v(x + w, z), v(x, z + h), 0.05, 0.05, 3) } for (let r = 1; r < 3; r++) m.bar(v(a, g + r * h), v(b, g + r * h), 0.08, 0.08, 4) }
  }
  concrete(m, 0x9a968e, 0.85); block(m, u0 - 0.3, u1 + 0.3, o0 - 0.3, o1 + 0.3, y1 - 0.6, y1, 'b'); face(m, 'E', u0, u1, y, y1, o1); block(m, 125, 127, -8, -5.6, y1, y1 + 1, 'b'); slate(m); for (const [s, a, b, at] of [['W', u0, u1, o0 - 0.05], ['N', o0, o1, u0 - 0.05], ['S', o0, o1, u1 + 0.05]] as const) face(m, s, a, b, y, g + 0.4, at)
})
