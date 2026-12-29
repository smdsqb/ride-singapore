import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { block, concrete, face, fine, foot, glass, ground, hotel, METAL, slate, slats, tile, YP, YS } from './frame'
import { EN, ES, WN, WS } from './tower'
/** Slate podium with two framed glass boxes to the road and a long one to the garden. Bays counted: 12 (north box, pictures and frame 3058882/392), 19 (south box: 17 seen, 2 behind the bend a guess), 20 (garden, picture 29). */
export interface Box { s: 'E' | 'W'; u0: number; u1: number; /** wall behind and front */ back: number; front: number; y0: number; y1: number; n: number }
export const FE = 0.9, /** front of the slate block at the step */ FS = 11, FW = -23.6 // wall lines (o)
export const BOX_N: Box = { s: 'E', u0: 15.7, u1: 44.4, back: FE, front: 5.6, y0: 35.5, y1: 49.6, n: 12 }, BOX_S: Box = { s: 'E', u0: 62, u1: 105, back: FS, front: 13.9, y0: 35.3, y1: 49.7, n: 19 }, BOX_W: Box = { s: 'W', u0: 4, u1: 51.8, back: FW, front: -27.7, y0: 41.6, y1: 49, n: 20 }
/** Light panel frame, white upright fins half a metre deep, glass behind them. */
export function box(m: Mesher, b: Box, seed: number) {
  const E = b.s === 'E', d = E ? 1 : -1, lo = Math.min(b.back, b.front), hi = Math.max(b.back, b.front), g = b.front - d * 0.6, W = 0.45, open = E ? 'W' : 'E'
  tile(m, 0xbabdbf); block(m, b.u0, b.u1, lo, hi, b.y1 - 0.5, b.y1, open); block(m, b.u0, b.u1, lo, hi, b.y0, b.y0 + 0.4, open); block(m, b.u0, b.u0 + W, lo, hi, b.y0 + 0.4, b.y1 - 0.5, open + 'tb'); block(m, b.u1 - W, b.u1, lo, hi, b.y0 + 0.4, b.y1 - 0.5, open + 'tb')
  const w = (b.u1 - b.u0 - 2 * W) / b.n; glass(m, b.s, b.u0 + W, b.u1 - W, b.y0 + 0.4, b.y1 - 0.5, g, seed, { pw: w / 2, fh: (b.y1 - b.y0) / 4, base: b.y0, rooms: ROOMS.lobby, lit: 0.8, spandrel: 0.1, tint: 0x2a3a44, mirror: 0.5 })
  m.look({ tex: 23, col: METAL, rough: 0.45, age: 0.4 }); for (let i = 1; i < b.n; i++) { const u = b.u0 + W + i * w; if (fine()) block(m, u - 0.05, u + 0.05, Math.min(g, b.front), Math.max(g, b.front), b.y0 + 0.4, b.y1 - 0.5, open + 'tb'); else face(m, b.s, u - 0.06, u + 0.06, b.y0 + 0.4, b.y1 - 0.5, b.front) }
}
/** North foot: the slate block under the overhang, open at the very bottom, a narrow deck in front of the lowest guest floor, a dark glass strip, the slate fin and the parapet wall of the road front. */
export const foot1 = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const y = foot(ctx, 0, 50, -20, 12); slate(m); face(m, 'N', -20.5, -3, 37, YS, 4.5); face(m, 'E', 4.5, 8.6, y, YS - 1, -3); concrete(m, 0x4a4d50).quad([-6.5, 37, -3], [-6.5, 37, FW], [-4.5, 37, FW], [-4.5, 37, -3])
  glass(m, 'N', -20.5, -3, y, 37, 6.5, 61, { rooms: ROOMS.lobby, lit: 0.8, spandrel: 0, fh: 4, base: y, tint: 0x1c262c }); glass(m, 'E', 8.6, 9.4, y, YP, -3, 62, { rooms: ROOMS.dark, spandrel: 0 })
  slate(m); block(m, 9.4, 9.9, -3, FE, y, YP, 'Sb'); face(m, 'E', 9.9, 44.4, y, YP, FE); slate(m, 0x5a5f64); block(m, 9.9, 44.4, EN, FE, YP - 0.5, YP, 'WEb'); concrete(m); block(m, 0.6, 9.4, -3, 0, YS - 1.5, YS - 0.4, 'NS'); m.look({ col: 0x565b5e, rough: 0.6 }); block(m, 0.6, 9.4, -0.14, 0, YS - 0.4, YS + 0.5, 'NSb')
  if (fine()) { slats(m, 0x777b7e, 0.24, 0.55, true); face(m, 'E', 4.7, 8.2, 42.6, YS - 1.8, -2.94) }
})
/** The slate block at the step: four tall slits, a dark glass bay beside the south box, planted terrace on top behind a white coping. */
export const foot2 = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const y = foot(ctx, 44, 105, 8, 16), A = 44.4, C = 104, s0 = 35, s1 = 47; slate(m); face(m, 'N', FE, FS, y, YP, A); face(m, 'E', A, 51.2, y, YP, FS); face(m, 'E', 54.96, 58, y, YP, FS); face(m, 'E', 51.2, 54.96, y, s0, FS); face(m, 'E', 51.2, 54.96, s1, YP, FS)
  for (let i = 0; i < 4; i++) { const a = 51.2 + i * 1.1; m.look({ col: 0x101418, rough: 0.5 }); face(m, 'E', a - 0.25, a + 0.71, s0 - 0.2, s1 + 0.2, FS - 0.22); if (i < 3) { slate(m); face(m, 'E', a + 0.46, a + 1.1, s0, s1, FS) } }
  glass(m, 'E', 58, 62, y, 49, FS - 0.6, 63, { rooms: ROOMS.lobby, spandrel: 0.1, lit: 0.7, fh: 4.2, base: y }); slate(m); face(m, 'E', 58, 62, 49, YP, FS); face(m, 'S', FS - 0.6, FS, y, 49, 58); face(m, 'E', 62, C, y, YP, FS); face(m, 'S', -9, FS, y, YP, C)
  concrete(m, 0x6d6f6e, 0.7); const d = YP - 0.6; m.quad([-51.6, d, FS], [-A, d, FS], [-A, d, EN], [-51.6, d, EN]); m.quad([-C, d, FS], [-51.6, d, FS], [-51.6, d, ES], [-C, d, ES]); m.quad([-C, d, ES], [-100.5, d, ES], [-100.5, d, -9], [-C, d, -9])
  slate(m); block(m, A, C, FS - 0.35, FS, d, YP, 'Eb'); block(m, A, A + 0.35, FE, FS - 0.35, d, YP, 'Nb'); m.look({ col: 0xcfd0cd, rough: 0.6 }); block(m, A - 0.05, A + 0.4, FE, FS + 0.05, YP, YP + 0.13, 'b'); slate(m, 0x7a7f82); block(m, A + 0.4, C, FS - 0.4, FS + 0.05, YP, YP + 0.13, 'b'); m.look({ col: 0xcfd0cd, rough: 0.6 }); block(m, 58, 62, FS - 0.6, FS + 0.2, 34.4, 34.75, 'W')
})
export const boxN = (m: Mesher) => hotel(m, () => box(m, BOX_N, 71))
export const boxS = (m: Mesher) => hotel(m, () => box(m, BOX_S, 73))
export const boxW = (m: Mesher) => hotel(m, () => box(m, BOX_W, 79))
/** Under the north box: a ribbed light wall on the south part, the glass way in on the north part, steps and flanking walls (frame 3058882/392). Under the south box a low wall with planting. */
export const doors = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const y = foot(ctx, 15, 44, 3, 6), top = BOX_N.y0; let g = -1e9; for (const u of [15.7, 20, 25.4]) for (const o of [1, 3, 5]) g = Math.max(g, ground(ctx, u, o)); g += 0.05
  m.look({ tex: 23, col: 0xb9bbb9, rough: 0.6, age: 0.5 }); block(m, 25.4, 44.4, 4.9, 5.3, y, top, 'tb'); if (fine()) { m.look({ tex: 23, col: 0x9ea19f, rough: 0.6, age: 0.6 }); for (let u = 26.2; u < 44; u += 0.8) block(m, u, u + 0.1, 5.3, 5.4, y, top, 'Wtb') }
  glass(m, 'E', 15.7, 25.4, g, top, 2, 64, { rooms: ROOMS.lobby, lit: 0.95, spandrel: 0, fh: top - g, base: g, pw: 1.6, tint: 0x3a4a50, mirror: 0.35 }); slate(m); face(m, 'N', FE, 2, y, top, 15.7); if (!fine()) return
  concrete(m, 0x8f9190, 0.3); block(m, 15.7, 25.4, 2, 5.3, y, g, 'Wb'); const low = ground(ctx, 16, 6.6); for (let i = 1; i < 6 && g - i * 0.16 > low; i++) block(m, 15.7, 25.4, 5.3, 5.3 + i * 0.32, y, g - i * 0.16, 'Wb') // guess: steps, as many as the ground needs
  m.look({ col: 0x20262a, rough: 0.4, metal: 0.5 }); for (const u of [18.4, 20, 21.6]) block(m, u - 0.04, u + 0.04, 2, 2.08, g, g + 2.4, 'W'); block(m, 18.4, 21.6, 2, 2.1, g + 2.4, g + 2.5, 'W'); m.look({ col: 0xc7b98f, metal: 0.6, rough: 0.35 }); for (const u of [19.85, 20.15]) block(m, u - 0.02, u + 0.02, 2.1, 2.16, g + 0.8, g + 1.9, 'W')
  m.look({ col: 0xffe9c4, glow: 1, rough: 0.6 }); for (let u = 16.6; u < 25; u += 1.7) m.quad([-u - 0.12, top - 0.02, 3.4], [-u - 0.12, top - 0.02, 3.64], [-u + 0.12, top - 0.02, 3.64], [-u + 0.12, top - 0.02, 3.4])
})
/** Garden side: slate wall under the terrace, pool with its raised rim, white canopy, terrace under the south wing. */
export const POOL = { u0: 54, u1: 81.6, o0: -28, o1: -19.8, y: 48.1 }
export const garden = (m: Mesher, ctx: Ctx) => hotel(m, () => {
  const y = foot(ctx, 0, 100, -27, -19), { u0, u1, o0, o1, y: w } = POOL, f = 49; slate(m); face(m, 'W', 3.5, u0, y, YP, FW); face(m, 'N', FW, -20.5, y, YP, 3.5); face(m, 'E', 3.5, 6.5, y, YP, -20.5); face(m, 'N', -20.5, WN, YS - 0.4, YP, 4.5); face(m, 'S', FW, WN, f, YP, u0); face(m, 'E', 3.5, u0, f, YP, FW + 0.4)
  slate(m, 0x5a5f64); m.quad([-u0, YP, FW + 0.4], [-3.5, YP, FW + 0.4], [-3.5, YP, FW], [-u0, YP, FW]); concrete(m, 0x807d76, 0.6); m.quad([-u0, f, WN], [-3.5, f, WN], [-3.5, f, FW + 0.4], [-u0, f, FW + 0.4])
  slate(m, 0x565c61); block(m, u0, u1, o0, o1, 45.6, w, 'Et'); slate(m); face(m, 'W', u0, u1, y, 45.6, -25); face(m, 'S', -25, o1, y, 45.6, u1); face(m, 'N', -25, FW, y, 45.6, u0)
  slate(m, 0x7a7f82); block(m, u0, u1, o0, o0 + 0.4, w, w + 0.25, 'b'); block(m, u1 - 0.4, u1, o0 + 0.4, o1, w, w + 0.25, 'b'); block(m, u0, u0 + 0.4, o0 + 0.4, o1, w, w + 0.25, 'b'); m.glass(0x4aa3bf, 0.35, 0.6, 5, { rooms: ROOMS.empty, spandrel: 0, joints: 0 }).quad([-u1 + 0.4, w + 0.1, o1], [-u0 - 0.4, w + 0.1, o1], [-u0 - 0.4, w + 0.1, o0 + 0.4], [-u1 + 0.4, w + 0.1, o0 + 0.4])
  slate(m); block(m, u0, 104, o1, WS, y, 48, 'Etb'); m.look({ tex: 29, col: 0x7d6a55, rough: 0.85, age: 0.4 }); m.quad([-104, 48.02, WS], [-u0, 48.02, WS], [-u0, 48.02, o1], [-104, 48.02, o1])
  m.look({ tex: 23, col: 0xd6d5d0, rough: 0.6, age: 0.5 }); block(m, 56.2, 76.6, -20.9, WN, 51.3, 51.65, 'E'); block(m, 80, 99, -11.6, WS, 51.3, 51.65, 'E'); if (!fine()) return // canopies: place from picture 29, height +-1 m
  m.look({ col: 0x9b9ea0, rough: 0.5 }); for (let u = 57; u < 76; u += 4.6) block(m, u, u + 0.12, -20.7, -20.58, 48.35, 51.3, 'tb'); for (let u = 81; u < 99; u += 5.6) block(m, u, u + 0.12, -11.4, -11.28, 48, 51.3, 'tb')
  for (const [u, o] of [[79, -15], [84, -16], [90, -17.2], [96, -15.4]]) { m.look({ col: 0x5b5148 }).bar([-u, 48, o], [-u, 50.4, o], 0.04, 0.04, 5); m.look({ tex: 31, col: 0xe6c53a, rough: 0.9 }).lathe(-u, 48, o, [[1.5, 2.1], [0, 2.75]], 8) }
})
