import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { along, fine, on, type P, q, slab } from './frame'
import { ac, cooler, punched, room } from './kit'
/** Parking house of the Mindspace campus between Vega Block and Inorbit (picture 07): five open decks behind white parapets, a green play court with a net on the roof, a stair shaft, a closed east part with two lattice flue masts and a plant yard in front of it. */
export const RING: readonly P[] = [[303.6, 232.5], [350, 257], [351.7, 253.7], [365.7, 261.1], [378.9, 236.5], [318.4, 204.6]]
const TOP = 37.7, FH = 3.5, PAR = 1.05, WHITE = 0xd4d3cd, FOOT = 15.5, LV = [20.2, 23.7, 27.2, 30.7, 34.2, TOP]
const white = (m: Mesher) => m.look({ tex: 18, col: WHITE, rough: 0.88, age: 0.85 })
export function decks(m: Mesher) {
  for (const y of LV) { m.look({ tex: 20, col: 0x6e6b66, rough: 0.95, age: 0.8 }).cap(RING, y - 0.35, false); if (y === TOP) m.look({ tex: 20, col: 0x8b8780, rough: 0.9, age: 0.8 }); m.cap(RING, y) }
  for (let i = 0; i < RING.length; i++) { const closed = i === 2 || i === 3; on(m, RING[i], RING[(i + 1) % RING.length], L => { if (closed) return; for (const y of LV) { white(m); if (fine()) slab(m, 0, L, y - 0.45, y + PAR, -0.18, 0.12, ''); else q(m, 0, L, y - 0.45, y + PAR, 0.12) }
    m.look({ tex: 19, col: 0x8a8781, rough: 0.92, age: 1 }); q(m, 0, L, FOOT, LV[0] - 0.4, 0) }) }
}
/** Pillars, cars' lights and a core wall in the shade of the decks. */
export function inside(m: Mesher) {
  m.look({ tex: 20, col: 0x7d7a74, rough: 0.92, age: 0.6 }); const A = RING[0], B = RING[1]; for (let i = 0; i < 7; i++) for (const d of [-1.2, -11, -21, -30]) { const [x, z] = along(A, B, 3 + i * 7.7, d); m.push().move(x, FOOT, z).turn(27.8); m.box(0, 0, 0, 0.6, TOP - FOOT, 0.6, 'tb'); m.pop() }
  const [x, z] = along(A, B, 26, -16); m.push().move(x, LV[0], z).turn(27.8); m.look({ tex: 18, col: 0x9a978f, rough: 0.9, age: 0.8 }).box(0, 0, 0, 13, TOP - LV[0], 5, 'tb'); m.pop(); if (!fine()) return
  // parked cars seen over the parapets: roofs and glass only (guess: colours and places)
  const cars = [0xe8e8e6, 0x2b2e32, 0xb3b6b8, 0x7d1f24, 0xdfe0dc, 0x35506e]; for (let k = 0; k < 5; k++) for (let i = 0; i < 13; i++) { if ((i * 5 + k * 3 + i * k) % 5 < 2) continue; const [cx, cz] = along(A, B, 4 + i * 3.6, -3.6); m.push().move(cx, LV[k], cz).turn(27.8); m.look({ col: cars[(i * 5 + k * 7 + i * i % 5) % 6], rough: 0.25, metal: 0.2, age: 0.3 }).box(0, 0.35, 0, 1.75, 0.55, 4, 'b').box(0, 1.38, 0.2, 1.4, 0.06, 1.9, 'b'); m.look({ col: 0x15191c, rough: 0.15 }).box(0, 0.9, 0.2, 1.5, 0.48, 2.3, 'tb'); m.pop() }
}
/** The east part: closed grey-white wall with ledges at every deck and small windows, taller stair shaft beside it. */
export function eastPart(m: Mesher) {
  const wall = () => { white(m) }
  for (const i of [2, 3]) on(m, RING[i], RING[i + 1], L => { const n = Math.round(L / 4.6), xs = Array.from({ length: n }, (_, k) => [L * (k + 0.5) / n - 0.7, L * (k + 0.5) / n + 0.7] as P); punched(m, 0, L, FOOT, TOP + PAR, xs, LV.slice(0, 5).map(y => [y + 1.2, y + 2.4] as P), wall, { seed: 160 + i, d: 0.25 }); m.look({ tex: 18, col: 0xc4c3bd, rough: 0.88, age: 0.9 }); for (const y of LV) slab(m, 0, L, y - 0.3, y + 0.25, 0, 0.55, 'n'); if (fine()) for (let k = 0; k < 4; k++) ac(m, L * (k % n + 0.12) / n + 0.6, LV[k] + 0.4) })
  on(m, RING[0], RING[1], () => { white(m); slab(m, 24.6, 27.6, FOOT, TOP + 3.2, -3, 0.5, 'b'); if (fine()) { m.look({ col: 0x2a2f31, rough: 0.4 }); for (const y of LV) q(m, 25.6, 26.6, y + 0.9, y + 2, 0.52) } slab(m, 0, 0, 0, 0, 0, 0, 'nsewtb') })
}
/** Two square lattice masts that carry flue pipes, 11 m over the roof. */
export function masts(m: Mesher) {
  on(m, RING[0], RING[1], () => { for (const [x, z, w, top] of [[55.6, 1.6, 3.4, 49], [61.8, 0.4, 2.2, 48]] as const) {
    m.look({ col: 0x7b6a5c, rough: 0.8, metal: 0.3, age: 1 }); const h = w / 2, y0 = 17; for (const [a, b] of [[-h, -h], [h, -h], [h, h], [-h, h]]) m.bar([x + a, y0, z + b], [x + a, top, z + b], 0.11, 0.11, 4)
    for (let y = y0 + 2.6, i = 0; y < top; y += 2.6, i++) { for (const [a, b, c, d] of [[-h, -h, h, -h], [h, -h, h, h], [h, h, -h, h], [-h, h, -h, -h]]) { m.bar([x + a, y, z + b], [x + c, y, z + d], 0.06, 0.06, 3); if (fine()) m.bar([x + (i % 2 ? a : c), y - 2.6, z + (i % 2 ? b : d)], [x + (i % 2 ? c : a), y, z + (i % 2 ? d : b)], 0.045, 0.045, 3) } }
    m.look({ col: 0xb3aca0, rough: 0.55, metal: 0.5, age: 0.9 }); for (const [a, b] of w > 3 ? [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]] : [[-0.4, 0], [0.45, 0.1]]) m.bar([x + a, y0, z + b], [x + a, top + 1.2, z + b], w > 3 ? 0.42 : 0.3, w > 3 ? 0.42 : 0.3, 8) } })
}
export function court(m: Mesher) {
  const A = RING[0], B = RING[1], c = (s: number, d: number) => along(A, B, s, d), r = [c(8, -4.5), c(50, -4.5), c(50, -17), c(8, -17)]
  m.look({ tex: 31, col: 0x24573c, rough: 0.95, age: 0.5 }).cap(r, TOP + 0.06); m.look({ col: 0xe6ebe4, rough: 0.8 }); for (const [a, b] of [[r[0], r[1]], [r[2], r[3]], [c(29, -4.5), c(29, -17)], [r[1], r[2]], [r[3], r[0]]] as const) on(m, a, b, L => m.quad([0.3, TOP + 0.08, 0.35], [L - 0.3, TOP + 0.08, 0.35], [L - 0.3, TOP + 0.08, 0.23], [0.3, TOP + 0.08, 0.23]))
  for (let i = 0; i < 4; i++) on(m, r[i], r[(i + 1) % 4], L => { m.look({ tex: PATTERN.net, pitch: 0.08, fill: 0.2, col: 0x2e4a3c }, BUCKET.CUT); q(m, 0, L, TOP, TOP + 4, 0); if (!fine()) return; m.look({ col: 0x47524d, rough: 0.5, metal: 0.5 }); const n = Math.round(L / 4.2); for (let k = 0; k <= n; k++) m.bar([L * k / n, TOP, 0], [L * k / n, TOP + 4.1, 0], 0.045, 0.045, 5); m.bar([0, TOP + 4.05, 0], [L, TOP + 4.05, 0], 0.035, 0.035, 4) })
  const [x, z] = c(57, -19); room(m, x, TOP, z, 7, 3.4, 6, 0xcfcec8, 27.8); const [a, b] = c(62, -9); room(m, a, TOP, b, 5, 2.8, 4, 0xd8d7d1, 27.8); if (fine()) for (let i = 0; i < 3; i++) { const [u, v] = c(55 + i * 4.2, -26); m.push().move(u, TOP, v).turn(27.8); cooler(m, 3.4, 1.9, 1.8, 2, 0xc7cbc7); m.pop() }
}
/** Plant yard at the foot of the east part: teal boxes, pipes on trestles. */
export function yard(m: Mesher, ctx: Ctx) {
  const A = RING[2], B = RING[3], put = (s: number, d: number, f: () => void) => { const [x, z] = along(A, B, s, d); m.push().move(x, ctx.ground.base(x, z), z).turn(27.8); f(); m.pop() }
  put(3, 3, () => cooler(m, 3, 2.4, 2, 2, 0x4f9b93)); put(8, 3.2, () => cooler(m, 3, 2.4, 2, 2, 0x4f9b93)); put(13.2, 3, () => cooler(m, 2.6, 3, 2.4, 1, 0x3f8f8c)); put(8, 1.3, () => { m.look({ tex: 28, rough: 0.5, metal: 0.6, age: 0.8 }); for (const y of [2.9, 3.4]) m.bar([-7, y, 0], [7, y, 0], 0.17, 0.17, 7); m.look({ col: 0x6a6d6c, rough: 0.6, metal: 0.4 }); for (const x of [-6, -2, 2, 6]) m.box(x, 0, 0, 0.12, 2.75, 0.5, 'b') })
}
