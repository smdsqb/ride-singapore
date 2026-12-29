// The south-west side: long blue wall with the big name on white portal frames, outside stairs, billboard, sign over the ramp, stair tower.
// Read in the owner's aerial picture no. 19 (numbers only, about 1 m off): x = metres from the west corner v12, 86.8 m long. The columns stand on the
// 7.8 m grid of the front pillars and the window on its 1.97 m pane grid, which nobody forced, so the numbers hold.
// Really there is an upper parking deck at about y 31.6 behind the band, reached by a raised ramp in the first bay. The ground of the game has one level,
// so only a strip of that deck is drawn behind the band; the bays below it stay open, as they are.
import { type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words, wordsWidth } from '../../build/letters'
import { band } from './front'
import { LETTER } from './sides'
import { SW_DOOR } from './block'
import { C, PANE, Y, bars, face, ground, lattice, local, look, name, on, rail, sheet, type P, type Piece } from './frame'
export const SW_A: P = [-57.7, -120.5], SW_B: P = [-56.1, -33.7], SW_C: P = [-40.2, -33.9]
/** Portal columns, metres from the west corner. */
export const SW_COLS = [0.4, ...Array.from({ length: 11 }, (_, i) => 8.85 + i * 7.77)], BACK_COLS = [0.4, 8, 15.5]
/** Point of the wall line at x metres, z out of it. */
export const swAt = (x: number, z = 0): P => [SW_A[0] + 0.0184 * x - z, SW_A[1] + x + 0.0184 * z]
/** Band under the blue wall: from, to; it hangs over the open bays. */
export const SPAN = [31.2, 33.75] as const
const long = (m: Mesher, y: number, f: (L: number) => void) => local(m, y, () => on(m, SW_A, SW_B, f)), short = (m: Mesher, y: number, f: (L: number) => void) => local(m, y, () => on(m, SW_B, SW_C, f))
const W0 = 11.4, W1 = W0 + 7 * PANE, HOME = 'Home furnishings'
export const homeLine = (m: Mesher, x0: number, x1: number, y: number, d: number) => { const h = (x1 - x0) / wordsWidth(HOME, 1, 0.19, 0.13); m.look({ col: C.white, rough: 0.5, glow: 0.95, age: 0 }); words(m, HOME, (x0 + x1) / 2, y, 0.05, h, { w: 0.19, d, mid: true, gap: 0.13 }) }
const wall: Piece = (m, _c, y) => long(m, y, L => { sheet(m, true, 0, L, Y.seam, 48.35); sheet(m, true, 0, W0, Y.skirt, Y.seam); look.blue(m); face(m, W0, W1, Y.skirt, 35.4, 0, W0, Y.skirt, W1, 35.4); sheet(m, true, W1, L, Y.skirt, Y.seam); band(m, W0, W1, 35.4, Y.seam - 0.02, 7, { bars: [37.55, 39.7, 41.85], seed: 95, lit: 0.8, heavy: 3 })
  m.look({ col: C.blueCap, rough: 0.45 }); rail(m, 0, L + 0.09, 48.35, 48.5, 0.09); rail(m, 0, L, Y.seam - 0.05, Y.seam + 0.04, 0.05); rail(m, 0, L, Y.skirt - 0.08, Y.skirt + 0.06, 0.07); for (let x = 32.2; x < L; x += 11.65) m.box(x, Y.skirt, 0.012, 0.09, 48.35 - Y.skirt, 0.03, 'nbt')
  // two doors with a louvre over them, and one louvre alone
  for (const x of [25.55, 63.35, 83.95]) { m.look({ tex: TEX.shutter, col: 0xc3c9cb, rough: 0.55, metal: 0.1, age: 0.3 }); face(m, x, x + 1.85, 35.4, 40, 0.04); if (x < 80) { m.look({ col: 0xe3e6e6, rough: 0.5, age: 0.25 }); face(m, x + 0.1, x + 1.75, 35.4, 37.6, 0.06); m.look({ col: 0x3a4148, rough: 0.4 }); face(m, x + 0.9, x + 0.935, 35.4, 37.6, 0.065) } } })
const swSigns: Piece = (m, _c, y) => long(m, y, () => { LETTER(m); name(m, 35, 57.3, 42.35, 46.75, 0.06, 0.42); homeLine(m, 35.1, 57.3, 39.45, 0.16); m.look({ col: C.blueCap, rough: 0.5 }); for (const v of [43.1, 45.9]) rail(m, 35.4, 56.8, v, v + 0.07, 0.07)
  // yellow board over the ramp
  m.look({ col: C.yellow, rough: 0.5, glow: 0.35, age: 0.2 }).box(3.15, 33.9, 0.12, 4.1, 2.6, 0.22, 'n'); m.look({ col: C.white, rough: 0.5, glow: 0.4 }); face(m, 1.35, 3, 34.25, 36.15, 0.245); m.look({ col: 0x24427e, rough: 0.5 }); m.quad([1.7, 34.55, 0.25], [2.65, 34.55, 0.25], [2.65, 35.2, 0.25], [1.7, 35.2, 0.25]).quad([1.85, 35.2, 0.25], [2.45, 35.2, 0.25], [2.3, 35.75, 0.25], [2, 35.75, 0.25]); m.look({ col: 0x1d1e20, rough: 0.5 }); words(m, 'P', 4.1, 34.35, 0.24, 1.65, { w: 0.24, mid: true })
  board(m) })
const oval = (m: Mesher, x: number, y: number, z: number, rx: number, ry: number, col: number) => { m.look({ col, rough: 0.6, age: 0.05, glow: 0.25 }); const c = m.v(x, y, z, 0, 0, 1, 0, 0), id = Array.from({ length: 12 }, (_, i) => { const a = i / 6 * Math.PI, q = 0.75; return m.v(x + rx * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** q, y + ry * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** q, z, 0, 0, 1, 0, 0) }); id.forEach((a, i) => m.tri(c, a, id[(i + 1) % 12])) }
/** Billboard, 12 x 6 m: two hot dogs on white (that is what hung there); own plain drawing, prices left out. */
const board = (m: Mesher) => { m.look({ col: C.white, rough: 0.55, glow: 0.3, age: 0.15 }).box(72.6, 40.15, 0.1, 12, 6.15, 0.18, 'n'); m.look({ col: 0x8b9094, rough: 0.5 }); face(m, 72.56, 72.64, 40.5, 46, 0.2); for (const x of [69.7, 75.5]) { oval(m, x, 43.1, 0.2, 2.45, 0.95, 0xd9a25c); oval(m, x, 43.3, 0.205, 2.75, 0.5, 0x8d3a20); m.look({ col: C.yellow, rough: 0.5, glow: 0.3 }); for (let i = 0; i < 5; i++) { const a = x - 2 + i * 0.8, u = i & 1 ? -0.16 : 0.16; m.quad([a, 43.25 + u, 0.21], [a + 0.8, 43.25 - u, 0.21], [a + 0.8, 43.38 - u, 0.21], [a, 43.38 + u, 0.21]) } m.look({ col: C.yellow, rough: 0.5, glow: 0.3 }); face(m, x - 1, x + 0.6, 44.75, 45.5, 0.2) } m.look({ col: 0x1f3f8f, rough: 0.5 }); words(m, 'IKEA', 77.4, 40.5, 0.2, 0.5, { w: 0.24, mid: true }) }
/** One open bay between two columns: rail beam, sunk panel, lower beam with haunches. */
const bay = (m: Mesher, a: number, b: number) => { const z = -0.12, [lo, hi] = SPAN, h = 0.95, w = 1.35; look.concrete(m); m.look({ tex: TEX.concrete, col: 0xd0cdc3, rough: 0.85, age: 0.5 }); face(m, a, b, 33.1, hi, z); face(m, a, b, lo, 32.15, z); m.quad([a, hi, z], [b, hi, z], [b, hi, z - 0.3], [a, hi, z - 0.3]).quad([b, lo, z], [a, lo, z], [a, lo, z - 0.3], [b, lo, z - 0.3]).quad([b, lo, z - 0.3], [a, lo, z - 0.3], [a, hi, z - 0.3], [b, hi, z - 0.3])
  for (const [p, q] of [[a, a + w], [b, b - w]] as const) { const s = q > p; const A = [p, lo - h, z] as const, B = [q, lo, z] as const, T = [p, lo, z] as const, k = (v: readonly [number, number, number]) => [v[0], v[1], z - 0.3] as const; const tri = (r: readonly number[], t: readonly number[], u: readonly number[], n: number) => m.tri(m.v(r[0], r[1], r[2], 0, 0, n, r[0], r[1]), m.v(t[0], t[1], t[2], 0, 0, n, t[0], t[1]), m.v(u[0], u[1], u[2], 0, 0, n, u[0], u[1])); if (s) { tri(A, B, T, 1); tri(k(B), k(A), k(T), -1); m.quad(k(A), k(B), B, A) } else { tri(B, A, T, 1); tri(k(A), k(B), k(T), -1); m.quad(A, B, k(B), k(A)) } }
  m.look({ tex: TEX.concrete, col: 0xa3a199, rough: 0.9, age: 0.6 }); face(m, a, b, 32.15, 33.1, z - 0.1) }
const cols = (m: Mesher, xs: readonly number[], g: (x: number) => number) => { m.look({ tex: TEX.concrete, col: 0xd0cdc3, rough: 0.85, age: 0.5 }); for (const x of xs) { const lo = g(x) - 0.7; m.box(x, lo, -0.3, 0.7, Y.skirt - lo, 0.66, 'tb') } }
const portals: Piece = (m, ctx, y) => { const g = ground(ctx); long(m, y, L => { cols(m, SW_COLS, x => g(...swAt(x))); for (let i = 1; i < 11; i++) bay(m, SW_COLS[i] + 0.35, SW_COLS[i + 1] - 0.35); void L })
  short(m, y, () => { cols(m, BACK_COLS, x => g(-56 + x, -33.8)); for (const i of [0, 1]) { bay(m, BACK_COLS[i] + 0.35, BACK_COLS[i + 1] - 0.35); bars(m, 0x9ba0a1, 0.12, 0.2); const a = BACK_COLS[i], b = BACK_COLS[i + 1]; lattice(m, [a, -0.2], [b, -0.2], g(-56 + a, -33.8), g(-56 + b, -33.8), 1.5) } }) }
/** Strip of the upper parking deck behind the band, back to the first row of pillars. */
export const DECK = { x0: 9.2, x1: 86.4, deep: 7.1, y: 31.55 } as const
const deck: Piece = (m, _c, y) => long(m, y, () => { const { x0, x1, deep, y: t } = DECK, c = (x0 + x1) / 2; m.look({ tex: TEX.concrete, col: 0xa7a49b, rough: 0.9, age: 0.5, glow: 0.05 }).box(c, t - 0.35, -0.42 - deep / 2, x1 - x0, 0.35, deep, ''); m.box(c, t, -0.3 - deep, x1 - x0, 0.95, 0.18, 'b'); m.look({ col: 0xf6f4e6, glow: 0.95, age: 0 }); for (let i = 0; i < 5; i++) m.box(x0 + 7.4 + i * 15.5, t - 0.4, -3.6, 1.4, 0.07, 0.14, 't') })

/** Outside stair of steel with bar rails, like the one in the front notch. Landing on top at the x0 end (or x1 when back is set); the outer flights all run the same way, the inner ones come back. */
export function dogleg(m: Mesher, x0: number, x1: number, z0: number, z1: number, tops: readonly number[], drop: number, foot: number, back = false, last = true) {
  const l = 2.3, zm = (z0 + z1) / 2, X = (t: number) => back ? x1 - t : x0 + t, w = x1 - x0, half = drop / 2
  const slab = (a: number, b: number, za: number, zb: number, v: number) => { const p = Math.min(X(a), X(b)), q = Math.max(X(a), X(b)); look.grey(m, 1); m.box((p + q) / 2, v - 0.2, (za + zb) / 2, q - p, 0.2, zb - za, '') }, fence = (a: number, za: number, b: number, zb: number, ya: number, yb: number) => { bars(m, 0xa6a9a8, 0.12, 0.26); lattice(m, [X(a), za], [X(b), zb], ya + 0.06, yb + 0.06, 1.02); look.grey(m, 2); m.bar([X(a), ya + 1.1, za], [X(b), yb + 1.1, zb], 0.035, 0.035, 3) }
  const flight = (a: number, ya: number, b: number, yb: number, za: number, zb: number) => { let [p, u, q, v] = [X(a), ya, X(b), yb]; if (p > q) [p, u, q, v] = [q, v, p, u]; look.grey(m, 1); m.quad([p, u, zb], [q, v, zb], [q, v, za], [p, u, za]).quad([p, u - 0.24, za], [q, v - 0.24, za], [q, v - 0.24, zb], [p, u - 0.24, zb]); look.grey(m, 2); m.quad([p, u - 0.26, zb], [q, v - 0.26, zb], [q, v + 0.05, zb], [p, u + 0.05, zb]).quad([q, v - 0.26, za], [p, u - 0.26, za], [p, u + 0.05, za], [q, v + 0.05, za]) }
  look.grey(m, 2); for (const x of [0.12, l, w - l, w - 0.12]) for (const z of [z0 + 0.13, z1 - 0.13]) { if (z < z1 - 0.2 && x > 1 && x < w - 1) continue; const hi = x < w / 2 ? tops[0] + 1.1 : tops[0] - half + (x < w - 1 ? 0 : 1.1); m.box(X(x), foot - 0.5, z, 0.2, hi - foot + 0.5, 0.2, 'b') }
  tops.forEach((v, k) => { const lo = v - half, end = k === tops.length - 1; slab(0, l, z0, z1, v); fence(0, z0, 0, z1, v, v); fence(0, z1, l, z1, v, v); flight(l, v, w - l, end && last ? foot : lo, zm + 0.08, z1); fence(l, z1, w - l, z1, v, end && last ? foot : lo); if (end && last) return
    slab(w - l, w, z0, z1, lo); fence(w - l, z1, w, z1, lo, lo); fence(w, z1, w, z0, lo, lo); if (!end) { flight(w - l, lo, l, tops[k + 1], z0, zm - 0.08); fence(w - l, zm, l, zm, lo, tops[k + 1]) } })
}
/** Two stairs from the doors of the long wall: 35.4 down to the yard in three flights. */
export const WALL_STAIRS = [[25.2, 37, false], [54, 65.6, true]] as const
const wallStairs: Piece = (m, ctx, y) => long(m, y, () => { for (const [a, b, back] of WALL_STAIRS) { const f = ground(ctx)(...swAt((a + b) / 2 + (back ? -4 : 4), 4)); dogleg(m, a, b, 0.4, 5.6, [35.35, 35.35 - (35.35 - f) * 2 / 3], (35.35 - f) * 2 / 3, f, back) } })
/** Stair tower in the notch between the hall and the tall block: six landings with 2.9 m between them. */
export const TOWER = { x0: 4.4, x1: 14.8, z0: 0.9, z1: 6.7 } as const
const tower: Piece = (m, ctx, y) => local(m, y, () => on(m, SW_C, [-40, -9], () => { const f = ground(ctx)(-45, -22), t = Array.from({ length: 6 }, (_, k) => 44.7 - k * (44.7 - f) / 5.5); dogleg(m, TOWER.x0, TOWER.x1, TOWER.z0, TOWER.z1, t, (44.7 - f) / 5.5, f); look.grey(m, 1); m.box((SW_DOOR[0] + SW_DOOR[1]) / 2, 44.5, 0.45, 2, 0.2, 1, ''); m.look({ col: 0xf3f5f6, rough: 0.5, glow: 0.8, age: 0 }); for (const v of t) m.box(5.2, v - 0.32, 3.6, 0.1, 0.08, 1.5, '') }))
/** Blue wall between the hall's corner and the tall block, over the same open bays. */
const returnWall: Piece = (m, _c, y) => short(m, y, L => { sheet(m, true, 0, L, Y.seam, 48.35); sheet(m, true, 0, L, Y.skirt, Y.seam); m.look({ col: C.blueCap, rough: 0.45 }); rail(m, -0.09, L, 48.35, 48.5, 0.09); rail(m, 0, L, Y.seam - 0.05, Y.seam + 0.04, 0.05); rail(m, 0, L, Y.skirt - 0.08, Y.skirt + 0.06, 0.07) })
export const WEST: Piece[] = [wall, swSigns, portals, deck, wallStairs, tower, returnWall]
export const farWest = (m: Mesher, y: number) => { long(m, y, L => { look.blue(m, false); face(m, 0, L, Y.skirt, 48.5); m.look({ col: C.dark, rough: 0.9 }); face(m, 9, L, 26, SPAN[0], -0.6); m.look({ col: 0xd0cdc3, rough: 0.85 }); face(m, 9, L, SPAN[0], Y.skirt, -0.1); m.glass(C.glass, 0.5, 0.8, 95, { rooms: 0, spandrel: 0, joints: 1 }); face(m, W0, W1, 35.4, Y.seam, 0.03, 0, 0, 7, 1); LETTER(m); name(m, 35, 57.3, 42.35, 46.75, 0.06, 0.1, false); m.look({ col: C.white, rough: 0.6, glow: 0.4 }); face(m, 66.6, 78.6, 40.15, 46.3, 0.1); face(m, 35.1, 57.3, 39.9, 40.8, 0.05) }); short(m, y, L => { look.blue(m, false); face(m, 0, L, 28, 48.5) }) }
