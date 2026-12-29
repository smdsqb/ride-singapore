import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE as OFFICE } from '../../core/glass'
import { fine, inset, on, type P, parapet, q, rnd, slab } from './frame'
/**
 * Orbit (Auro Realty). 25 levels counted on the frontal photo of the east face: a ground floor of 5.4 m, 23 office floors of 4.2 m, a see-through crown storey; the cornice lies 106 m over the foot.
 * Champagne-coloured strips, five towards each corner, 3.35 m apart, bend at the foot at 33 degrees and run to the corner, where they meet those of the next face.
 */
export const F = 15.2, G1 = 5.4, FH = 4.2, NF = 23, K = (k: number) => F + G1 + k * FH, TOP = F + 106, DECK = K(NF) + 0.25, PANE = 1.117
export const SW: P = [-724.9, 441.1], SE: P = [-661.6, 431.5], NE: P = [-675.3, 368], NW: P = [-735.1, 379.9], W1: P = [-733.4, 399.8], I1: P = [-715.2, 396.9], I2: P = [-710.9, 402.4], I3: P = [-710.9, 407.9], W2: P = [-730, 409.4]
export const RING: readonly P[] = [SW, SE, NE, NW, W1, I1, I2, I3, W2]
const GOLD = 0xc0a473, BAND = 0x5a5f69, DARK = 0x23282c, D = 0.42, W = 0.58, TAN = Math.tan(33 * Math.PI / 180), COS = Math.cos(33 * Math.PI / 180)
const gold = (m: Mesher) => m.look({ col: GOLD, rough: 0.42, metal: 0.25, age: 0.2 })
/** Strips from a corner: distance, height of the bend over the foot. */
const STRIP: readonly P[] = [[1.7, 23.4], [5.05, 21.7], [8.4, 19.7], [11.7, 17.6], [15.05, 15.8]], EDGE = 15.6
/** Refuge terraces at the north-west corner, every fourth floor. */
const SLOT = [4, 8, 12, 16, 20]
/** Glass of whole storeys k0..k1 between x0 and x1, with the opaque band over each ceiling. */
function skin(m: Mesher, x0: number, x1: number, k0: number, k1: number, seed: number, z = 0) {
  m.glass(...OFFICE.petrol, 0.42, seed, { spandrel: 0.28, joints: 1 }); q(m, x0, x1, K(k0), K(k1), z, x0 / PANE + 20, k0 + 1, x1 / PANE + 20, k1 + 1)
  if (!fine()) return
  m.glass(BAND, 0.42, 0, seed, { spandrel: 0.5, rooms: ROOMS.dark, joints: 1 }); for (let k = k0; k < k1; k++) q(m, x0, x1, K(k + 1) - 1.18, K(k + 1), z + 0.03, x0 / PANE + 20, 0, x1 / PANE + 20, 0.4)
  m.look({ col: DARK, rough: 0.5, age: 0.1 }); for (let k = k0; k < k1; k++) for (const y of [K(k + 1) - 1.18, K(k + 1) - 0.03]) q(m, x0, x1, y - 0.035, y + 0.035, z + 0.06)
}
/** One strip s metres from the corner, bent at yk; `right`: the corner is at x = L. Cut where a terrace opens. */
function strip(m: Mesher, L: number, s: number, yk: number, right: boolean, cuts: readonly number[], bend = true) {
  const X = (x: number) => right ? L - x : x, quad = (a: number[], b: number[], c: number[], d: number[]) => { const f = (p: number[]) => [X(p[0]), p[1], p[2]] as const; if (right) m.quad(f(b), f(a), f(d), f(c)); else m.quad(f(a), f(b), f(c), f(d)) }
  const h = W / 2 / COS, e = W / 2 * TAN, l = s - W / 2, r = s + W / 2; let y = F + yk
  if (bend) {
    const yc = y - (s + D) * TAN, lo = y - h + e, hi = y + h - e
    quad([-D, yc - h, D], [r, lo, D], [l, hi, D], [-D, yc + h, D]); quad([-D, yc + h, D], [l, hi, D], [l, hi, 0], [-D, yc + h, 0]); quad([-D, yc - h, 0], [r, lo, 0], [r, lo, D], [-D, yc - h, D])
    const y1 = cuts.length ? K(cuts[0]) : TOP - 0.75; quad([l, hi, D], [r, lo, D], [r, y1, D], [l, y1, D]); quad([l, hi, 0], [l, hi, D], [l, y1, D], [l, y1, 0]); quad([r, lo, D], [r, lo, 0], [r, y1, 0], [r, y1, D]); if (!cuts.length) return
  } else slab(m, X(s) - W / 2, X(s) + W / 2, F + 0.2, cuts.length ? K(cuts[0]) : TOP - 0.75, 0, D, 'nbt')
  cuts.forEach((k, i) => { y = K(k + 1); const y1 = i + 1 < cuts.length ? K(cuts[i + 1]) : TOP - 0.75; slab(m, X(s) - W / 2, X(s) + W / 2, y, y1, 0, D, 'nt') })
}
/** Terrace one storey high in the corner: dark louvred wall behind, floor, ceiling with two spots, champagne sill and lintel. Runs from x0 to x1. */
function slot(m: Mesher, x0: number, x1: number, k: number, open: 'l' | 'r') {
  const y0 = K(k), y1 = K(k + 1), d = 1.6, a = open === 'l' ? x0 + d : x0, b = open === 'r' ? x1 - d : x1
  m.look({ col: 0x34353a, rough: 0.8 }); q(m, a, b, y0, y1, -d); if (open === 'l') m.quad([x1, y0, 0], [x1, y0, -d], [x1, y1, -d], [x1, y1, 0]); else m.quad([x0, y0, -d], [x0, y0, 0], [x0, y1, 0], [x0, y1, -d])
  m.look({ col: 0x8a8784, rough: 0.8 }).quad([x0, y0, 0], [x1, y0, 0], [b, y0, -d], [a, y0, -d]); m.look({ col: 0x9a9894, rough: 0.8, glow: 0.12 }).quad([a, y1, -d], [b, y1, -d], [x1, y1, 0], [x0, y1, 0])
  gold(m); slab(m, x0 - (open === 'l' ? D : 0), x1 + (open === 'r' ? D : 0), y0 - 0.28, y0 + 0.12, -0.05, D, 'n'); slab(m, x0 - (open === 'l' ? D : 0), x1 + (open === 'r' ? D : 0), y1 - 0.3, y1, -0.05, D, 'n'); if (!fine()) return
  m.look({ tex: PATTERN.bars, pitch: 0.9, fill: 0.14, col: 0xbdbfc0, rough: 0.6 }, BUCKET.CUT); q(m, x0, x1, y0 + 0.12, y0 + 1.25, 0.02); m.look({ col: 0xfff4dd, glow: 1 }); for (const t of [0.3, 0.7]) { const x = x0 + (x1 - x0) * t; m.quad([x - 0.3, y1 - 0.02, -1], [x + 0.3, y1 - 0.02, -1], [x + 0.3, y1 - 0.02, -0.6], [x - 0.3, y1 - 0.02, -0.6]) }
}
interface Side { A: P; B: P; seed: number; /** strips at the left and right end */ l: boolean; r: boolean; /** terraces at one end, metres deep into this face */ slot?: readonly ['l' | 'r', number]; frame?: boolean }
const S: Side = { A: SW, B: SE, seed: 3, l: true, r: true, frame: true }, E: Side = { A: SE, B: NE, seed: 11, l: true, r: true, frame: true }, N: Side = { A: NE, B: NW, seed: 23, l: true, r: true, slot: ['r', 16], frame: true }
const cutsFor = (s: Side, end: 'l' | 'r', d: number) => s.slot && s.slot[0] === end && d < s.slot[1] ? SLOT : []
/** Glass and strips of one long face. */
function side(m: Mesher, s: Side) {
  on(m, s.A, s.B, L => {
    const sl = s.slot, x0 = sl?.[0] === 'l' ? sl[1] : 0, x1 = sl?.[0] === 'r' ? L - sl[1] : L; skin(m, x0, x1, 0, NF, s.seed)
    if (sl) { const a = sl[0] === 'l' ? 0 : L - sl[1], b = a + sl[1]; let k0 = 0; for (const k of SLOT) { skin(m, a, b, k0, k, s.seed); slot(m, a, b, k, sl[0]); k0 = k + 1 } skin(m, a, b, k0, NF, s.seed) }
    crown(m, 0, EDGE, true); crown(m, EDGE, L - EDGE); crown(m, L - EDGE, L, true); gold(m); for (const [d, y] of STRIP) { if (s.l) strip(m, L, d, y, false, cutsFor(s, 'l', d)); if (s.r) strip(m, L, d, y, true, cutsFor(s, 'r', d)) }
    slab(m, -D, L + D, TOP - 0.75, TOP, 0, D + 0.06, 'n'); if (s.frame) lintel(m, EDGE, L - EDGE)
  })
}
/** Glass parapet a storey high; behind it are only the roof and the sky. Pale in the middle field, `dark` between the strips (picture 24). */
function crown(m: Mesher, x0: number, x1: number, dark = false) { m.glass(dark ? 0x2f4c5a : 0x7f9ba0, 0.5, 0, 7, { spandrel: 0, rooms: ROOMS.empty, joints: 1 }); q(m, x0, x1, K(NF), TOP - 0.7, 0, x0 / PANE + 20, 0, x1 / PANE + 20, 0.98) }
/** The frame round the middle field under the crown: champagne lintel over four deep openings with three piers between them. */
function lintel(m: Mesher, x0: number, x1: number) {
  const y1 = K(NF) + 0.2, y0 = y1 - 1.1, b = y0 - 2.35; m.look({ col: 0x1a1d20, rough: 0.9 }); q(m, x0, x1, b, y0, 0.08); gold(m); slab(m, x0, x1, y0, y1, 0, D, 'n'); if (!fine()) return
  slab(m, x0, x1, b - 0.22, b, 0, D - 0.05, 'n'); const w = x1 - x0; m.look({ col: 0x9d8b72, rough: 0.6, age: 0.3 }); for (const [t, k] of [[0.16, 1.2], [0.5, 1.5], [0.84, 2]]) slab(m, x0 + w * t - k / 2, x0 + w * t + k / 2, b, y0, 0, D - 0.12, 'ntb')
}
export const south = (m: Mesher) => side(m, S), east = (m: Mesher) => side(m, E), north = (m: Mesher) => side(m, N)
/** West face: two upright shafts of grey louvred panels, one to a floor, left and right of a deep slot between the two halves. */
export function west(m: Mesher) {
  on(m, NW, W1, L => {
    let k0 = 0; for (const k of SLOT) { skin(m, 0, 7, k0, k, 31); slot(m, 0, 7, k, 'l'); k0 = k + 1 } skin(m, 0, 7, k0, NF, 31); crown(m, 0, 7); gold(m); for (const [d, y] of STRIP.slice(0, 2)) strip(m, L, d, y, false, SLOT); slab(m, -D, 7.4, TOP - 0.75, TOP, 0, D + 0.06, 'n'); shaft(m, 7.4, L, true)
  })
  on(m, W2, SW, L => {
    skin(m, 0, 11.6, 0, NF, 37); crown(m, 0, 11.6); shaft(m, 11.6, 24.4, false); skin(m, 24.4, L, 0, NF, 37); crown(m, 24.4, L); gold(m); for (const [d, y] of STRIP.slice(0, 2)) strip(m, L, d, y, true, []); slab(m, 24, L + D, TOP - 0.75, TOP, 0, D + 0.06, 'n'); slab(m, 0, 12, TOP - 0.75, TOP, 0, 0.3, 'n')
  })
}
function shaft(m: Mesher, x0: number, x1: number, end: boolean) {
  const d = 1.1, t = TOP - 2.4; m.look({ col: 0x2d3033, rough: 0.7, age: 0.3 }).box((x0 + x1) / 2, F - 1, d / 2, x1 - x0, t - F + 1, d, 'nbt'); gold(m); slab(m, x0 - 0.15, x1 + 0.15, t, t + 0.6, 0, d + 0.25, 'n'); m.look({ col: 0x8d9093, rough: 0.6, age: 0.4 })
  for (let k = 0; k < NF; k++) { const y = K(k) + 0.55; if (fine()) slab(m, x0 + 0.9, x1 - 0.9, y, y + 2.75, d, d + 0.22, 'n'); else if (k % 2 === 0) q(m, x0 + 0.9, x1 - 0.9, y, y + 2.75 + FH, d + 0.05) }
  if (!fine()) return; m.look({ tex: PATTERN.slats, pitch: 0.3, fill: 0.55, col: 0xa4a7a9, rough: 0.6 }, BUCKET.CUT); for (let k = 0; k < NF; k++) q(m, x0 + 1.1, x1 - 1.1, K(k) + 0.75, K(k) + 3.1, d + 0.26); if (end) return
}
/** Walls of the slot between the halves. */
export function recess(m: Mesher) { for (const [A, B, s] of [[W1, I1, 41], [I1, I2, 42], [I2, I3, 43], [I3, W2, 44]] as const) on(m, A, B, L => { skin(m, 0, L, 0, NF, s); crown(m, 0, L); foot(m, 0, L, 0); m.look({ col: 0x4a4d50, rough: 0.7 }); slab(m, 0, L, TOP - 0.5, TOP, 0, 0.12, 'n') }) }
/** Ground floor glass, dark, with a granite skirting; `z` sets it back. */
function foot(m: Mesher, x0: number, x1: number, z: number) {
  m.glass(0x2c3a40, 0.6, 0.75, 5, { spandrel: 0.1, rooms: ROOMS.lobby, joints: fine() ? 2 : 1 }); q(m, x0, x1, F, F + G1, z, x0 / (PANE * 2) + 20, 0, x1 / (PANE * 2) + 20, 1); m.look({ tex: 22, col: 0x3a3b3d, rough: 0.3 }); q(m, x0, x1, F - 2.2, F + 0.45, z + 0.06)
}
/** Ground floor all round, entrance on the east side under a canopy hung from four white V-shaped rods (seen in the street photo). */
export function base(m: Mesher) {
  for (const s of [S, E, N]) on(m, s.A, s.B, L => foot(m, 0, L, 0)); on(m, NW, W1, () => foot(m, 0, 7.4, 0)); on(m, W2, SW, L => { foot(m, 0, 11.6, 0); foot(m, 24.4, L, 0) })
  on(m, SE, NE, () => {
    const x0 = 27, x1 = 41, y = F + 4.75, d = 4.7; m.look({ col: 0x2b2e31, rough: 0.6, glow: 0.1 }); slab(m, x0, x1, y, y + 0.16, 0, d - 0.1, 'n'); gold(m); slab(m, x0 - 0.1, x1 + 0.1, y + 0.1, y + 0.62, d - 0.25, d, ''); slab(m, x0 - 0.1, x0 + 0.1, y + 0.1, y + 0.62, 0, d, 'n'); slab(m, x1 - 0.1, x1 + 0.1, y + 0.1, y + 0.62, 0, d, 'n'); if (!fine()) return
    m.look({ col: 0xe9ebec, rough: 0.5 }); for (let i = 0; i < 4; i++) { const x = x0 + 1.7 + i * 3.53; m.bar([x - 0.55, y + 0.5, d - 0.5], [x, y + 4.7, 0.1], 0.07, 0.07, 5); m.bar([x + 0.55, y + 0.5, d - 0.5], [x, y + 4.7, 0.1], 0.07, 0.07, 5) }
    m.look({ col: 0xfff0d2, glow: 0.9 }); for (let i = 0; i < 6; i++) { const x = x0 + 1.4 + i * 2.25; m.quad([x - 0.12, y - 0.01, 2.1], [x + 0.12, y - 0.01, 2.1], [x + 0.12, y - 0.01, 2.6], [x - 0.12, y - 0.01, 2.6]) }
    // guess: revolving door between two pairs of swing doors; only the lit glass under the canopy can be seen
    m.look({ col: 0xbfa67a, rough: 0.35, metal: 0.4 }); for (const x of [30.2, 32.2, 35.8, 37.8]) slab(m, x - 0.05, x + 0.05, F, F + 3, 0, 0.12, 'nb'); slab(m, 30.2, 37.8, F + 3, F + 3.12, 0, 0.14, 'n'); m.lathe(34, F, 0.3, [[1.5, 0], [1.5, 3], [1.62, 3], [1.62, 3.35], [0, 3.35]], 14)
  })
}
/** Small top-hung sashes in the glass, some open: scattered, one in about fourteen panes. guess: which ones. */
export function sashes(m: Mesher) {
  for (const s of [S, E, N]) on(m, s.A, s.B, L => { const n = Math.floor(L / PANE); m.look({ col: DARK, rough: 0.5 })
    for (let i = 0; i < 34; i++) { const k = 1 + Math.floor(rnd(i * 3.3 + s.seed) * 21), x = Math.floor(2 + rnd(i * 5.1 + s.seed * 7) * (n - 4)) * PANE, y = K(k) + 0.95; if (STRIP.some(t => Math.abs(x + 0.55 - t[0]) < 0.95 || Math.abs(L - x - 0.55 - t[0]) < 0.95)) continue; for (const [a, b, c, d] of [[0.03, 1.09, 0, 0.07], [0.03, 1.09, 1.33, 1.4], [0.03, 0.1, 0, 1.4], [1.02, 1.09, 0, 1.4]]) q(m, x + a, x + b, y + c, y + d, 0.05) }
    m.glass(0x9fbcc0, 0.9, 0, 3, { spandrel: 0, joints: 0, rooms: ROOMS.dark }); for (let i = 0; i < 9; i++) { const k = 1 + Math.floor(rnd(i * 9.7 + s.seed) * 20), x = Math.floor(3 + rnd(i * 2.9 + s.seed * 3) * (n - 6)) * PANE, y = K(k) + 0.95; m.quad([x + 0.06, y, 0.42], [x + 1.06, y, 0.42], [x + 1.06, y + 1.36, 0.06], [x + 0.06, y + 1.36, 0.06]) } })
}
/**
 * Rows of panes with light blinds let down, the blue-green patches of picture 24: storey, from, to as shares of the east face, read off by eye. guess: how far each blind hangs, and the south and north faces, which repeat the rows turned round.
 */
const ROWS: readonly (readonly [number, number, number])[] = [[20, 0.05, 0.13], [20, 0.33, 0.47], [19, 0.68, 0.74], [19, 0.78, 0.94], [18, 0.36, 0.4], [18, 0.51, 0.6], [17, 0.04, 0.2], [17, 0.33, 0.63], [17, 0.68, 0.8], [17, 0.86, 0.93], [16, 0.05, 0.16], [16, 0.4, 0.47], [15, 0.04, 0.18], [15, 0.24, 0.46], [15, 0.5, 0.64], [15, 0.68, 0.8], [14, 0.05, 0.3], [14, 0.33, 0.4], [14, 0.5, 0.6], [14, 0.68, 0.94], [12, 0.34, 0.52], [12, 0.7, 0.82], [11, 0.06, 0.2], [11, 0.55, 0.66], [9, 0.25, 0.5], [8, 0.34, 0.5], [7, 0.05, 0.14], [7, 0.25, 0.49], [7, 0.51, 0.66], [6, 0.5, 0.66], [6, 0.7, 0.8], [5, 0.17, 0.31], [5, 0.34, 0.49], [4, 0.25, 0.49], [3, 0.25, 0.49], [3, 0.5, 0.65], [3, 0.7, 0.84], [2, 0.57, 0.65]]
export function blinds(m: Mesher) {
  m.look({ col: 0x4a7280, rough: 0.3, age: 0.1 }); for (const s of [E, S, N]) on(m, s.A, s.B, L => { const n = Math.floor(L / PANE), turned = s !== E
    for (const [k0, a, b] of ROWS) { const k = turned ? 22 - k0 : k0, i0 = Math.round((turned ? 1 - b : a) * n), i1 = Math.round((turned ? 1 - a : b) * n), top = K(k + 1) - 1.24; for (let i = i0; i < i1; i++) { const r = rnd(i * 1.7 + k * 13.1 + s.seed), x = i * PANE; if (r < 0.12 || turned && r < 0.3 || s.slot && x > L - s.slot[1] - 1) continue; q(m, x + 0.05, x + PANE - 0.05, top - (r < 0.45 ? 0.95 : r < 0.7 ? 1.7 : 2.85), top, 0.03) } } })
}
/** Roof as seen in the aerial views 09 and 24: long plant room in the west with an overhanging roof and two higher blocks, louvred tower at either end of the roof 10 m high (the height raster saw them too), bank of pipes, two tables of solar panels on a grey base. */
export function roof(m: Mesher) {
  parapet(m, RING, DECK, TOP - 0.02, 0.35, 0x8a8c8d, 0xa9a69f, GOLD); const plant = (x: number, z: number, w: number, h: number, d: number, col: number, y = 0, turn = 8.6) => { m.push().move(x, DECK + y, z).turn(-turn); m.look({ col, rough: 0.8, age: 0.6 }).box(0, 0, 0, w, h, d); m.pop() }
  plant(-713.6, 415.6, 14, 4.6, 9.6, 0x5b6064); plant(-707.6, 404.6, 4.2, 4.6, 10.6, 0x5b6064); plant(-688.4, 430.6, 14, 10, 6, 0x6f7477); plant(-700, 376.7, 9, 10, 6.2, 0x74777a); plant(-697.4, 397, 14, 2.7, 13, 0x6a6f72)
  if (fine()) { plant(-713.1, 415.6, 15.6, 0.7, 9.8, 0x4a4f53, 4.6); plant(-707.1, 404.4, 5.8, 0.7, 10.4, 0x4a4f53, 4.6); plant(-713, 414.6, 7, 2.6, 5, 0xa19f98, 5.3); plant(-707.9, 403.2, 4, 2.6, 5, 0xa19f98, 5.3); plant(-718.6, 421.8, 3, 7.4, 2.6, 0x3b4044); plant(-687, 425.6, 8, 6.2, 3.2, 0x7d8285) }
  // two tables of solar panels: they rise to the north and to the west, modules parted by white lines
  m.push().move(-697.4, DECK + 2.7, 397).turn(-8.6); for (const z of [-3, 3]) { const v = (x: number, o: number, l = 0) => [x, 2.3 - (x + 1) * 0.27 + (2.2 - o) * 0.27 + l, z + o] as const, n = -2.2, S0 = 2.2, W0 = -1, E0 = 6.4
    m.look({ col: 0x1b2433, rough: 0.25, metal: 0.2 }).quad(v(W0, n), v(W0, S0), v(E0, S0), v(E0, n)); if (!fine()) continue; m.look({ col: 0x9da1a3, rough: 0.6 }).quad(v(W0, S0, -0.06), v(W0, n, -0.06), v(E0, n, -0.06), v(E0, S0, -0.06))
    m.look({ col: 0xd9dcdd, rough: 0.5 }); for (const o of [-2.2, -0.73, 0.73, 2.2]) m.bar(v(W0, o, 0.02), v(E0, o, 0.02), 0.035, 0.035, 3); for (const x of [-1, 1.47, 3.93, 6.4]) m.bar(v(x, n, 0.02), v(x, S0, 0.02), 0.035, 0.035, 3); for (const o of [-1.9, 1.9]) for (const x of [-0.8, 5.8]) m.bar([x, 0, z + o], v(x, o), 0.05, 0.05, 4) } m.pop()
  if (!fine()) return
  m.look({ tex: PATTERN.slats, pitch: 0.35, fill: 0.6, col: 0x3c4145, rough: 0.7 }, BUCKET.CUT); m.push().move(-700, DECK, 376.7).turn(-8.6); m.push().turn(90); q(m, -2.9, 2.9, 0.4, 9.7, 4.56); m.pop(); m.push().turn(270); q(m, -2.9, 2.9, 0.4, 9.7, 4.56); m.pop(); q(m, -4.3, 4.3, 0.4, 9.7, 3.16); m.pop()
  // bank of five bent pipes on the east face of the southern block
  m.push().move(-688.4, DECK, 430.6).turn(-8.6); m.look({ col: 0x2f3437, rough: 0.5, metal: 0.4 }); for (let i = 0; i < 5; i++) { const z = -2.2 + i * 0.95; m.bar([7.45, 3.6, z], [7.45, 7.4, z], 0.34, 0.34, 6, true); m.bar([7.3, 7.1, z], [6.9, 7.1, z], 0.3, 0.3, 5) } m.look({ col: 0x9a9da0, rough: 0.5 }).lathe(-3, 10, 0, [[0.9, 0], [0.9, 0.7], [0.7, 0.9], [0, 0.9]], 10); m.pop()
  m.look({ tex: 28, rough: 0.5, metal: 0.5 }); for (const [x, z, w, h, d] of [[-686, 384, 2.2, 1.6, 1.4], [-705, 386, 1.8, 1.5, 1.8], [-694, 421.5, 2.4, 1.2, 1.6], [-697, 424, 1.4, 1.3, 1.4], [-708, 432, 3, 1.8, 2]]) m.box(x, DECK, z, w, h, d); m.look({ col: 0x4f97a8, rough: 0.6 }).bar([-704.5, DECK + 0.5, 421], [-703, DECK + 0.5, 407.5], 0.16, 0.16, 5)
}
export { inset }
