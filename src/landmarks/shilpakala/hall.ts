import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { block, BRICK, dist, fine, inset, on, outward, type P, q, slab, SILL, TILE, WALL, WHITE, Y } from './frame'
import { grid, reveal } from './front'
/** The hall behind the entrance front, from the aerial view 27: drum under a dark oval roof, stage house, white walls sweeping round the drum, roof terrace, corner towers with red hats, side wings, low annexes, steps. */
const paint = (m: Mesher, col = WALL) => m.look({ tex: 18, col, rough: 0.88, age: 0.55 }), white = (m: Mesher) => m.look({ tex: 17, col: WHITE, rough: 0.8, age: 0.45 }), iron = (m: Mesher) => m.look({ col: 0x1f1c1b, rough: 0.55, metal: 0.4 })
/** Tops, world height. */
export const RIM = 46.5, STAGE = 47.3, TERRACE = 42, SWEEP = 41.5, WING = Y(7.2), CORNER = Y(9.75)
export const TOWERS: readonly (readonly P[])[] = [[[-22.55, 0.9], [-16.4, 6], [-9.9, 0], [-16.05, -5.1]], [[9.9, 0], [16.2, 5.2], [21.9, 0], [15.6, -5.2]]]
const HALF: P[] = [[0, -16.3], [6.6, -16.5], [11.4, -17.3], [14.8, -19.4], [17, -23], [18.2, -28], [18.3, -33], [17.5, -39], [15.8, -46], [14.3, -53]]
/** Edge of the oval roof, made even about its axis x = -0.9 (measured: 1 to 2 m uneven). */
export const DRUM: readonly P[] = [...HALF.map(([x, z]) => [x - 0.9, z] as P), ...HALF.slice(1).reverse().map(([x, z]) => [-x - 0.9, z] as P)]
export const STAGEHOUSE: readonly P[] = [[-18.6, -53], [14.6, -53], [14.6, -64.9], [-18.6, -64.9]]
export const DECK: readonly P[] = [[-9.9, -1.62], [-16.3, -5.4], [-20.5, -7.2], [-20, -20], [17.6, -20], [17, -5.2], [15.4, -5.6], [9.9, -1.62]]
export const WINGS: readonly (readonly P[])[] = [[[-30.8, -0.6], [-23.2, -0.6], [-17.5, -5.5], [-17.5, -16.5], [-30.8, -16.5]], [[29, -1.1], [21.5, -1.1], [16, -5], [16, -16.5], [29, -16.5]]]
export const CURVES: readonly (readonly P[])[] = [[[-20.6, -16.9], [-23.6, -19.6], [-25.2, -24], [-25.7, -30], [-25.6, -37.5], [-26.2, -46.8]], [[21.9, -21.5], [23.3, -26], [24, -32.8], [23, -39]]]
export const BLOCKS: Record<'south' | 'mass' | 'stair' | 'annex2' | 'back2' | 'annex1', readonly P[]> = {
  south: [[-28.8, -15.6], [-22.5, -15.6], [-22.5, -26.2], [-28.8, -26.2]], mass: [[15.8, -11.2], [23.4, -11.2], [23.4, -24], [15.8, -24]], stair: [[17.4, -6], [23, -6], [23, -11.2], [17.4, -11.2]],
  annex2: [[14.6, -50], [27.6, -50], [27.6, -59], [14.6, -59]], back2: [[14.6, -59], [27.6, -59], [27.6, -67], [14.6, -67]], annex1: [[15, -38.9], [23.6, -38.9], [23.6, -42.3], [35.5, -42.3], [35.5, -50], [15, -50]] }
/** Wall strip x0..x1, y0..y1 with openings xs between ya and yb, d deep; arched tops if wanted. In the look that is set. */
export function band(m: Mesher, x0: number, x1: number, y0: number, y1: number, xs: readonly P[], ya: number, yb: number, d = 0.25, arch = false) {
  if (!fine()) { q(m, x0, x1, y0, y1, 0); return }
  if (ya > y0) q(m, x0, x1, y0, ya, 0); if (y1 > yb) q(m, x0, x1, yb, y1, 0); let x = x0
  for (const [a, b] of [...xs, [x1, x1] as P]) { if (a > x) q(m, x, a, ya, yb, 0); x = b; if (a >= x1) break; reveal(m, a, b, ya, yb, 0, -d); if (arch) corners(m, a, b, yb, 0) }
}
/** The two corners between a round arch and the top of its opening. */
function corners(m: Mesher, a: number, b: number, top: number, z: number, n = 8) {
  const c = (a + b) / 2, r = (b - a) / 2, y = (x: number) => top - r + Math.sqrt(Math.max(0, r * r - (x - c) * (x - c))); for (let i = 0; i < n; i++) { const p = c - r * Math.cos(Math.PI * i / n), s = c - r * Math.cos(Math.PI * (i + 1) / n); m.quad([p, y(p), z], [s, y(s), z], [s, top, z], [p, top, z]) }
}
const glaze = (m: Mesher, xs: readonly P[], ya: number, yb: number, d: number, nx: number, ny: number, seed: number, rooms: number = ROOMS.dark) => { for (const [a, b] of xs) grid(m, a, b, ya, yb, fine() ? -d + 0.03 : 0.03, nx, ny, seed++, rooms) }
const mids = (L: number, n: number, w: number, pad = 0): P[] => Array.from({ length: n }, (_, i) => { const c = pad + (L - 2 * pad) * (i + 0.5) / n; return [c - w / 2, c + w / 2] as P })
/** Rail of white posts with balls and crossed panels. */
function balusters(m: Mesher, L: number, y: number, h: number, n: number, z = 0.1) {
  white(m); if (!fine()) { q(m, 0, L, y, y + h, z); return }
  slab(m, 0, L, y, y + 0.16, z - 0.24, z, ''); slab(m, 0, L, y + h - 0.16, y + h, z - 0.28, z + 0.04, ''); const p = L / n
  for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.13, Math.max(0.13, p * i)); white(m); if (i % n) slab(m, x - 0.07, x + 0.07, y + 0.16, y + h - 0.16, z - 0.22, z, 'tb'); else { slab(m, x - 0.17, x + 0.17, y, y + h + 0.2, z - 0.32, z + 0.08, 'b'); m.lathe(x, y + h + 0.2, z - 0.12, [[0.07, 0], [0.19, 0.13], [0.17, 0.3], [0.01, 0.4]], 8) } if (i === n) break
    const a = p * i + 0.07, b = p * (i + 1) - 0.07, lo = y + 0.16, hi = y + h - 0.16, w = 0.1; m.look({ tex: 17, col: 0xdcb6a6, rough: 0.9 }); q(m, a, b, lo, hi, z - 0.12); m.push().turn(180); q(m, -b, -a, lo, hi, 0.2 - z); m.pop()
    white(m).quad([a, lo, z - 0.06], [a + w, lo, z - 0.06], [b, hi, z - 0.06], [b - w, hi, z - 0.06]).quad([b - w, lo, z - 0.05], [b, lo, z - 0.05], [a + w, hi, z - 0.05], [a, hi, z - 0.05]) }
}
/** Black iron balcony front with crosses. */
function balcony(m: Mesher, a: number, b: number, y: number, h: number, out: number) {
  white(m); slab(m, a - 0.08, b + 0.08, y - 0.16, y, 0, out + 0.06); iron(m); if (!fine()) { slab(m, a, b, y, y + h, out - 0.05, out); return }
  for (const e of [y + 0.05, y + h - 0.06]) slab(m, a, b, e, e + 0.06, out - 0.05, out, ''); const n = Math.max(1, Math.round((b - a) / 0.75)), p = (b - a) / n, w = 0.045
  for (let i = 0; i <= n; i++) slab(m, a + p * i - 0.03, a + p * i + 0.03, y, y + h, out - 0.05, out, 'tb'); for (const x of [a, b]) m.box(x, y + h - 0.06, out / 2, 0.05, 0.06, out, 'ns').box(x, y + 0.05, out / 2, 0.05, 0.06, out, 'ns')
  for (let i = 0; i < n; i++) { const c = a + p * i, d = c + p, lo = y + 0.08, hi = y + h - 0.05; for (const [s, t] of [[c, d], [d, c]]) m.quad([s - w, lo, out - 0.02], [s + w, lo, out - 0.02], [t + w, hi, out - 0.02], [t - w, hi, out - 0.02]).quad([s + w, lo, out - 0.03], [s - w, lo, out - 0.03], [t - w, hi, out - 0.03], [t + w, hi, out - 0.03]) }
}
/** One outer face of a corner tower: brick red below, white above, a white grille of three columns with arches, band of diamonds, cornice, balustrade. */
function towerFace(m: Mesher, L: number, seed: number) {
  m.look({ tex: 17, col: BRICK, rough: 0.82, age: 0.5 }); q(m, 0, L, Y(-4), Y(6), 0); white(m); q(m, 0, L, Y(6), Y(9), 0); q(m, 0, L, Y(9.5), CORNER, 0); m.look({ tex: 17, col: 0x2b2220, rough: 0.85 }); q(m, 0, L, Y(9), Y(9.5), 0.01)
  const c = L / 2, W2 = 1.95, col = (2 * W2 - 0.36) / 3, xs = [0, 1, 2].map(i => [c - W2 + 0.36 + i * col, c - W2 + (i + 1) * col] as P), rows: readonly P[] = [[2, 2.95], [3.15, 4.05], [5.75, 6.7], [6.95, 7.95]], z = 0.3
  if (!fine()) { white(m); q(m, c - W2, c + W2, Y(1.8), Y(8.25), 0.05); m.look({ col: 0x2a3034, rough: 0.3 }); for (const [a, b] of [[2, 4.05], [5.75, 7.95]]) q(m, c - W2 + 0.36, c + W2 - 0.36, Y(a), Y(b), 0.08); m.look({ tex: 17, col: WHITE }); q(m, 0, L, CORNER, Y(11.2), 0.1); return }
  m.look({ tex: 17, col: 0xa33a2c, rough: 0.85 }); for (let i = 0, n = Math.round(L / 0.55); i < n; i++) { const x = L * (i + 0.5) / n; m.quad([x, Y(9.05), 0.02], [x + 0.22, Y(9.25), 0.02], [x, Y(9.45), 0.02], [x - 0.22, Y(9.25), 0.02]) }
  white(m); slab(m, 0, L, Y(8.9), Y(9), 0, 0.08); slab(m, 0, L, Y(9.5), Y(9.62), 0, 0.12); slab(m, -0.1, L + 0.1, Y(9.62), CORNER, 0, 0.3); q(m, 0, L, CORNER, Y(10.1), 0.05)
  for (let i = 0; i <= 3; i++) { const x = c - W2 + i * col; slab(m, x, x + 0.36, Y(1.8), Y(8.25), 0, z) } let y = 1.8; for (const [a, b] of [...rows, [8.25, 8.25] as P]) { slab(m, c - W2 + 0.36, c + W2 - 0.36, Y(y), Y(a), 0, z - 0.02, 'new'); y = b } for (const [a, b] of xs) corners(m, a, b, Y(7.95), z - 0.02, 6)
  slab(m, c - W2 - 0.1, c + W2 + 0.1, Y(8.25), Y(8.4), 0, z + 0.1); for (const [i, [a, b]] of rows.entries()) { m.glass(0x283338, 0.4, 0.5, seed + i, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); for (const [x0, x1] of xs) q(m, x0, x1, Y(a), Y(b), 0.03, 0, 0, 0.5, 0.5) }
  balcony(m, c - W2 - 0.1, c + W2 + 0.1, Y(1.1), 0.95, 0.85); balusters(m, L, Y(10.1), 1.1, 8)
}
const hat = (m: Mesher, k: number) => { const r = TOWERS[k], o = inset(r, 0.95), t = inset(r, 2.75), u = inset(r, 2.55); m.look({ tex: 20, col: 0xb5aca0, rough: 0.95 }).cap(outward(r), Y(10.12)); m.look({ tex: 25, col: TILE, rough: 0.8, age: 0.5 })
  for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; m.quad([o[i][0], Y(10.7), o[i][1]], [o[n][0], Y(10.7), o[n][1]], [t[n][0], Y(12.35), t[n][1]], [t[i][0], Y(12.35), t[i][1]]) } if (fine()) { white(m).wall(o, Y(10.1), Y(10.7), true); m.look({ tex: 17, col: 0x8d3f30, rough: 0.8 }); for (let i = 0; i < 4; i++) m.bar([o[i][0], Y(10.74), o[i][1]], [t[i][0], Y(12.38), t[i][1]], 0.08, 0.08, 5) }
  white(m).wall(u, Y(12.1), Y(13.1), true); if (!fine()) { m.look({ col: 0x9fb0b4, rough: 0.2 }).cap(u, Y(13.1)); return } const g = inset(u, 0.14); for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; m.quad([u[i][0], Y(13.1), u[i][1]], [u[n][0], Y(13.1), u[n][1]], [g[n][0], Y(13.1), g[n][1]], [g[i][0], Y(13.1), g[i][1]]) }
  m.look({ col: 0x8fa3a8, rough: 0.15, metal: 0.2, glow: 0.12 }).cap(g, Y(13.04)); white(m); for (const f of [1 / 3, 2 / 3]) for (const [a, b, c, d] of [[0, 1, 3, 2], [1, 2, 0, 3]]) { const p = (i: number, j: number): [number, number, number] => [g[i][0] + (g[j][0] - g[i][0]) * f, Y(13.07), g[i][1] + (g[j][1] - g[i][1]) * f]; m.bar(p(a, b), p(c, d), 0.05, 0.05, 4) }
}
/** The two outer faces of tower k, then its hat. The hidden back stands against the terrace. */
export const tower = (k: number) => (m: Mesher) => { const r = TOWERS[k]; on(m, r[0], r[1], L => towerFace(m, L, 60 + k * 20)); on(m, r[1], r[2], L => towerFace(m, L, 70 + k * 20)); hat(m, k)
  paint(m); for (const [i, j] of [[2, 3], [3, 0]]) on(m, r[i], r[j], L => { q(m, 0, L, Y(6), Y(10.12), 0); if (fine()) balusters(m, L, Y(10.1), 1.1, 8, 0); paint(m) }) }
/** Front of a side wing: three arched windows with iron balconies over three upright windows. */
function wingFace(m: Mesher, L: number, n: number, foot: number, lower: boolean, seed: number) {
  const xs = mids(L, n, 1.15, L > 9 ? 1.2 : 0.5), up: P = [Y(1.9), Y(4.25)], lo: P = [24.75, 27.15]; paint(m, 0xddcabc); band(m, 0, L, Y(0), WING, xs, up[0], up[1], 0.28, true); if (lower) band(m, 0, L, foot, Y(0), xs, lo[0], lo[1], 0.28); else q(m, 0, L, foot, Y(0), 0)
  glaze(m, xs, up[0], up[1], 0.28, 2, 3, seed); if (lower) glaze(m, xs, lo[0], lo[1], 0.28, 2, 3, seed + 5); if (!fine()) return
  white(m); slab(m, 0, L, Y(5.5), Y(5.75), 0, 0.16); slab(m, -0.05, L + 0.05, Y(5.95), Y(6.2), 0, 0.26); slab(m, 0, L, Y(-0.18), Y(0.05), 0, 0.12); slab(m, -0.05, L + 0.05, WING - 0.12, WING + 0.02, -0.3, 0.1, 'n')
  for (const [a, b] of xs) { for (const [s, t] of [[a - 0.16, a], [b, b + 0.16]]) { slab(m, s, t, Y(0.9), up[1] - 0.57, 0, 0.09); if (lower) slab(m, s, t, foot, Y(-0.18), 0, 0.09) } const c = (a + b) / 2, N = 8, y = up[1] - 0.575; for (let i = 0; i < N; i++) { const f = Math.PI * i / N, g = Math.PI * (i + 1) / N, r = 0.575, R = 0.735, w = (k: number, h: number): [number, number, number] => [c - k * Math.cos(h), y + k * Math.sin(h), 0.09]; m.quad(w(r, f), w(r, g), w(R, g), w(R, f)) } }
  for (const [a, b] of xs) balcony(m, a - 0.12, b + 0.12, Y(1), 0.9, 0.42)
}
export const wing = (k: number) => (m: Mesher) => {
  const r = WINGS[k]; if (k) { on(m, r[1], r[0], L => wingFace(m, L, 3, 23.4, true, 120)); on(m, r[0], r[4], L => wingFace(m, L, 4, 23.4, true, 130)) } else { on(m, r[0], r[1], L => wingFace(m, L, 3, 25.5, false, 140)); on(m, r[4], r[0], L => wingFace(m, L, 4, 25.5, false, 150)) } // guess: the south wing's side has the windows of the north one
  const o = outward(r), i = inset(r, 0.3); m.look({ tex: 20, col: k ? 0xdcd8cf : 0xb9b0a4, rough: 0.95, age: 0.7 }).cap(o, WING - 1); if (fine()) { paint(m).wall([...i].reverse(), WING - 1, WING, true); paint(m).wall(k ? [r[4], r[3]] : [r[3], r[4]], 23.4, WING) }
}
/** Narrow upright windows in a row. */
const slits = (m: Mesher, L: number, y0: number, y1: number, ya: number, yb: number, n: number, seed: number) => { const xs = mids(L, n, 0.62, 0.45); band(m, 0, L, y0, y1, xs, ya, yb, 0.3); glaze(m, xs, ya, yb, 0.3, 1, 3, seed) }
export function upper(m: Mesher) {
  const s = BLOCKS.stair; paint(m); on(m, s[0], s[1], L => slits(m, L, WING - 1, 40.5, 35.9, 39.5, 4, 170)); paint(m); on(m, s[1], s[2], L => slits(m, L, WING - 1, 40.5, 35.9, 39.5, 4, 176)); paint(m); on(m, s[3], s[0], L => q(m, 0, L, WING - 1, 40.5, 0)); on(m, s[2], s[3], L => q(m, 0, L, 40, 40.5, 0))
  white(m); if (fine()) { const o = inset(s, -0.12); m.wall(o, 40.3, 40.62, true) } const g = inset(s, 0.35), t = inset(s, 1.7); m.look({ tex: 17, col: WHITE }).cap(outward(s), 40.55); m.look({ col: 0x7f9599, rough: 0.15, metal: 0.25, glow: 0.1 }); for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; m.quad([g[i][0], 40.6, g[i][1]], [g[n][0], 40.6, g[n][1]], [t[n][0], 41.15, t[n][1]], [t[i][0], 41.15, t[i][1]]) } m.cap(t, 41.15)
  if (fine()) { white(m); for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; m.bar([g[i][0], 40.62, g[i][1]], [t[i][0], 41.17, t[i][1]], 0.05, 0.05, 4); m.bar([t[i][0], 41.17, t[i][1]], [t[n][0], 41.17, t[n][1]], 0.05, 0.05, 4); for (const f of [0.25, 0.5, 0.75]) m.bar([g[i][0] + (g[n][0] - g[i][0]) * f, 40.62, g[i][1] + (g[n][1] - g[i][1]) * f], [t[i][0] + (t[n][0] - t[i][0]) * f, 41.17, t[i][1] + (t[n][1] - t[i][1]) * f], 0.035, 0.035, 4) } }
  block(m, BLOCKS.mass, 23.4, 40.6, WALL, { up: 0.7, deck: 0xe2dfd6 }); block(m, BLOCKS.south, 25, 39.4, WALL, { up: 0.6, deck: 0xe2dfd6 })
  // lean-to with red tiles over tall windows on the south side
  paint(m); on(m, [-27.6, -9.9], [-22.6, -9.9], L => slits(m, L, WING - 1, 37.75, 34.9, 37.3, 4, 182)); paint(m); m.quad([-27.6, WING - 1, -15.6], [-27.6, WING - 1, -9.9], [-27.6, 37.75, -9.9], [-27.6, 39.1, -15.6]).quad([-22.6, WING - 1, -9.9], [-22.6, WING - 1, -15.6], [-22.6, 39.1, -15.6], [-22.6, 37.75, -9.9]); m.look({ tex: 25, col: TILE, rough: 0.8, age: 0.5 }).quad([-28, 37.72, -9.4], [-22.2, 37.72, -9.4], [-22.2, 39.2, -15.6], [-28, 39.2, -15.6]); if (fine()) { white(m); slab(m, -28, -22.2, 37.5, 37.72, -9.6, -9.38, '') }
}
/** South side of the hall. guess: no picture shows this wall; side door, high slits, rain pipes and plinth keep to what the other sides have. */
export function south(m: Mesher) {
  if (!fine()) return; on(m, [-28.8, -26.2], [-28.8, -16.5], L => { glaze(m, mids(L, 5, 0.6, 0.6), 34.6, 37.4, -0.02, 1, 3, 190); white(m); slab(m, 0.3, L - 0.3, 34.4, 34.6, 0, 0.14); slab(m, 0.3, L - 0.3, 37.4, 37.55, 0, 0.14); m.look({ tex: 29, col: 0x5b4231, rough: 0.7, age: 0.6 }); q(m, 3.9, 5.8, 26.5, 30.2, 0.03); paint(m, 0xc4b2a0); for (const [x0, x1, y0, y1] of [[3.65, 3.9, 26.5, 30.45], [5.8, 6.05, 26.5, 30.45], [3.9, 5.8, 30.2, 30.45]]) slab(m, x0, x1, y0, y1, 0, 0.14); slab(m, 3.2, 6.5, 30.9, 31.05, 0, 1.3, ''); m.look({ col: 0x3b2a1f, rough: 0.8 }); slab(m, 4.82, 4.88, 26.5, 30.2, 0.03, 0.08, 'ntb') })
  paint(m, 0xb3a190); on(m, [-28.8, -26.2], [-28.8, -16.5], L => slab(m, 0, L, 25, 28.4, 0, 0.06, 'nb')); m.look({ col: 0xd9d5cc, rough: 0.6 }); for (const [x, z, y] of [[-28.92, -25.8, 39.2], [-28.92, -16.9, 39.2], [-17.6, -48.4, 46.2], [-16.4, -51.4, 46.2], [16.4, -46.2, 46.2], [15.2, -50.6, 46.2]]) m.bar([x, 25, z], [x, y, z], 0.07, 0.07, 6)
}
/** Drum, oval roof of dark ribbed sheet. guess: 0.7 m rise in the middle and sheets running front to back. */
export function drum(m: Mesher) {
  const r = outward(DRUM), c: P = [-0.9, -34], k = fine() ? 3 : 1; paint(m, 0xcdbba9).wall(r, 24, RIM, true); m.look({ tex: 25, col: 0x55544f, rough: 0.75, age: 0.7 }); const at = (p: P, f: number): number => m.v(c[0] + (p[0] - c[0]) * f, RIM + 0.05 + 0.7 * (1 - f * f), c[1] + (p[1] - c[1]) * f, 0, 1, 0, p[0] * f, p[1] * f)
  for (let i = 0, up = r; i < up.length; i++) { const a = up[i], b = up[(i + 1) % up.length]; let p = at(a, 1), s = at(b, 1); for (let j = k - 1; j >= 0; j--) { if (!j) { m.tri(p, s, at(c, 0)); break } const u = at(a, j / k), w = at(b, j / k); m.tri(p, s, w).tri(p, w, u); p = u; s = w } }
  if (!fine()) return; m.look({ tex: 28, col: 0x33332f, rough: 0.7, metal: 0.3 }); const o = inset(DRUM, -0.22); m.wall(o, RIM - 0.18, RIM + 0.12, true); for (let i = 0; i < r.length; i++) { const n = (i + 1) % r.length; m.quad([o[i][0], RIM + 0.12, o[i][1]], [o[n][0], RIM + 0.12, o[n][1]], [r[n][0], RIM + 0.06, r[n][1]], [r[i][0], RIM + 0.06, r[i][1]]).quad([r[i][0], RIM - 0.18, r[i][1]], [r[n][0], RIM - 0.18, r[n][1]], [o[n][0], RIM - 0.18, o[n][1]], [o[i][0], RIM - 0.18, o[i][1]]) }
  paint(m, 0xc4b2a0); for (let i = 0; i < r.length; i++) { const n = (i + 1) % r.length, L = dist(r[i], r[n]); if (r[i][1] < -45 && r[n][1] < -45) continue; on(m, r[i], r[n], () => slab(m, L / 2 - 0.02, L / 2 + 0.02, 36, RIM - 0.2, 0, 0.02, 'ntb')) }
}
export function stage(m: Mesher) {
  block(m, STAGEHOUSE, 24, STAGE, 0xcfc2b3, { up: 0.45, t: 0.35, deck: 0xbab7af, cop: 0x5a5852 }); if (!fine()) return
  paint(m, 0xc7b9a9); const S = STAGEHOUSE; for (const [a, b, n] of [[S[1], S[2], 3], [S[2], S[3], 7], [S[3], S[0], 3]] as const) on(m, a, b, L => { for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.25, Math.max(0.25, L * i / n)); slab(m, x - 0.25, x + 0.25, 24, STAGE - 0.5, 0, 0.22) } slab(m, 0, L, STAGE - 0.75, STAGE - 0.45, 0, 0.3) }) // guess: piers of the frame shown on the bare walls
  on(m, S[1], S[2], () => { m.look({ tex: 26, col: 0x6d4634, rough: 0.75, age: 0.6 }); q(m, 4.4, 7.6, 39.6, 45.4, 0.05); paint(m, 0xb7a797); slab(m, 4.1, 4.4, 39.3, 45.7, 0, 0.15); slab(m, 7.6, 7.9, 39.3, 45.7, 0, 0.15); slab(m, 4.1, 7.9, 45.4, 45.7, 0, 0.15); slab(m, 4.1, 7.9, 39.3, 39.6, 0, 0.15) })
  on(m, S[2], S[3], L => { m.look({ tex: 26, col: 0x5b6265, rough: 0.7, age: 0.6 }); q(m, L / 2 - 2.2, L / 2 + 2.2, 27, 31.8, 0.05); paint(m, 0xb7a797); slab(m, L / 2 - 2.8, L / 2 + 2.8, 31.8, 32.15, 0, 1.4, '') }) // guess: stage door at the back
}
/** White walls that sweep round the drum, 1.1 m thick, and the low roofs between them and the drum. */
export function sweeps(m: Mesher) {
  for (const [k, c] of CURVES.entries()) { const s = k ? 1 : -1, back: P[] = c.map(([x, z], i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], L = dist(a, b); return [x - s * Math.abs(b[1] - a[1]) / L * 1.1, z - s * Math.sign(k ? 1 : -1) * Math.abs(b[0] - a[0]) / L * (k ? 0.2 : 0.5)] as P })
    const ring = outward([...c, ...[...back].reverse()]); m.look({ tex: 17, col: 0xe2dcd4, rough: 0.85, age: 0.5 }).wall(ring, 23.4, SWEEP, true); white(m); for (let i = 0; i + 1 < c.length; i++) { const v = [c[i], c[i + 1], back[i + 1], back[i]].map(p => [p[0], SWEEP, p[1]] as [number, number, number]); if (k) m.quad(v[0], v[1], v[2], v[3]); else m.quad(v[3], v[2], v[1], v[0]) }
    const e = back[back.length - 1], lo = outward([...back, [k ? 14 : -15, e[1]], [k ? 14 : -15, -20]]); m.look({ tex: 20, col: 0xb7a18c, rough: 0.95, age: 0.8 }).cap(lo, 38); paint(m); on(m, k ? c[c.length - 1] : [-15, e[1]], k ? [14, e[1]] : c[c.length - 1], L => q(m, 0, L, 23.4, 38.6, 0)); if (!fine()) continue
    m.look({ tex: 17, col: 0xf0ede6, rough: 0.8, age: 0.4 }); for (let i = k ? 0 : 1; i + 1 < c.length; i++) on(m, k ? c[i] : c[i + 1], k ? c[i + 1] : c[i], L => { const n = Math.max(1, Math.round(L / 1.75)); for (let j = 0; j < n; j++) { const x = L * (j + 0.5) / n; m.quad([x - 0.16, 23.4, 0], [x, 23.4, 0.62], [x, SWEEP - 0.5, 0.5], [x - 0.16, SWEEP - 0.5, 0]).quad([x, 23.4, 0.62], [x + 0.16, 23.4, 0], [x + 0.16, SWEEP - 0.5, 0], [x, SWEEP - 0.5, 0.5]).quad([x - 0.16, SWEEP - 0.5, 0], [x, SWEEP - 0.5, 0.5], [x, SWEEP - 0.12, 0.01], [x, SWEEP - 0.12, 0.01]).quad([x, SWEEP - 0.5, 0.5], [x + 0.16, SWEEP - 0.5, 0], [x, SWEEP - 0.12, 0.01], [x, SWEEP - 0.12, 0.01]) } }) }
}
/** Roof terrace behind the entrance front with its white parapet, two angular rooms before the drum, tanks and machines. */
export function terrace(m: Mesher) {
  block(m, DECK, 24, TERRACE, WALL, { up: 1, t: 0.32, deck: 0xb7a695 }); const A: P[] = [[-2.6, -15.8], [-2.8, -13], [-7.5, -11.7], [-12.6, -12.6], [-17, -17], [-15.5, -20]], B: P[] = [[1.4, -15.8], [1.6, -13], [6.2, -11.6], [12.4, -12.2], [16.2, -16.4], [14, -20]]
  for (const r of [A, B]) block(m, r, 40.9, 44.9, 0xc9b7a5, { up: 0.35, t: 0.25, deck: 0xa39482 }); if (!fine()) return
  m.look({ tex: 25, col: 0x4b4640, rough: 0.7 }); m.quad([-9.6, 42.6, -11.86], [-8.4, 42.6, -11.86], [-8.4, 44.2, -11.86], [-9.6, 44.2, -11.86]); m.look({ col: 0xe8e6e0, rough: 0.5 }); for (const [x, z] of [[-18.4, -9.4], [-17.2, -8.6], [-16.4, -9.6], [13.6, -7.8], [14.8, -9]]) m.lathe(x, 41, z, [[0.62, 0], [0.62, 1.2], [0.45, 1.42], [0.2, 1.5], [0.01, 1.52]], 12)
  m.look({ tex: 28, col: 0x8f9492, rough: 0.6, metal: 0.4 }); for (const [x, z] of [[-18.6, -13.2], [-18.6, -14.8], [11, -9.6]]) { m.box(x, 41.1, z, 1.1, 1.3, 1, ''); m.look({ col: 0x2c2f30, rough: 0.6 }); q(m, x - 0.4, x + 0.4, 41.3, 42.2, z + 0.51); m.look({ tex: 28, col: 0x8f9492, rough: 0.6, metal: 0.4 }) }
}
/** Annexes on the north side: two storeys behind, one storey before them with three square windows. */
export function annexes(m: Mesher) {
  block(m, BLOCKS.annex2, 24, 33.6, WALL, { up: 2.2, deck: 0xa08c78 }); block(m, BLOCKS.back2, 24, 34.2, WALL, { up: 0.7, deck: 0xc3ad97 }); block(m, BLOCKS.annex1, 24, 30.9, WALL, { up: 0.75, deck: 0xb0aaa0 }); const wood = (x0: number, x1: number, y0: number, y1: number) => { m.look({ tex: 29, col: 0x5b4231, rough: 0.7, age: 0.5 }); q(m, x0, x1, y0, y1, 0.02); if (!fine()) return; white(m); for (const [a, b, c, d] of [[x0 - 0.12, x0, y0 - 0.1, y1 + 0.1], [x1, x1 + 0.12, y0 - 0.1, y1 + 0.1], [x0, x1, y1, y1 + 0.1], [x0, x1, y0 - 0.1, y0]]) slab(m, a, b, c, d, 0, 0.1); m.look({ col: 0x38281d, rough: 0.8 }); slab(m, (x0 + x1) / 2 - 0.03, (x0 + x1) / 2 + 0.03, y0, y1, 0, 0.05, 'ntb') }
  const a = BLOCKS.annex1, b = BLOCKS.annex2; on(m, a[2], a[3], () => { wood(2.2, 3.5, 27.5, 29.1); wood(6.6, 7.9, 27.4, 28.9); wood(9.9, 11.2, 27.4, 28.9) }); on(m, b[0], b[1], () => { wood(8.6, 9.9, 31, 32.5); wood(10.6, 12.4, 31, 32.5) }); on(m, b[1], b[2], () => { wood(2.4, 3.1, 31.2, 32.4); wood(6.4, 7.1, 31.2, 32.4) }); on(m, BLOCKS.back2[1], BLOCKS.back2[2], () => { wood(1, 2, 26, 28.2); wood(4.8, 5.8, 31.2, 32.4) }); if (fine()) m.look({ col: 0x9aa7b4, rough: 0.4 }).lathe(24.4, 31.4, -54, [[0.75, 0], [0.75, 1.3], [0.5, 1.6], [0.01, 1.7]], 12); on(m, a[3], a[4], () => { wood(1.4, 2.1, 28.2, 29.3); wood(5, 6, 26, 28.1) })
}
/** Raised yard and ramps with round ends beside the north annexes. */
export const YARD: readonly P[] = [[23.6, -42.3], [37, -42.3], [38.3, -30], [37.6, -17.6], [24, -16.6]], RAMP: readonly P[] = [[29, -10.8], [37.6, -10.6], [40.6, -11.6], [42.4, -14], [43.2, -18], [43.8, -26], [44, -34], [43.2, -37.4], [41, -39.4], [37.2, -39.6]]
export function yard(m: Mesher) {
  block(m, YARD, 23, 27.95, 0xc9b9a7, { up: 0.95, deck: 0xb9b2a6 }); m.look({ tex: 20, col: 0xb9b2a6, rough: 0.95, age: 0.7 }).cap(outward([...RAMP, [30, -30]]), 26.35); m.look({ tex: 18, col: 0xc9b9a7, rough: 0.9, age: 0.6 })
  const wall = (p: readonly P[], y0: number, y1: number) => { for (let i = 0; i + 1 < p.length; i++) on(m, p[i], p[i + 1], L => { m.look({ tex: 18, col: 0xc9b9a7, rough: 0.9, age: 0.6 }); m.box(L / 2, y0, 0, L + 0.16, y1 - y0, 0.24, 'b'); if (fine()) { white(m); m.box(L / 2, y1, 0, L + 0.24, 0.09, 0.36, 'b') } }) }; wall(RAMP, 23, 27.45); if (!fine()) return
  wall([[40.3, -15.6], [40.9, -24], [41.1, -34.4]], 26, 27.35); m.look({ tex: 13, col: 0x7f9a55, rough: 1 }); for (const [a, b, c, d] of [[29.6, 36.4, -27.6, -20.6], [26, 30.4, -37.2, -33.6]]) { m.quad([a, 27.04, d], [b, 27.04, d], [b, 27.04, c], [a, 27.04, c]) } wall([[29.4, -20.4], [36.6, -20.4], [36.6, -27.8], [29.4, -27.8], [29.4, -20.4]], 26.9, 27.3)
}
/** Fan of 14 steps between the corner towers up to the sill, with a block at each end. */
export const FAN = { c: [-0.9, -7] as P, r: 13.5, n: 14, tread: 0.34, rise: 0.165 }
const meet = (r: number, s: 0 | 1): number => { const [a, b] = s ? [TOWERS[1][0], TOWERS[1][1]] : [TOWERS[0][2], TOWERS[0][1]], dx = b[0] - a[0], dz = b[1] - a[1], ex = a[0] - FAN.c[0], ez = a[1] - FAN.c[1], A = dx * dx + dz * dz, B = 2 * (ex * dx + ez * dz), D = B * B - 4 * A * (ex * ex + ez * ez - r * r), t = (-B + Math.sqrt(D)) / (2 * A); return Math.atan2(ez + dz * t, ex + dx * t) }
/** Points of the fan at radius r from the south tower to the north one. */
export const arc = (r: number, n: number): P[] => { const a = meet(r, 0), b = meet(r, 1); return Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [FAN.c[0] + r * Math.cos(t), FAN.c[1] + r * Math.sin(t)] as P }) }
export function steps(m: Mesher) {
  const n = fine() ? 18 : 8, top = arc(FAN.r, n), stone = (i: number) => m.look({ tex: 22, col: i % 2 ? 0xc6b793 : 0xcfc19f, rough: 0.8, age: 0.6 }); m.look({ tex: 6, col: 0xaaa59c, rough: 0.8, age: 0.6 }).cap([[-9.9, 0], [-4.7, -1.4], [4.7, -1.4], [9.9, 0], ...[...top].reverse()], SILL)
  if (!fine()) { const o = arc(FAN.r + FAN.n * FAN.tread, n); stone(0); for (let i = 0; i < n; i++) m.quad([o[i][0], SILL - 2.4, o[i][1]], [o[i + 1][0], SILL - 2.4, o[i + 1][1]], [top[i + 1][0], SILL, top[i + 1][1]], [top[i][0], SILL, top[i][1]]); return }
  let p = top; for (let k = 0; k <= FAN.n; k++) { const y = SILL - k * FAN.rise, low = k === FAN.n ? y - 0.7 : y - FAN.rise; stone(1); m.look({ tex: 22, col: 0xa89a78, rough: 0.85, age: 0.7 }).wall(p, low, y); if (k === FAN.n) break; const o = arc(FAN.r + (k + 1) * FAN.tread, n); stone(k); for (let i = 0; i < n; i++) m.quad([o[i][0], low, o[i][1]], [o[i + 1][0], low, o[i + 1][1]], [p[i + 1][0], low, p[i + 1][1]], [p[i][0], low, p[i][1]], o[i][0], o[i][1], o[i + 1][0], p[i][1]); p = o }
  m.look({ tex: 17, col: 0xd9cfbc, rough: 0.85, age: 0.6 }); for (const e of [p[0], p[n]]) m.box(e[0] + (e[0] < 0 ? 0.5 : -0.4), SILL - 3.2, e[1] + 0.2, 1.5, 2.1, 1.3, 'b')
}
