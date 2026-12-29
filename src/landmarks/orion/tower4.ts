import type { Mesher } from '../../core/mesh'
import { chiller, detail, type Draw, glass, inset, ledge, length, near, on, type P, paint, pane, pier, ring, sheet, slot, tank, wallOf } from './frame'
import { serif } from './serif'
/**
 * Wells Fargo Tower 4, DivyaSree Orion Block 8 (way/1299545984). Ground and nine parking decks, offices on floors 10 to 26: the clearance form of 2017 says so
 * and the drone panorama of August 2026 shows the same ten narrow strips and seventeen wide ones. Glass stands in five blocks; the floors between them
 * (12, 16, 20, 23) are open terraces behind a white parapet. Along the top runs an open grey frame, 3 m broad, round the white roof.
 * Heights: owner's aerial of 25 December 2026, its camera solved from mapped corners: terrace bands 92 to 94.5, 80 to 82.4, 63.8 to 66.2, 47.6 to 50, glass from 41.3, frame 116.9.
 */
const R = ring('w1299545984'), G = 0.5, L10 = 39.45, UP = 4.05, DECK = (L10 - G) / 10, ROOF = L10 + 17 * UP, TOP = 116.9, FOOT = -1.2
/** Floor height of storey k. */
export const level = (k: number) => k <= 10 ? G + DECK * k : L10 + UP * (k - 10)
export const T4 = { ring: R, ground: G, roof: ROOF, top: TOP }
/** Glass from .. to, then the terrace floor under it. */
const BLOCKS = [[24, 27.42, 23], [21, 23.05, 20], [17, 20.05, 16], [13, 16.05, 12], [10.45, 12.05, 0]] as const, Z = -0.6
const lv = (k: number) => level(Math.floor(k)) + (k % 1) * UP
/** Glass bay with its parking decks below; the slot of a terrace is open from s0 to s1, the rest of it is a white wall. */
function bay(m: Mesher, x0: number, x1: number, s0: number, s1: number, seed: number, pier1 = 0) {
  for (const [a, b, t] of BLOCKS) {
    const y0 = a % 1 ? lv(a) : level(a) + 0.3, y1 = lv(b); glass(m, 0x35586c, 0.74, 0.5, seed + a); pane(m, x0, x1, y0, y1, Z, 1.5, L10, UP)
    if (near()) { m.look({ col: 0xd5dade, rough: 0.5, metal: 0.3 }); for (let y = level(a) + UP * 0.5; y < y1 - 0.4; y += UP / 2) if (y > y0 + 0.4) sheet(m, x0, x1, y - 0.07, y + 0.07, Z + 0.09); pier(m, (x0 + x1) / 2 - 0.12, (x0 + x1) / 2 + 0.12, y0, y1, Z + 0.16, Z) }
    if (!t) continue
    const p = level(t), top = p + 2.45, sky = level(t + 1) + 0.3; paint.white(m); ledge(m, x0, x1, p + 0.2, top, -0.12, near() ? -3 : Z)
    if (near()) { sheet(m, x0, s0, top, sky, -0.3); sheet(m, s1, x1, top, sky, -0.3); m.quad([s0, sky, -3], [s1, sky, -3], [s1, sky, Z], [s0, sky, Z]); m.quad([s0, top, -0.3], [s0, top, -3], [s0, sky, -3], [s0, sky, -0.3]).quad([s1, top, -3], [s1, top, -0.3], [s1, sky, -0.3], [s1, sky, -3]).quad([x0, sky, -0.3], [s0, sky, -0.3], [s0, sky, Z], [x0, sky, Z]).quad([s1, sky, -0.3], [x1, sky, -0.3], [x1, sky, Z], [s1, sky, Z]); for (const x of [s0 + (s1 - s0) * 0.3, s0 + (s1 - s0) * 0.68]) pier(m, x - 0.4, x + 0.4, top - 1, sky, -1.3, -2.1) }
    slot(m, seed + t, 0.55); pane(m, s0, s1, top - (near() ? 0 : 0.1), sky, near() ? -3 : Z + 0.1, 3, p, UP)
  }
  decks(m, x0, x1 - pier1, seed); if (pier1) { paint.white(m); pier(m, x1 - pier1, x1, FOOT, level(9) + 2.4, -0.1, -1.9, true); paint.dark(m); sheet(m, x1 - pier1, x1 + 0.6, level(9) + 2, level(10) + 2.2, near() ? -1.84 : Z) }
  if (near()) { const y = lv(10.45); paint.white(m); m.quad([x0, y, -1.96], [x1, y, -1.96], [x1, y, Z], [x0, y, Z]) }
}
/** Ten decks: a white parapet, a dark gap above it. The gap above the last one is higher. */
function decks(m: Mesher, x0: number, x1: number, _seed: number, from = 0) { paint.dark(m); sheet(m, x0 - (near() ? 0.6 : 0), x1 + (near() ? 0.6 : 0), level(from) - 1.5, level(10) + 2.2, near() ? (x0 ? -1.9 : -1.96) : Z); paint.white(m); for (let k = from; k < 10; k++) ledge(m, x0, x1, level(k) + (k ? 0.1 : -1.5), level(k) + 2.35, -0.12, -1.9); if (near()) m.quad([x0, level(from) - 1.5, -0.12], [x0, level(from) - 1.5, -1.9], [x0, level(10) + 2.2, -1.9], [x0, level(10) + 2.2, -0.12]).quad([x1, level(from) - 1.5, -1.9], [x1, level(from) - 1.5, -0.12], [x1, level(10) + 2.2, -0.12], [x1, level(10) + 2.2, -1.9]) }
/** Grey fin; above the roof its back shows too. */
const fin = (m: Mesher, x0: number, x1: number) => { paint.grey(m); pier(m, x0, x1, FOOT, TOP, 0, -1.4); m.quad([x1, ROOF, -1.4], [x0, ROOF, -1.4], [x0, TOP, -1.4], [x1, TOP, -1.4]) }
/** Cheeks at both ends of a wall whose face lies back at B. */
const cheeks = (m: Mesher, x0: number, x1: number, y0: number, y1: number, B: number) => { if (near()) m.quad([x0, y0, 0], [x0, y0, B], [x0, y1, B], [x0, y1, 0]).quad([x1, y0, B], [x1, y0, 0], [x1, y1, 0], [x1, y1, B]) }
/** White floors of the stepped south-east side: every storey a slab edge that stands out, dark windows from a to b. */
function strips(m: Mesher, L: number, a: number, b: number, seed: number, x0 = 0) {
  const B = near() ? -0.95 : -0.25; paint.white(m); sheet(m, x0, L, level(9) + 2, ROOF, B); for (let k = 10; k < 27; k++) ledge(m, x0, L, level(k) + (k > 10 ? -0.35 : -0.9), level(k) + 1.95, 0, B); ledge(m, x0, L, ROOF - 0.4, ROOF + 4, 0, B); cheeks(m, x0, L, level(9) + 2, ROOF, B)
  slot(m, seed, 0.5); for (let k = 10; k < 27; k++) pane(m, a, b, level(k) + 1.95, level(k + 1) - 0.35, B + 0.06, 1.6, L10, UP); if (near()) { paint.metal(m); const x = (a + b) / 2; sheet(m, x - 0.09, x + 0.09, level(10) + 1.9, ROOF - 0.4, 0.02) }
}
/** Balconies with a round front on every office floor, from a to b. */
function round(m: Mesher, a: number, b: number) {
  const B = near() ? -1.7 : -0.2, w = b - a, X = [a, a + w * 0.2, b - w * 0.2, b], Z = [0, 0.95, 0.95, 0]; paint.white(m); sheet(m, a, b, level(9) + 2, ROOF, B); ledge(m, a, b, ROOF - 0.4, ROOF + 4, 0, B); cheeks(m, a, b, level(9) + 2, ROOF, B)
  for (let k = 10; k < 27; k++) { const y0 = level(k) - 0.4, y1 = level(k) + 1.15; if (!near()) { sheet(m, a, b, y0, y1, 0.2); continue } for (let i = 0; i < 3; i++) m.quad([X[i], y0, Z[i]], [X[i + 1], y0, Z[i + 1]], [X[i + 1], y1, Z[i + 1]], [X[i], y1, Z[i]]).quad([X[i], y1, Z[i]], [X[i + 1], y1, Z[i + 1]], [X[i + 1], y1, B], [X[i], y1, B]).quad([X[i], y0, B], [X[i + 1], y0, B], [X[i + 1], y0, Z[i + 1]], [X[i], y0, Z[i]]) }
  slot(m, 91, 0.3); for (let k = 10; k < 27; k++) pane(m, a + w * 0.25, b - w * 0.25, level(k) + 1.15, level(k + 1) - 0.5, B + 0.05, 1.6, L10, UP)
}
/** Grey shaft of the stairs with a small dark window on every floor. */
function shaft(m: Mesher, x0: number, x1: number) { paint.grey(m); pier(m, x0, x1, FOOT, ROOF + 4.6, 0.5, -1.2, true); if (!near()) return; m.look({ col: 0x23272b, rough: 0.5 }); for (let k = 1; k < 27; k++) sheet(m, x0 + 3.6, x0 + 4.9, level(k) + 1.5, level(k) + 2.7, 0.53) }
const face = (i: number, f: (m: Mesher, L: number) => void): Draw => m => on(m, ...wallOf(R, i), L => f(m, L))
export const northEast = face(17, (m, L) => {
  fin(m, 0, 5.6); bay(m, 5.6, 27.4, 6, 23.4, 11, 3.2); fin(m, 27.4, 44); bay(m, 44, 56.4, 49.4, 55.6, 23); fin(m, 56.4, L)
  if (near()) { m.look({ col: 0x54585d, rough: 0.6 }); sheet(m, 28.6, 29.2, FOOT, TOP - 1.4, 0.02) }
  paint.white(m); ledge(m, 5.65, 27.35, ROOF + 1.6, ROOF + 2.95, -0.3, -0.7); paint.sign(m); pier(m, 5.8, 27.2, ROOF + 2.9, TOP - 1.4, 0.05, -0.4); paint.grey(m); m.quad([27.2, ROOF, -0.7], [5.8, ROOF, -0.7], [5.8, TOP - 1.4, -0.7], [27.2, TOP - 1.4, -0.7]); if (near()) { paint.letter(m); serif(m, 'WELLS FARGO', 16.5, ROOF + 3.9, 0.12, 2.15) }
})
/** From the north corner: narrow fin, wide bay with the sign beside the corner. guess: from 40 m on, where the flyover hides it in the street frames, it repeats like the north-east wall. */
export const northWest = face(0, (m, L) => {
  fin(m, 0, 2.6); bay(m, 2.6, 40, 3.4, 37, 37); fin(m, 40, 55.2); bay(m, 55.2, L - 2.6, 58, L - 5, 51); fin(m, L - 2.6, L)
  paint.white(m); ledge(m, 2.65, 25.45, ROOF + 1.6, ROOF + 2.95, -0.3, -0.7); paint.sign(m); pier(m, 2.9, 25.5, ROOF + 2.9, TOP - 1.4, 0.05, -0.4); paint.grey(m); m.quad([25.5, ROOF, -0.7], [2.9, ROOF, -0.7], [2.9, TOP - 1.4, -0.7], [25.5, TOP - 1.4, -0.7]); if (near()) { paint.letter(m); serif(m, 'WELLS FARGO', 14.2, ROOF + 3.9, 0.12, 2.25) }
  paint.white(m); m.box(32.75, ROOF + 1.9, -0.9, 14.5, 2.7, 0.4, '')
})
/** guess: not in any picture; the narrow side seen in the plan, with one bay between grey fins as on the other walls. */
export const southWest: Draw = m => { on(m, ...wallOf(R, 4), L => { fin(m, 0, 7); bay(m, 7, L - 7, 9, L - 9, 67); fin(m, L - 7, L) }); on(m, ...wallOf(R, 2), L => fin(m, 0, L)); for (const i of [1, 3, 5]) on(m, ...wallOf(R, i), L => { paint.grey(m); sheet(m, 0, L, FOOT, TOP) }) }
/** The five teeth as the aerial shows them, from the south corner: fin and glass, round balconies, strips, stair shaft with small balconies, strips, balconies and glass. */
const deck = (m: Mesher, L: number, seed: number) => { decks(m, 0, L, seed); if (near()) { paint.white(m); for (const x of [0.4, L - 0.4]) pier(m, x - 0.35, x + 0.35, FOOT, level(9) + 2.3, -0.02, -1.6) } }
export const southEast: Draw[] = [
  face(6, (m, L) => { fin(m, 0, 5.4); bay(m, 5.4, L, 6, 6.6, 71) }), face(8, (m, L) => { round(m, 0, L); deck(m, L, 73) }), face(10, (m, L) => { strips(m, L, 0.8, L - 0.6, 79); deck(m, L, 79) }),
  face(12, (m, L) => { shaft(m, 0, 8.1); strips(m, L, 9, 12.4, 83, 8.1); decks(m, 8.1, L, 83) }), face(14, (m, L) => { strips(m, L, 0.8, L - 1.6, 89); deck(m, L, 89) }), face(16, (m, L) => { round(m, 0, 9.4); decks(m, 0, 9.4, 97); paint.grey(m); pier(m, 9.4, 10, FOOT, ROOF + 4, 0.1, -1.4); bay(m, 10, 21.4, 16, 20.6, 97); fin(m, 21.4, L) }),
  m => { for (const i of [7, 9, 11, 13, 15]) on(m, ...wallOf(R, i), L => { paint.white(m); sheet(m, 0, L, FOOT, ROOF + 4) }) },
]
/** White roof inside the open frame. */
export const roof: Draw = m => {
  const I = inset(R, 1.3), J = inset(R, 1.5); paint.roof(m); m.cap(I, ROOF); paint.white(m); m.wall([...J].reverse(), ROOF, ROOF + 1.2, true); if (near()) for (const [i, xs] of [[0, [9, 20, 31, 47, 62, 76]], [6, [12, 19]], [16, [4, 10, 16]], [4, [10, 20, 30]]] as const) on(m, ...wallOf(R, i), L => { paint.grey(m); for (const x of xs) if (x < L) m.box(x, ROOF, -1.6, 1.4, TOP - 1.1 - ROOF, 1.2, 'tb') })
  paint.grey(m); const n = R.length, B = TOP - 1.1
  for (let i = 0; i < n; i++) { if (length(R, i) < 6) continue; on(m, ...wallOf(R, i), L => m.box(L / 2, B, -1.56, L, 1.1, 3, near() ? '' : 'b')) }
  if (near()) { for (const [a, b] of [[0.2, 0.75], [0.5, 0.42], [0.78, 0.12]] as const) { const p = mix(R[17], R[0], a), q = mix(R[6], R[4], b); paint.grey(m); on(m, p, q, L => m.box(L / 2, B, 0, L, 0.9, 0.7, '')) } }
  // penthouse and plant as they lie in the two aerial views; sizes are estimates
  house(m, [-592, 1441], 36, 26, 15, 6.4); house(m, [-572, 1424], 36, 14, 9, 4.2); house(m, [-612, 1470], 36, 16, 10, 4.6)
  if (!near()) return
  for (let i = 0; i < 4; i++) chiller(m, -566 + i * -3.2, ROOF, 1441.5 + i * 4.4, 126); for (let i = 0; i < 3; i++) tank(m, -598 + i * 2.4, ROOF + 6.4, 1437 + i * 1.8, 1.05, 1.9)
  paint.metal(m); for (let i = 0; i < 8; i++) { const x = -621 + i * 0.95, z = 1483 - i * 1.3; m.bar([x, ROOF, z], [x, ROOF + 6.6, z], 0.3, 0.3, 6) }
}
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export function house(m: Mesher, c: P, turn: number, w: number, d: number, h: number, y = ROOF) { m.push().move(c[0], y, c[1]).turn(turn); paint.white(m); m.box(0, 0, 0, w, h, d); if (near()) { paint.dark(m); for (const x of [-w * 0.3, 0, w * 0.3]) { m.quad([x - 0.7, 0.1, d / 2 + 0.03], [x + 0.7, 0.1, d / 2 + 0.03], [x + 0.7, 2.2, d / 2 + 0.03], [x - 0.7, 2.2, d / 2 + 0.03]) } paint.roof(m); m.box(0, h, 0, w + 0.5, 0.3, d + 0.5, '') } m.pop() }
export const pieces: Draw[] = [northEast, northWest, southWest, ...southEast, roof]
export const far: Draw = (m, ctx) => { detail(false); try { for (const f of pieces) f(m, ctx) } finally { detail(true) } }
