import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { front } from './facade'
import { climber, PLAZA } from './foot'
import { block, face, ground, on, POSTS, rnd, RING, uo, X, Y } from './frame'
import { sans, width } from './sans'
/** Everything between the kerb and the screen of slats, from the restricted gate in the south-east to gate 1 in the north-west. */
const STONE = { tex: TEX.granite_clad, col: 0xb9ad9b, rough: 0.7, age: 0.35 }, STEP = { tex: TEX.granite_clad, col: 0xa9a093, rough: 0.65, age: 0.3 }, CAP = { col: 0x8f887d, rough: 0.65, age: 0.3 }
const DARK = { col: 0x25272a, rough: 0.5, metal: 0.3, age: 0.2 }, WHITE = { col: 0xe9e8e3, rough: 0.55, age: 0.25 }, STEEL = { col: 0xb9bcbd, rough: 0.35, metal: 0.7, age: 0.1 }
export const T1 = 31.45, T2 = 30.65, W1 = 32.3, W2 = 31.2, S0 = -9, S1 = 21, SO = 13.2, STOP = 9.7
type M = Mesher
const rail = (m: M, u0: number, u1: number, y: number, z: number, h: number, near: boolean) => {
  m.look({ tex: PATTERN.bars, pitch: 0.125, fill: 0.16, col: 0x202224, rough: 0.5 }, BUCKET.CUT); face(m, u0, u1, y, y + h, z); m.look(DARK); for (const q of near ? [y + 0.06, y + h - 0.04] : [y + h - 0.04]) block(m, u0, u1, z - 0.025, z + 0.025, q, q + 0.05, 'ew'); if (near) for (let i = 0, n = Math.round((u1 - u0) / 2.4); i <= n; i++) { const u = u0 + (u1 - u0) * i / n; block(m, u - 0.03, u + 0.03, z - 0.03, z + 0.03, y, y + h + 0.03) }
}
/** Plaza in front of the open corner: nine stone steps, their cheeks, stone planters along the top, fascia and railing at the south-east end. */
export const steps = (m: M, ctx: Ctx) => front(m, () => {
  const n = 9, r = 0.145, d = (SO - STOP) / n
  for (let i = 0; i < n; i++) { const z = SO - i * d, y = PLAZA - (n - 1 - i) * r; m.look({ ...STEP, col: 0x8b8479 }); face(m, S0, S1, i ? y - r : y - 0.9, y, z); m.look(STEP).quad([X(S1), y, z], [X(S0), y, z], [X(S0), y, z - d - 0.02], [X(S1), y, z - d - 0.02]) }
  m.look(STONE); m.quad([X(S1), 29.3, STOP], [X(S1), 29.3, SO], [X(S1), PLAZA - 8 * r, SO], [X(S1), PLAZA, STOP]) // cheek at the cabin
  // south-east end
  m.look({ ...STONE, col: 0x9b9893 }); block(m, S0 - 0.35, S0, -20.8, SO + 0.3, 29.4, PLAZA + 0.12); m.look(CAP); block(m, S0 - 0.4, S0 + 0.05, -20.8, SO + 0.35, PLAZA + 0.12, PLAZA + 0.2)
  // the same wall with its railing along the back edge of the plaza, up to the building. guess: nobody has photographed that edge
  m.look({ ...STONE, col: 0x9b9893 }); block(m, S0, 0, -21.1, -20.82, 29.4, PLAZA + 0.12); m.look(CAP); block(m, S0, 0, -21.12, -20.78, PLAZA + 0.12, PLAZA + 0.2); m.look({ tex: PATTERN.bars, pitch: 0.125, fill: 0.16, col: 0x3a3d40, rough: 0.5 }, BUCKET.CUT).quad([X(0), PLAZA + 0.2, -20.95], [X(S0), PLAZA + 0.2, -20.95], [X(S0), PLAZA + 1.25, -20.95], [X(0), PLAZA + 1.25, -20.95]); m.look(CAP)
  m.push().move(X(S0 - 0.17), 0, 0).turn(90); m.look({ tex: PATTERN.bars, pitch: 0.125, fill: 0.16, col: 0x3a3d40, rough: 0.5 }, BUCKET.CUT).quad([-20.8, PLAZA + 0.2, 0], [SO, PLAZA + 0.2, 0], [SO, PLAZA + 1.25, 0], [-20.8, PLAZA + 1.25, 0]); m.look(DARK).box((SO - 20.8) / 2, PLAZA + 1.23, 0, SO + 20.8, 0.05, 0.06, ''); m.pop()
  // planters at the top, out 9; the gap of 2 m between them holds the grey bar gate
  m.look(STONE); for (const [a, b] of [[12.8, 14.2], [S0 + 0.2, 9.7]] as const) { block(m, a, b, 8.3, 9.1, PLAZA - 0.05, PLAZA + 0.9, 'bt'); m.look({ tex: TEX.soil_red, col: 0x4a382c, rough: 0.95 }).quad([X(b), PLAZA + 0.82, 9.1], [X(a), PLAZA + 0.82, 9.1], [X(a), PLAZA + 0.82, 8.3], [X(b), PLAZA + 0.82, 8.3]); m.look(STONE) }
  m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.2, col: 0x6c7074, rough: 0.5 }, BUCKET.CUT); face(m, 9.8, 12.7, PLAZA + 0.08, PLAZA + 1.35, 8.75); m.look({ col: 0x6c7074, rough: 0.5, metal: 0.3 }); for (const y of [0.06, 1.33]) block(m, 9.8, 12.7, 8.72, 8.78, PLAZA + y, PLAZA + y + 0.05, ''); for (const u of [9.8, 12.7]) block(m, u - 0.04, u + 0.04, 8.7, 8.8, PLAZA, PLAZA + 1.42)
})
/** Guard cabin: pale stone box, flat stone roof, blue glass to the road and the side, door on the south-east side. */
function cabin(m: M, u0: number, u1: number, o: number, y: number, top: number, floor: number) {
  const d = 3.2, a = u0 + 0.5, b = u1 - 0.55, s = floor + 1.0, t = top - 0.75
  m.look(STONE); face(m, u0, u1, y, s, o); face(m, u0, u1, t, top, o); face(m, u0, a, s, t, o); face(m, b, u1, s, t, o)
  m.quad([X(u1), y, o - d], [X(u1), y, o], [X(u1), top, o], [X(u1), top, o - d]).quad([X(u0), y, o], [X(u0), y, o - d], [X(u0), top, o - d], [X(u0), top, o]).quad([X(u0), y, o - d], [X(u1), y, o - d], [X(u1), top, o - d], [X(u0), top, o - d])
  m.look({ ...CAP, col: 0xa8a092 }); block(m, u0 - 0.12, u1 + 0.12, o - d - 0.12, o + 0.12, top, top + 0.14, '')
  m.look({ col: 0x8d8578, rough: 0.7 }); m.quad([X(b), s, o], [X(a), s, o], [X(a), s, o - 0.16], [X(b), s, o - 0.16]); for (const [p, q] of [[a, 1], [b, -1]]) q > 0 ? m.quad([X(p), s, o], [X(p), s, o - 0.16], [X(p), t, o - 0.16], [X(p), t, o]) : m.quad([X(p), s, o - 0.16], [X(p), s, o], [X(p), t, o], [X(p), t, o - 0.16])
  m.glass(0x3c6d9c, 0.6, 1, Math.round(u0), { rooms: ROOMS.shop, spandrel: 0, joints: 0 }); face(m, a, b, s, t, o - 0.16, 0, 0, 1, 1)
  m.look(DARK); block(m, a, b, o - 0.18, o - 0.1, s, s + 0.06, 'n'); block(m, a, b, o - 0.18, o - 0.1, t - 0.06, t, 'n'); for (const u of [a + 0.03, (a + b) / 2, b - 0.03]) block(m, u - 0.03, u + 0.03, o - 0.18, o - 0.1, s, t, 'nbt')
  m.look({ col: 0x3a3d42, rough: 0.5 }).quad([X(u0) + 0.02, floor, o - 0.7], [X(u0) + 0.02, floor, o - 1.6], [X(u0) + 0.02, floor + 2.1, o - 1.6], [X(u0) + 0.02, floor + 2.1, o - 0.7]); m.look({ col: 0xfff0d0, glow: 1, rough: 0.5 }); block(m, (u0 + u1) / 2 - 0.3, (u0 + u1) / 2 + 0.3, o + 0.0, o + 0.12, top - 0.12, top - 0.04, 'n')
}
/** Pale box or wall with white louvres let into it. */
function louvres(m: M, u0: number, u1: number, o: number, d: number, y: number, top: number, l0: number, l1: number) {
  m.look(STONE); block(m, u0, u1, o - d, o, y, top); m.look({ ...CAP, col: 0xa8a092 }); block(m, u0 - 0.06, u1 + 0.06, o - d - 0.06, o + 0.06, top, top + 0.1, ''); m.look({ col: 0x777a7a, rough: 0.8 }); face(m, u0 + 0.35, u1 - 0.35, l0, l1, o + 0.01)
  m.look({ tex: PATTERN.slats, pitch: 0.13, fill: 0.62, col: 0xe2e2dc, rough: 0.6 }, BUCKET.CUT); face(m, u0 + 0.35, u1 - 0.35, l0, l1, o + 0.05)
}
export const boxes = (m: M, ctx: Ctx) => front(m, () => {
  const g = (u: number, o: number) => ground(ctx, u, o)
  cabin(m, 20.7, 25.2, 9.7, 29.4, Y(5.5) - 0.1, PLAZA); cabin(m, 50.4, 54.7, 9.7, 29.4, Y(5.2), g(52, 9.5) + 0.12); louvres(m, 58.3, 61.4, 9.5, 2.2, 29.4, Y(4.85), Y(1.7), Y(4.4)); louvres(m, 28, 35, 8.6, 5, 29.4, Y(4.75), Y(3.2), Y(4.35))
  // plaza edge between cabin and vent building, side of the drive, planters beside the drive
  m.look(STONE); block(m, 25.2, 28, 8.4, 9, 29.4, PLAZA + 0.75); m.look({ ...STONE, col: 0xa79d8e }); face(m, 35, 35.5, 29.4, PLAZA + 0.4, 9); m.quad([X(35.5), 29.4, 0], [X(35.5), 29.4, 9], [X(35.5), PLAZA + 0.4, 9], [X(35.5), PLAZA + 0.4, 0]); m.quad([X(35.5), PLAZA + 0.4, 9], [X(35), PLAZA + 0.4, 9], [X(35), PLAZA + 0.4, 0], [X(35.5), PLAZA + 0.4, 0]).quad([X(35), PLAZA, 9], [X(35), PLAZA, 0], [X(35), PLAZA + 0.4, 0], [X(35), PLAZA + 0.4, 9])
  for (const [a, b, o0, o1] of [[28, 35.4, 13.2, 17.6], [50.3, 56.6, 13.4, 15.8]] as const) { const y = Math.min(g(a, o1), g(b, o1)); m.look(STONE); block(m, a, b, o0, o1, y - 0.5, y + 0.42, 'bt'); m.look(CAP); for (const [p, q, r, s] of [[a, b, o0, o0 + 0.18], [a, b, o1 - 0.18, o1], [a, a + 0.18, o0, o1], [b - 0.18, b, o0, o1]]) block(m, p, q, r, s, y + 0.42, y + 0.47); m.look({ tex: TEX.soil_red, col: 0x4b382b, rough: 0.95 }).quad([X(b), y + 0.36, o1], [X(a), y + 0.36, o1], [X(a), y + 0.36, o0], [X(b), y + 0.36, o0]) }
  // higher ground beside the steps at the vent box
  m.look({ tex: TEX.footpath_tile, col: 0xa39c91, rough: 0.8 }).quad([X(62), T2, 7.9], [X(50.3), T2, 7.9], [X(50.3), T2, 0], [X(62), T2, 0]); m.look(STEP); for (let i = 0; i < 4; i++) block(m, 54.8, 58.2, 7.9, 9.3 - i * 0.35, 29.6, T2 - (3 - i) * 0.145, 'bn'); m.look(STONE); block(m, 61.4, 62, 7.6, 9.2, 29.4, W1)
})
/** Stone wall along the service lane, railing on it, terrace behind: 2 m tall to the break, then low. */
export const wall = (m: M, ctx: Ctx, near = true) => front(m, () => {
  const A = 62, B = 89, C = 174.2
  m.look(STONE); block(m, A, B, 8.7, 9, 29.2, W1, 'bn'); block(m, B, C, 8.7, 9, 29.2, W2, 'bn'); m.look(CAP); block(m, A, B, 8.62, 9.08, W1, W1 + 0.09, 'bn'); block(m, B, C, 8.62, 9.08, W2, W2 + 0.09, 'bn')
  m.look({ tex: TEX.footpath_tile, col: 0xa8a095, rough: 0.8 }).quad([X(106), T1, 8.7], [X(A), T1, 8.7], [X(A), T1, 0], [X(106), T1, 0]); m.look({ tex: TEX.lawn, col: 0x4a5a30, rough: 0.95, age: 0 }).quad([X(C), W2 - 0.06, 8.7], [X(106), W2 - 0.06, 8.7], [X(106), W2 - 0.06, 0], [X(C), W2 - 0.06, 0]); m.look(STONE).quad([X(106), W2 - 0.1, 8.7], [X(106), W2 - 0.1, 0], [X(106), T1, 0], [X(106), T1, 8.7])
  if (!near) return
  rail(m, A, B, W1 + 0.09, 8.85, 1.05, false); rail(m, B, C, W2 + 0.09, 8.85, 1.15, false)
  // joints of the slabs and small lights
  m.look({ col: 0x6f675b, rough: 0.8 }); for (let u = A + 1.2; u < C; u += 1.2) face(m, u - 0.012, u + 0.012, 29.6, u < B ? W1 : W2, 9.006); face(m, A, B, 31.35, 31.37, 9.006)
  m.look({ col: 0xffe9c4, glow: 1, rough: 0.4 }); for (let u = A + 3; u < C; u += 4.8) block(m, u - 0.12, u + 0.12, 9, 9.05, (u < B ? 31.75 : 30.85), (u < B ? 31.81 : 30.91), 'n')
})
/** Four stretched roofs on leaning white masts over the terrace. */
export const tents = (m: M) => front(m, () => {
  const R: readonly (readonly [number, number])[] = [[1, 0], [0.62, 0.2], [0.33, 0.48], [0.13, 0.82], [0.03, 1]], N = 12, E = 34.6
  for (const [u, h] of [[66, 7.8], [75.7, 8], [86.3, 8.1], [95.6, 7.9]]) {
    const cx = X(u), cz = 4.5, peak = Y(h), pt = (r: number, t: number, i: number): [number, number, number] => { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.max(Math.abs(c), Math.abs(s)), edge = (Math.min(1, Math.abs(Math.sin(2 * a))) * 0.13 + 0.87), k = r * (q * edge * r + (1 - r)); return [cx + c * k * 4.9, E + (peak - E) * t - r * r * 0.5 * Math.abs(Math.sin(2 * a)), cz + s * k * 4.1] }
    for (const side of [0, 1]) { m.look({ tex: TEX.fabric, col: side ? 0xb9a988 : 0xd8c9a6, rough: 0.8, age: 0.3, glow: side ? 0.12 : 0.04 }); for (let k = 0; k + 1 < R.length; k++) { let p = 0, q = 0; for (let i = 0; i <= N; i++) { const [a, b] = [pt(R[k][0], R[k][1], i), pt(R[k + 1][0], R[k + 1][1], i)], an = i / N * Math.PI * 2, s = side ? -1 : 1, V = m.v(a[0], a[1], a[2], Math.cos(an) * 0.7 * s, 0.8 * s, Math.sin(an) * 0.7 * s, i, k), W = m.v(b[0], b[1], b[2], Math.cos(an) * 0.8 * s, 0.6 * s, Math.sin(an) * 0.8 * s, i, k + 1); if (i) side ? m.tri(p, V, q).tri(V, W, q) : m.tri(p, q, V).tri(V, q, W); p = V; q = W } } }
    m.look(WHITE); const foot: [number, number, number] = [cx + 2.6, T1 - 0.1, 7.9], head: [number, number, number] = [cx - 0.4, Y(9.1), 4.0]; m.bar(foot, head, 0.11, 0.07, 8); m.look({ col: 0x9da1a3, rough: 0.5, metal: 0.4 }); m.bar(head, [cx, peak, cz], 0.02, 0.02, 4)
    for (const [i, x, z] of [[1.5, 1, 1], [4.5, -1, 1], [7.5, -1, -1], [10.5, 1, -1]]) { const c = pt(1, 0, i); m.bar(head, c, 0.012, 0.012, 3); m.look(WHITE).bar([c[0] + x * 0.35, T1 - 0.1, c[2] + z * 0.2], c, 0.045, 0.045, 6); m.look({ col: 0x9da1a3, rough: 0.5, metal: 0.4 }) }
  }
})
/** Gate 1: granite portal over the drive with a guard room in its right pier. */
export const portal = (m: M, ctx: Ctx, near = true) => front(m, () => {
  const o0 = 9.5, o1 = 14.5, y = ground(ctx, 186, 12), lo = y - 0.9, S = Y(7.2) + 0.7, T = Y(8.4) + 0.7, P = { tex: TEX.granite_clad, col: 0xb9b2a6, rough: 0.65, age: 0.3 }
  m.look(P); block(m, 174, 180, o0, o1, lo, S, 'bt'); block(m, 192, 194.6, o0, o1, lo, S, 'bt'); block(m, 174, 194.6, o0, o1, S, T, near ? '' : 'b'); if (!near) return
  m.look(CAP); block(m, 173.9, 194.7, o0 - 0.1, o1 + 0.1, T, T + 0.08, '')
  // black steel under the beam, lamps
  m.look({ col: 0x1c1d1f, rough: 0.6, metal: 0.3 }); for (const z of [10.4, 12, 13.6]) { block(m, 180, 192, z - 0.06, z + 0.06, S - 0.08, S, 'tew'); block(m, 180, 192, z - 0.05, z + 0.05, S - 0.62, S - 0.54, 'ew'); for (let i = 0; i < 8; i++) { const a = X(180 + i * 1.5), b = X(180.75 + i * 1.5), c = X(181.5 + i * 1.5); m.bar([a, S - 0.04, z], [b, S - 0.58, z], 0.03, 0.03, 3).bar([b, S - 0.58, z], [c, S - 0.04, z], 0.03, 0.03, 3) } }
  m.look({ col: 0xfff1d6, glow: 1, rough: 0.4 }); for (const u of [182, 184.7, 187.3, 190]) block(m, u - 0.25, u + 0.25, 11.9, 12.1, S - 0.7, S - 0.64, 't')
  // guard room: dark window to the road, door to the drive, air conditioner
  m.look({ col: 0x2a2c2f, rough: 0.5 }); face(m, 175.6, 178.2, y + 1, y + 2.4, o1 + 0.02); m.glass(0x55656e, 0.45, 1, 12, { rooms: ROOMS.shop, spandrel: 0, joints: 0 }); face(m, 175.7, 178.1, y + 1.08, y + 2.32, o1 + 0.03, 0, 0, 1, 1)
  m.look({ col: 0xdedfda, rough: 0.6, age: 0.4 }); block(m, 178.6, 179.5, o1, o1 + 0.35, y + 2.6, y + 3.25, 'n'); m.look({ col: 0x3c3e42, rough: 0.5 }).quad([X(180) - 0.02, y, 11], [X(180) - 0.02, y, 11.95], [X(180) - 0.02, y + 2.1, 11.95], [X(180) - 0.02, y + 2.1, 11])
  // joints of the slabs
  m.look({ col: 0x857e72, rough: 0.8 }); for (let k = 1; k < 8; k++) { const h = lo + 0.9 + k * 0.95; if (h < S) { face(m, 174, 180, h, h + 0.015, o1 + 0.006); face(m, 192, 194.6, h, h + 0.015, o1 + 0.006) } } for (let u = 175.2; u < 194; u += 1.2) face(m, u, u + 0.015, u > 180 && u < 192 ? S : lo + 0.9, T, o1 + 0.006)
  // open gate leaf, barrier boxes and booms, hump
  m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.55, col: 0x43474c, rough: 0.5 }, BUCKET.CUT); face(m, 187.2, 191.9, y + 0.1, y + 1.95, 9.3); m.look(DARK); for (const h of [0.08, 1.92]) block(m, 187.2, 191.9, 9.27, 9.33, y + h, y + h + 0.06, 'ew')
  for (const u of [181, 186]) { m.look({ col: 0xb92a22, rough: 0.5 }); block(m, u - 0.17, u + 0.17, 12.6, 12.95, y - 0.1, y + 1.05); const s = u < 185 ? 1 : 1; for (let i = 0; i < 9; i++) { m.look({ col: i & 1 ? 0xc8322a : 0xeeede8, rough: 0.5 }); m.bar([X(u + 0.1 * s), y + 0.95 + i * 0.42, 12.78], [X(u + 0.1 * s), y + 0.95 + (i + 1) * 0.42, 12.78], 0.035, 0.035, 5) } }
  for (let i = 0; i < 24; i++) { const u = 180.2 + i * 0.49, h = ground(ctx, u, 15.2) + 0.05; m.look({ col: i & 1 ? 0x1f1f20 : 0xe2b024, rough: 0.8 }); m.quad([X(u + 0.49), h - 0.06, 15.45], [X(u), h - 0.06, 15.45], [X(u), h, 15.2], [X(u + 0.49), h, 15.2]).quad([X(u + 0.49), h, 15.2], [X(u), h, 15.2], [X(u), h - 0.06, 14.95], [X(u + 0.49), h - 0.06, 14.95]) }
})
/** Lamp posts on the terrace. The bed between footpath and lane needs no mesh: the baked ground has soil there with the shared grass, its low green and trees are plants (data/dossier/clear/tech-park.json). */
export const strip = (m: M, ctx: Ctx) => front(m, () => {
  m.look({ col: 0x4a4d50, rough: 0.5, metal: 0.4 }); for (const u of POSTS) { m.bar([X(u), W2 - 0.2, 7.6], [X(u), W2 + 5, 7.6], 0.05, 0.035, 6); block(m, u - 0.07, u + 0.07, 7.55, 8.35, W2 + 4.95, W2 + 5.03, ''); m.look({ col: 0xfff0d2, glow: 1, rough: 0.4 }); block(m, u - 0.05, u + 0.05, 7.9, 8.3, W2 + 4.92, W2 + 4.95, 't'); m.look({ col: 0x4a4d50, rough: 0.5, metal: 0.4 }) }
})
// ---- close by ----
const bollard = (m: M, u: number, o: number, y: number) => { m.look(STEEL).lathe(X(u), y - 0.05, o, [[0.06, 0], [0.06, 0.95], [0.045, 1], [0.01, 1.01]], 9); m.look({ col: 0xc62a24, rough: 0.5 }).lathe(X(u), y + 0.68, o, [[0.0615, 0], [0.0615, 0.12]], 9) }
/** White board with a dark blue left edge. Lines from the top. */
function pylon(m: M, ctx: Ctx, u: number, o: number, h: number, lines: readonly (readonly [string, number, number])[]) {
  const y = ground(ctx, u, o), w = 1; m.look({ col: 0x55595c, rough: 0.6 }); block(m, u - 0.45, u + 0.45, o - 0.15, o + 0.15, y - 0.2, y + 0.15); m.look({ col: 0xf0f0ec, rough: 0.5, age: 0.25, glow: 0.25 }); block(m, u - w / 2, u + w / 2, o - 0.09, o + 0.09, y + 0.12, y + h, ''); m.look({ col: 0x1c3566, rough: 0.5, age: 0.2 }); block(m, u + w / 2 - 0.13, u + w / 2 + 0.012, o - 0.1, o + 0.1, y + 0.12, y + h + 0.01, '')
  let t = y + h - 0.14; for (const [s, c, col] of lines) { if (!s) { t -= c; continue } m.look({ col, rough: 0.5, age: 0.1 }); const q = Math.min(c, c * 0.8 / width(s, c)); sans(m, s, X(u) + 0.06, t - q, o + 0.094, q, 0.002, 0.16, false); t -= q * 1.6 }
}
const B = 0x1c3566, K = 0x2a2a2c, RED = 0xc2272d
const part = (f: (m: M, ctx: Ctx) => void) => (m: M, ctx: Ctx) => front(m, () => f(m, ctx))
export const boards = [part((m, ctx) => {
  // the screen behind the planters greets the guests of the day: this word was seen. guess: the second line, where the name of a visiting firm stood
  m.look({ col: 0xf4f6fa, rough: 0.4, glow: 1, age: 0 }); sans(m, 'WELCOME', X(20.75), Y(5.2), -3.905, 0.55, 0.02, 0.16, false); sans(m, 'TO BLOCK A', X(20.75), Y(4.5), -3.905, 0.28, 0.02, 0.16, false)
  pylon(m, ctx, 52.2, 14.3 + 1.8, 2.7, [['CAPITALAND', 0.1, B], ['', 0.06, 0], ['BLOCK A', 0.17, B], ['GATE 2', 0.24, RED], ['', 0.08, 0], ['VEHICLE', 0.1, K], ['ENTRY & EXIT', 0.1, K], ['BIKE ENTRY', 0.1, K], ['', 0.05, 0], ['PEDESTRIAN', 0.09, K], ['GATE 1 & GATE 3', 0.09, K]])
}), part((m, ctx) => {
  pylon(m, ctx, 22.4, 14.3, 2.6, [['CAPITALAND', 0.1, B], ['', 0.06, 0], ['BLOCK A', 0.17, B], ['GATE 3', 0.24, RED], ['', 0.1, 0], ['PEDESTRIAN', 0.1, K], ['ENTRY & EXIT', 0.1, K]])
  pylon(m, ctx, 172, 15, 2.6, [['CAPITALAND', 0.1, B], ['', 0.06, 0], ['BLOCK A', 0.17, B], ['GATE 1', 0.24, RED], ['', 0.1, 0], ['ENTRANCE', 0.13, RED]])
}), part((m, ctx) => {
  pylon(m, ctx, 154, 15, 2.5, [['BUS BAY', 0.17, B], ['FOR CAPITALAND', 0.09, B], ['', 0.08, 0], ['ENTRY', 0.1, K], ['PEDESTRIAN', 0.1, K], ['', 0.05, 0], ['DROP OFF', 0.1, K], ['CABS AUTOS', 0.09, K], ['SHUTTLE BUSES', 0.09, K]])
})]
export const things = [part((m, ctx) => {
  const g = (u: number, o: number) => ground(ctx, u, o)
  for (const u of [20.9, 18.5, 16.1, 14.5]) bollard(m, u, 9, PLAZA); { const o = [19.6, 17, 14.4, 11.8, 9.6]; [41.3, 42.9, 44.7, 45.8, 47.2].forEach((u, i) => bollard(m, u, o[i], g(u, o[i]))); m.look({ col: 0xc9c9c4, rough: 0.5 }); const U = [41.3, 42.9, 44.7, 45.8, 47.2]; for (let i = 0; i < 4; i++) { const a = [X(U[i]), g(U[i], o[i]) + 0.8, o[i]] as const, b = [X(U[i + 1]), g(U[i + 1], o[i + 1]) + 0.8, o[i + 1]] as const; for (let k = 0; k < 5; k++) { const p = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.9 * t * (1 - t), a[2] + (b[2] - a[2]) * t] as const; m.bar(p(k / 5), p(k / 5 + 0.2), 0.016, 0.016, 4) } } }
  // lamps in the risers; one bowl to a tread, its foot narrow enough to stand free of the next riser, with clipped shrubs on the south-east half of the steps
  m.look({ col: 0xfff0d2, glow: 1, rough: 0.4 }); for (let u = -6; u < 21; u += 3) for (const i of [2, 5]) block(m, u - 0.07, u + 0.07, SO - i * 0.389 - 0.02, SO - i * 0.389 + 0.012, PLAZA - (8 - i) * 0.145 - 0.095, PLAZA - (8 - i) * 0.145 - 0.05, 'n')
  for (let i = 0; i < 14; i++) { const st = [1, 4, 7][i % 3], u = -7.6 + i * 1.18, y = PLAZA - (8 - st) * 0.145, z = SO - st * 0.389 - 0.195; m.look({ col: 0x44474a, rough: 0.7, age: 0.3 }).lathe(X(u), y, z, [[0.14, 0], [0.13, 0.03], [0.15, 0.15], [0.25, 0.22], [0.32, 0.38], [0.32, 0.42], [0.28, 0.42], [0.27, 0.36], [0.01, 0.36]], 10); bush(m, X(u), y + 0.33, z, 0.28, 0.36, i + 3, 34, 0.03, [0x4a6a30, 0x5f8138, 0x37502a]) }
}), part((m, ctx) => {
  const g = (u: number, o: number) => ground(ctx, u, o)
  // white parasol with a desk before cabin 3
  { const u = 20.3, z = 10.35, y = PLAZA - 0.29; m.look(WHITE); m.bar([X(u), y - 0.2, z], [X(u), Y(4.2), z], 0.03, 0.03, 6); const t = Y(4.2), e = Y(3.75), r = 1.6, c: [number, number, number] = [X(u), t, z], q = ([[-r, r], [r, r], [r, -r], [-r, -r]] as const).map(([p, s]) => [X(u) + p, e, z + s] as [number, number, number]); m.look({ tex: TEX.fabric, col: 0xf1f0ea, rough: 0.8 }); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; m.quad(a, b, c, c).quad(b, a, c, c); m.quad([a[0], e - 0.18, a[2]], [b[0], e - 0.18, b[2]], b, a) } m.look(WHITE); block(m, 18.6, 19.7, 10.2, 10.75, PLAZA - 0.29, PLAZA + 0.72) }
  // sliding gate leaves standing open at gate 2, raised booms with their boxes
  m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.5, col: 0x3d4146, rough: 0.5 }, BUCKET.CUT); face(m, 28.4, 35.2, g(32, 13) + 0.5, g(32, 13) + 2.05, 13.0); face(m, 50.5, 57, g(53, 13) + 0.12, g(53, 13) + 1.95, 13.1); m.look(DARK); for (const [a, b, o] of [[28.4, 35.2, 13], [50.5, 57, 13.1]]) for (const h of [0.45, 1.95]) block(m, a, b, o - 0.03, o + 0.03, g(a, o) + h, g(a, o) + h + 0.06, 'ew')
  for (const u of [35.9, 43.1, 49.7]) { const y = g(u, 6); m.look({ col: 0xd9d9d3, rough: 0.5 }); block(m, u - 0.16, u + 0.16, 5.8, 6.15, y - 0.1, y + 1.05); for (let i = 0; i < 8; i++) { m.look({ col: i & 1 ? 0xc8322a : 0xeeede8, rough: 0.5 }); m.bar([X(u), y + 0.95 + i * 0.42, 6], [X(u), y + 1.37 + i * 0.42, 6], 0.035, 0.035, 5) } }
  // cones, barrier, ladder
  const cone = (u: number, o: number) => { const y = g(u, o); m.look({ col: 0xe2571e, rough: 0.6 }).lathe(X(u), y, o, [[0.19, 0], [0.19, 0.03], [0.13, 0.03], [0.03, 0.72], [0.01, 0.72]], 9); m.look({ col: 0xf0efe9, rough: 0.5 }).lathe(X(u), y + 0.36, o, [[0.084, 0], [0.066, 0.13]], 9) }
  for (const [u, o] of [[57.3, 12.8], [60.8, 13.4], [59, 18.6], [86.6, 16], [92.4, 17.4], [98.6, 15.8]]) cone(u, o)
  { const y = g(99.8, 12.6); m.look({ col: 0x2f66b1, rough: 0.5 }); for (let i = 0; i < 6; i++) { m.look({ col: i & 1 ? 0xf0efe9 : 0x2f66b1, rough: 0.5 }); block(m, 99 + i * 0.27, 99.27 + i * 0.27, 12.55, 12.6, y + 0.65, y + 0.95) } m.look({ col: 0xd6d6d0, rough: 0.5 }); for (const u of [99.1, 100.5]) for (const s of [-0.3, 0.3]) m.bar([X(u), y, 12.58 + s], [X(u), y + 1, 12.58], 0.02, 0.02, 4) }
}), part((m, ctx) => {
  const g = (u: number, o: number) => ground(ctx, u, o)
  // green and white kerb of the lane, from the break of the wall on
  for (const q of [0, 1]) { m.look({ tex: TEX.concrete, col: q ? 0xcfcfc4 : 0x3f7a55, rough: 0.85, age: 0.8 }); for (let i = q; i < 164; i += 2) { const u = 90 + i * 0.5, h = g(u + 0.25, 10.6); block(m, u, u + 0.49, 10.5, 10.68, h - 0.12, h + 0.14, 'bn') } }
  // the path lies on the ground of the map, or people would stand in it up to the ankles
  m.look({ tex: TEX.footpath_tile, col: 0x8e8b86, rough: 0.85 }); for (let i = 0; i < 9; i++) { const a = 90 + i * 9.12, b = a + 9.12; m.quad([X(b), g(b, 10.5) + 0.02, 10.5], [X(a), g(a, 10.5) + 0.02, 10.5], [X(a), g(a, 9) + 0.02, 9], [X(b), g(b, 9) + 0.02, 9]) }
})]
const mix = (a: number, b: number) => (a >> 1 & 0x7f7f7f) + (b >> 1 & 0x7f7f7f)
/** Clipped bush: an uneven body with a skin of real leaves (tinted photo) and small pointed leaves, 2 s long, breaking its outline. */
export function bush(m: M, x: number, y: number, z: number, r: number, h: number, seed: number, n: number, s: number, cols: readonly number[]) {
  const N = 11, RING = [[0.55, 0], [0.95, 0.2], [1, 0.5], [0.8, 0.8], [0.42, 0.96]], out = (p: number, t: number) => 1 + 0.07 * Math.sin(3 * p + seed) * Math.cos(5 * t + seed * 2.3) + 0.05 * Math.sin(7 * p + seed * 3.1 + 9 * t)
  m.look({ tex: TEX.leaf_litter, tri: true, col: mix(cols[0], cols[2]), rough: 0.8, age: 0 })
  const V = RING.map(([w, t], k) => Array.from({ length: N }, (_, j) => { const p = (j + (k & 1) / 2) / N * 6.283, q = w * out(p, t), c = Math.cos(p), d = Math.sin(p), up = 2 * t - 0.75 + 0.35 * Math.sin(5 * p + seed + 6 * t), l = Math.hypot(1, up); return m.v(x + c * r * q, y + h * t * (0.97 + 0.03 * q), z + d * r * q, c / l, up / l, d / l, 0, 0) })), top = m.v(x, y + h, z, 0, 1, 0, 0, 0)
  for (let k = 0; k + 1 < V.length; k++) for (let j = 0; j < N; j++) { const e = (j + 1) % N, a = V[k][j], b = V[k][e], c = V[k + 1][j], d = V[k + 1][e]; if (k & 1) m.tri(a, c, d).tri(a, d, b); else m.tri(a, c, b).tri(b, c, d) }
  for (let j = 0; j < N; j++) m.tri(V[4][j], top, V[4][(j + 1) % N])
  cols.forEach((col, q) => { m.look({ col, rough: 0.9, age: 0 }); for (let i = q; i < n; i += cols.length) { const R = (k: number) => rnd(seed * 5.7 + i * 2.31 + k * 11.7), p = R(1) * 6.283, t = 1 - 0.9 * R(2) ** 1.3, w = t > 0.5 ? Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) : 1, c = Math.cos(p), d = Math.sin(p), k = w * out(p, t) * (0.98 + 0.06 * R(3)); leaf(m, x + c * r * k, y + h * t * (0.98 + 0.05 * R(9)), z + d * r * k, c * w + R(4) - 0.5, 2 * t - 1 + 0.3 + R(5) * 0.4, d * w + R(6) - 0.5, s * (0.8 + 0.5 * R(7)), R(8) * 6.283) } })
}
function leaf(m: M, x: number, y: number, z: number, nx: number, ny: number, nz: number, s: number, th: number, w = 0.3) {
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const q = Math.hypot(nz, nx) || 1, ux = nz / q, uz = -nx / q, vx = ny * uz, vy = nz * ux - nx * uz, vz = -ny * ux, c = Math.cos(th), d = Math.sin(th), tx = ux * c + vx * d, ty = vy * d, tz = uz * c + vz * d, bx = (ny * tz - nz * ty) * w, by = (nz * tx - nx * tz) * w, bz = (nx * ty - ny * tx) * w, k = s * 0.3
  m.quad([x - tx * s, y - ty * s, z - tz * s], [x - bx * s * 2, y - by * s * 2, z - bz * s * 2], [x + tx * s + nx * k, y + ty * s + ny * k, z + tz * s + nz * k], [x + bx * s * 2, y + by * s * 2, z + bz * s * 2])
}
const PURPLE = [0x6b2f3d, 0x87404a, 0x3d2029] as const
/** Purple-red shrubs along the footpath, in the bed of gate 2 and on the edge of the terrace; desert roses at the top of the steps. The green ones between them are real plants: data/dossier/clear/tech-park.json. */
const edge = (i0: number, i1: number) => part(m => { for (let i = i0; i < i1; i++) if (i % 5 < 2) { const u = 107 + i * 1.45; bush(m, X(u), W2 - 0.1, 7.9 + (i % 2) * 0.3, 0.55, 0.7, i + 120, 45, 0.036, PURPLE) } })
export const beds = [part((m, ctx) => {
  for (let i = 0; i < 17; i++) { const u = 22.6 + i * 0.75; bush(m, X(u), ground(ctx, u, 17.9) - 0.05 + (u > 28 ? 0.2 : 0), 17.95 + (i % 2) * 0.15, 0.5, 0.75, i, 60, 0.036, PURPLE) }
}), part((m, ctx) => {
  for (let i = 0; i < 9; i += 3) { const u = 50.9 + i * 0.66; bush(m, X(u), ground(ctx, u, 14.6) + 0.3, 14.4 + (i % 2) * 0.5, 0.45, 0.75, i + 60, 60, 0.036, PURPLE) }
}), part(m => {
  for (let i = 0; i < 12; i++) { const u = -7.8 + i * 1.5; bush(m, X(u), PLAZA + 0.75, 8.7, 0.42, 0.6, i + 80, 50, 0.033, [0x567d36, 0x6f9444, 0x38552b]); if (i % 2) for (let k = 0; k < 5; k++) { m.look({ col: 0xe05f8a, rough: 0.6, age: 0 }); leaf(m, X(u) + (rnd(i + k) - 0.5) * 0.5, PLAZA + 1.29 + rnd(k * 3 + i) * 0.07, 8.7 + (rnd(i * 3 + k) - 0.5) * 0.5, rnd(k) - 0.5, 1, rnd(k + 9) - 0.5, 0.06, k, 0.5) } }
  // then the low planted edge of the terrace seen over the wall, purple and green
}), edge(0, 16), edge(16, 31), edge(31, 46)]
export { climber, on, RING, uo }
