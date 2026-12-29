// The two billboards on the tube, back to back: frames, posts, the rusty walkway under them, twelve lamps on arms over each, props at both ends.
import type { Mesher, V3 } from '../../core/mesh'
import { BOARD, LOOK, RING, type Frame } from './frame'
import { beam, face } from './tube'
type Draw = (m: Mesher, F: Frame) => void
/** Counted on the south-east board in kv3277305_145. */
export const LAMPS = 12
export const ends = (F: Frame) => [RING.s - 0.12, F.n + 0.12] as const
/** Place of a lamp head. k = 1 south-east, -1 north-west. */
export const lampAt = (F: Frame, i: number, k: number): V3 => { const [a, b] = ends(F); return [k * (BOARD.out + 1.35), BOARD.hi + 0.62, -(a + (b - a) * (i + 0.62) / LAMPS)] }
/** Average colours of the pictures, for the board before they are in and from afar. */
export const PLAIN = { 1: 0x7a3a78, [-1]: 0x8a1f3a } as Record<number, number>
export const boards: Draw = (m, F) => {
  const [a, b] = ends(F), { lo, hi, out, thick: t } = BOARD, n = 13
  for (const k of [-1, 1]) {
    const x = k * out, y = k * (out - t), q = (s: number, y: number, a: number): V3 => [s, y, -a]; m.look({ col: PLAIN[k], rough: 0.7, age: 0.6 }); face(m, q(x, lo, a), q(x, lo, b), q(x, hi, b), q(x, hi, a), [k, 0, 0])
    m.look(LOOK.black); face(m, q(x, lo - 0.24, a), q(x, lo - 0.24, b), q(x, lo, b), q(x, lo, a), [k, 0, 0]); face(m, q(x, lo - 0.24, a), q(x, lo - 0.24, b), q(y, lo - 0.24, b), q(y, lo - 0.24, a), [0, -1, 0]); face(m, q(x, hi, a), q(x, hi, b), q(y, hi, b), q(y, hi, a), [0, 1, 0]); for (const [e, d] of [[a, 1], [b, -1]] as const) face(m, q(x, lo - 0.24, e), q(y, lo - 0.24, e), q(y, hi, e), q(x, hi, e), [0, 0, d])
    // Back: frame of angles over the bare sheet.
    m.look({ col: 0x6d6f6e, rough: 0.7, metal: 0.3, age: 0.9 }); face(m, q(y, lo - 0.24, a), q(y, lo - 0.24, b), q(y, hi, b), q(y, hi, a), [-k, 0, 0]); m.look(LOOK.rust); for (let i = 0; i <= 6; i++) { const p = a + 0.1 + (b - a - 0.2) * i / 6; m.box(y - k * 0.04, lo - 0.6, -p, 0.08, hi - lo + 0.6, 0.06, 'b') } for (const h of [0.6, 2, 3.4]) m.box(y - k * 0.03, lo + h, -(a + b) / 2, 0.05, 0.05, b - a - 0.2, 'ns')
    // Under the board: rusty rail, brackets, posts down to the tube.
    m.look(LOOK.rust); m.bar(q(x + k * 0.05, lo - 0.36, a), q(x + k * 0.05, lo - 0.36, b), 0.032, 0.032, 5); m.look({ col: 0x6a5648, rough: 0.8, metal: 0.2, age: 0.9 }); for (const d of [0.25, 0.42]) m.bar(q(x + k * d, lo - 0.56, a), q(x + k * d, lo - 0.56, b), 0.02, 0.02, 4)
    for (let i = 0; i <= n; i++) { const p = a + 0.16 + (b - a - 0.32) * i / n; m.look(LOOK.fascia); m.box(x + k * 0.06, lo - 0.64, -p, 0.05, 0.62, 0.09, 'tb'); m.look(LOOK.deep); beam(m, [k * 0.1, lo - 0.58, -p], [x + k * 0.5, lo - 0.58, -p], 0.06, 0.07, false); m.box(k * 0.62, 39.5, -p - 0.14, 0.05, lo - 0.6 - 39.5, 0.05, 'tb') }
  }
  m.look(LOOK.pipe); for (const s of [-0.32, 0.32]) m.bar([s, 39.72, -a], [s, 39.72, -b], 0.055, 0.055, 6); m.look(LOOK.rust); for (let i = 0; i <= 6; i++) { const p = a + 0.16 + (b - a - 0.32) * i / 6; for (const h of [0.9, 3.9]) m.box(0, lo + h, -p, 2 * (out - t), 0.05, 0.05, 'ew') }
}
export const lamps: Draw = (m, F) => {
  for (const k of [-1, 1]) for (let i = 0; i < LAMPS; i++) { // arm from the top edge outwards, box lamp that looks back at the board
    const [x, y, z] = lampAt(F, i, k), f: V3 = [k * (BOARD.out - 0.05), BOARD.hi - 0.25, z], g: V3 = [k * (BOARD.out + 0.12), BOARD.hi + 0.12, z]; m.look(LOOK.black); m.bar(f, g, 0.024, 0.024, 4); m.bar(g, [x, y, z], 0.024, 0.02, 4)
    m.push().move(x, y - 0.03, z).roll(k * 32); m.box(0, -0.06, 0, 0.17, 0.09, 0.36, 'b'); m.look({ col: 0xf4f6ff, rough: 0.3, glow: 1 }); m.quad([-0.08, -0.06, -0.17], [0.08, -0.06, -0.17], [0.08, -0.06, 0.17], [-0.08, -0.06, 0.17]); m.pop()
  }
  // Two sloping pipes with a rung at each end, from the middle of the boards down to the roof of the landing.
  const [a, b] = ends(F); m.look(LOOK.steel); for (const [e, d] of [[a, -1], [b, 1]] as const) { for (const s of [-0.3, 0.3]) m.bar([s, BOARD.lo + 2.35, -e], [s, 39.55, -(e + d * 2.45)], 0.055, 0.055, 6); m.bar([-0.3, 41.4, -(e + d * 1.18)], [0.3, 41.4, -(e + d * 1.18)], 0.045, 0.045, 5) }
}
/** Two crows on the lamps, as in the photo of November 2020. */
export const crows: Draw = (m, F) => {
  m.look({ col: 0x24252a, rough: 0.7, age: 0 }); for (const [i, k] of [[2, 1], [3, 1], [8, -1]] as const) { const [x, y, z] = lampAt(F, i, k); m.bar([x, y + 0.1, z - 0.1], [x, y + 0.2, z + 0.06], 0.045, 0.065, 6, true); m.bar([x, y + 0.2, z + 0.05], [x, y + 0.27, z + 0.1], 0.045, 0.035, 5, true); m.bar([x, y + 0.26, z + 0.1], [x, y + 0.255, z + 0.18], 0.014, 0.004, 4); m.bar([x, y + 0.1, z - 0.1], [x, y + 0.05, z - 0.24], 0.04, 0.02, 4) }
}
export const far: Draw = (m, F) => { const [a, b] = ends(F); for (const k of [-1, 1]) { m.look({ col: PLAIN[k], rough: 0.7, age: 0.6, glow: 0.35 }); const x = k * BOARD.out; face(m, [x, BOARD.lo, -a], [x, BOARD.lo, -b], [x, BOARD.hi, -b], [x, BOARD.hi, -a], [k, 0, 0]) } m.look(LOOK.black); m.box(0, BOARD.lo - 0.24, -(a + b) / 2, 2 * BOARD.out, 0.24, b - a, 't'); m.box(0, BOARD.lo, -(a + b) / 2, 2 * BOARD.out, BOARD.hi - BOARD.lo, b - a, 'ewb'); m.box(0, 39.55, -(a + b) / 2, 0.2, 0.65, b - a, 'tb') }
