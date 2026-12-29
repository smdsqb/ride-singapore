import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { letters } from '../../build/letters'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { cheek, fine, inset, low, lump, on, type P, pane, parapet, q, slab } from './frame'
/**
 * The First by DSR: two equal towers in one line, about 5 m between them. 25 balcony storeys of 3.7 m over a dark ground floor; the corners were measured in the owner's picture 23 (camera solved, +-2 m),
 * the step in the west side and the piers in KartaView 10828969/143. White slab edges, tied from floor to floor by S-shaped ramps: which storey has which ramp is read off storey by storey down to where Profound hides it.
 */
export const G0 = 8.2, FH = 3.7, NF = 25, K = (k: number) => G0 + k * FH, ROOF = K(NF)
const D: P = [-0.24, 0.9708], W: P = [-0.9708, -0.24], O: readonly P[] = [[-876.1, 1203.6], [-889, 1255.8]]
/** Length, width, where the west side steps back, and by how much; depth of the balconies. */
const LEN = 48.6, WID = 22, STEP = 23, BACK = 5, DEEP = 1.9, PIT = 0.35, LIP = 0.25
const at = (t: number, s: number, w: number): P => [O[t][0] + s * D[0] + w * W[0], O[t][1] + s * D[1] + w * W[1]]
/** Corners from the south end of the east side on: SE, NE, NW, step, step, SW. */
export const ringOf = (t: number): P[] => [at(t, LEN, 0), at(t, 0, 0), at(t, 0, WID), at(t, STEP, WID), at(t, STEP, WID - BACK), at(t, LEN, WID - BACK)]
const white = (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: 0xe7e8e4, rough: 0.6, age: 0.3 }), dark = (m: Mesher, seed: number) => m.glass(0x27323a, 0.34, 0.45, seed, { spandrel: 0.06, rooms: ROOMS.flat, joints: 1 })
type Ramp = readonly [x: number, dir: 1 | -1]
/** S-shaped ramp from the edge of floor k to the next: dir 1 rises to the right, -1 falls. */
function ramp(m: Mesher, x: number, k: number, dir: 1 | -1, run: number, z0: number, z1: number, t = 0.52) {
  const y0 = K(k) - 0.05, y1 = K(k + 1) - 0.05, U = fine() ? [0, 0.2, 0.8, 1] : [0.08, 0.92], V = fine() ? [0, 0.12, 0.88, 1] : [0, 1], a: number[][] = [], b: number[][] = []
  U.forEach((u, i) => {
    const X = x + run * (dir > 0 ? u : 1 - u), Y = y0 + (y1 - y0) * V[i], p = Math.max(0, i - 1), n = Math.min(U.length - 1, i + 1), ex = (U[n] - U[p]) * run, ey = (V[n] - V[p]) * (y1 - y0), L = Math.hypot(ex, ey) || 1, nx = -ey / L * dir * t / 2, ny = ex / L * t / 2
    a.push([X - nx, Y - ny]); b.push([X + nx, Y + ny]) // a: lower edge, b: upper edge
  })
  for (let i = 0; i + 1 < U.length; i++) {
    const [l, r] = dir > 0 ? [i, i + 1] : [i + 1, i]
    m.quad([a[l][0], a[l][1], z1], [a[r][0], a[r][1], z1], [b[r][0], b[r][1], z1], [b[l][0], b[l][1], z1]); if (!fine()) continue
    m.quad([b[l][0], b[l][1], z1], [b[r][0], b[r][1], z1], [b[r][0], b[r][1], z0], [b[l][0], b[l][1], z0]).quad([a[l][0], a[l][1], z0], [a[r][0], a[r][1], z0], [a[r][0], a[r][1], z1], [a[l][0], a[l][1], z1])
  }
}
/** Ramps of the glass field in the east side, from the top storey down; 14 are read off the picture. guess: the lowest 11 go on in the same manner. */
const L_ = 4.7, R_ = 11.5, U_ = 6.4
const EAST: readonly Ramp[] = [[R_, -1], [L_, -1], [R_, -1], [L_, -1], [U_, 1], [R_, -1], [U_, 1], [R_, -1], [L_, -1], [U_, 1], [R_, -1], [U_, 1], [L_, -1], [R_, -1], [U_, 1], [R_, -1], [U_, 1], [L_, -1], [R_, -1], [U_, 1], [R_, -1], [L_, -1], [U_, 1], [R_, -1], [U_, 1]]
/** Relief on the closed wall beside the north corner: two columns that repeat every four storeys (read off for storeys 10 to 24). */
const LEFT = [-1, 0, 1, -1] as const, RIGHT = [-1, 1, 1, 0] as const
/** North side, left and right of the pier, from the top; read off the street photo down to storey 13. guess: they repeat below that. */
const NORTH: readonly (readonly Ramp[])[] = [[[2.3, -1], [14.2, 1]], [[12.5, -1]], [[3, 1], [18, -1]], [[4.6, -1], [14, -1]], [[2.3, 1], [17.9, -1]], [[2.5, 1], [14.2, -1]], [[4.6, -1], [17.3, 1]], [[3.2, 1]], [[0.8, -1], [17.3, -1]], [[4.6, 1], [13.3, 1]], [[2.6, -1], [17, 1]], [[4.4, 1], [14.3, 1]]]
/** West side in its two parts. guess: the order; that both directions alternate is seen. */
const WEST: readonly (readonly Ramp[])[] = [[[5.6, 1], [16.6, -1]], [[8.2, -1], [17.6, -1]], [[5.4, 1], [16.4, 1]], [[5.2, -1], [17.6, -1]], [[7.6, -1], [16.6, 1]], [[5.6, 1], [17.2, -1]], [[7.8, -1], [16.4, -1]]]
/** Slab edge with its deep under side, one to a floor. */
function edges(m: Mesher, x0: number, x1: number) { white(m); for (let k = 0; k <= NF; k++) if (fine()) slab(m, x0, x1, K(k) - PIT, K(k) + LIP, -DEEP, 0, 'new'); else q(m, x0, x1, K(k) - PIT, K(k) + LIP + 0.1, 0) }
function rails(m: Mesher, x0: number, x1: number) { if (!fine()) return; m.look({ tex: PATTERN.bars, pitch: 1.3, fill: 0.07, col: 0xaeb8bb, rough: 0.35 }, BUCKET.CUT); for (let k = 0; k < NF; k++) q(m, x0, x1, K(k) + LIP, K(k) + 1.3, -0.14); m.look({ col: 0xc9cfd0, rough: 0.4 }); for (let k = 0; k < NF; k++) q(m, x0, x1, K(k) + 1.26, K(k) + 1.33, -0.12) }
/** Closed white bands two metres high with a dark slot between: the ends of the towers. */
function bands(m: Mesher, x0: number, x1: number, seed: number, z = 0.45) {
  if (!fine() && x1 - x0 < 6) { m.look({ col: 0x9da2a3, rough: 0.7 }); q(m, x0, x1, K(0), ROOF, 0); return } dark(m, seed); pane(m, x0, x1, K(0), ROOF, -0.25, 1.5, K(0), FH); white(m); for (let k = 0; k <= NF; k++) { const y0 = K(k) - 0.4, y1 = K(k) + (k < NF ? 1.55 : LIP); if (fine()) slab(m, x0, x1, y0, y1, -0.25, z); else q(m, x0, x1, y0, y1, z) }
}
export const east = (t: number) => (m: Mesher) => on(m, at(t, LEN, 0), at(t, 0, 0), L => {
  const a = 9.6, b = 26, c = 36.6, d = 46.1, s = 11 + t * 7
  bands(m, 0, a, s); edges(m, a, L); dark(m, s + 1); pane(m, a, b, K(0), ROOF, -DEEP, 2.05, K(0), FH); white(m); if (fine()) { cheek(m, a, K(0), ROOF, -DEEP, -0.25, 1); cheek(m, b, K(0), ROOF, -DEEP, -0.12, -1) } rails(m, a, b)
  white(m); EAST.forEach(([x, dir], i) => ramp(m, a + x, NF - 1 - i, dir, 2.9, -0.45, 0.02))
  // nine narrow windows to a storey between ten fins
  m.glass(0x222a30, 0.3, 0.3, s + 2, { spandrel: 0, rooms: ROOMS.flat, joints: 0 }); pane(m, b, c, K(0), ROOF, -0.6, (c - b) / 9, K(0), FH); white(m)
  const p = (c - b) / 9; for (let i = 0; i <= 9; i++) { const x = b + i * p, w = i % 9 ? 0.33 : 0.42; if (fine()) slab(m, Math.max(b, x - w), Math.min(c, x + w), K(0), ROOF, -0.6, -0.1, 'nbt'); else q(m, Math.max(b, x - w), Math.min(c, x + w), K(0), ROOF, -0.1) } if (fine()) for (let k = 0; k < NF; k++) slab(m, b, c, K(k) + LIP, K(k) + 0.95, -0.6, -0.14, 'nbew')
  m.look({ tex: TEX.plaster_clean, col: 0xb7babb, rough: 0.8, age: 0.4 }); q(m, c, d - 1.1, K(0), ROOF, -0.3); m.look({ tex: TEX.plaster_clean, col: 0xc9c2b4, rough: 0.8 }); q(m, d, L, K(0), ROOF, -DEEP); white(m); q(m, d - 1.1, d, K(0), ROOF, -0.12); if (!fine()) return
  m.look({ tex: TEX.plaster_clean, col: 0xc9c2b4, rough: 0.8 }); cheek(m, d, K(0), ROOF, -DEEP, -0.12, 1); white(m)
  for (let k = 0; k < NF; k++) { const i = (NF - 1 - k) % 4, l = LEFT[i], r = RIGHT[i]; if (l) ramp(m, c + 1.4, k, l, 2.6, -0.3, 0); if (r) ramp(m, c + 5.8, k, r, 2.6, -0.3, 0) }
  m.look({ col: 0x1b2024, rough: 0.5 }); for (let k = 0; k < NF; k++) q(m, c + 4.6, c + 5.2, K(k) + 1.2, K(k) + 2.3, -0.27)
})
/** Side with open balconies all along: dark glass behind, piers, ramps. */
function open(m: Mesher, L: number, seed: number, piers: readonly number[], list: readonly (readonly Ramp[])[]) {
  dark(m, seed); pane(m, 0, L, K(0), ROOF, -DEEP, 2, K(0), FH); edges(m, 0, L); rails(m, 0, L); white(m); for (const x of piers) if (fine()) slab(m, x - 0.6, x + 0.6, K(0), ROOF, -DEEP, 0.16, 'nbt'); else q(m, x - 0.6, x + 0.6, K(0), ROOF, 0.1)
  for (let k = 0; k < NF; k++) for (const [x, dir] of list[(NF - 1 - k) % list.length]) if (x + 2.9 < L && (fine() || piers[0] < 12)) ramp(m, x, k, dir, 2.9, -0.45, 0.02)
}
/** North side: open on the north tower. On the south tower, across the gap, closed bands (seen in the street photo). */
export const north = (t: number) => (m: Mesher) => on(m, at(t, 0, 0), at(t, 0, WID), L => { if (t) bands(m, 0, L, 41); else open(m, L, 43, [9.7], NORTH) })
export const west = (t: number) => (m: Mesher) => {
  on(m, at(t, 0, WID), at(t, STEP, WID), L => open(m, L, 45 + t, [13.9], WEST)); on(m, at(t, STEP, WID - BACK), at(t, LEN, WID - BACK), L => open(m, L, 47 + t, [13.2], WEST)); on(m, at(t, STEP, WID), at(t, STEP, WID - BACK), L => bands(m, 0, L, 49 + t, 0))
}
/** guess: closed bands like the north side of the other tower; only its eastern corner can be seen. */
export const south = (t: number) => (m: Mesher) => on(m, at(t, LEN, WID - BACK), at(t, LEN, 0), L => bands(m, 0, L, 51 + t))
/** Dark ground floor set back under the first slab. guess: its glass, piers and height of the rooms. */
export const base = (t: number) => (m: Mesher, ctx: Ctx) => {
  const r = ringOf(t), i = inset(r, 1.6), lo = low(ctx, r); m.glass(0x1a2226, 0.46, 0.6, 5, { spandrel: 0.1, rooms: ROOMS.lobby, joints: 2 }).wall(i, lo, K(0) - PIT, true, 1 / 2.4, 1 / 4.4); if (!fine()) return
  white(m).cap(r, K(0) - PIT - 0.02, false); m.look({ tex: TEX.granite_clad, col: 0x8f9294, rough: 0.6, age: 0.5 }); r.forEach((a, k) => on(m, a, r[(k + 1) % r.length], L => { const n = Math.max(1, Math.round(L / 8)); for (let j = 0; j < n; j++) slab(m, L * j / n + 0.15, L * j / n + 1.05, lo, K(0) - PIT, -1.5, -0.5, 'nbt') }))
}
/** Roof: white walls round a sunk terrace, lattice of dark steel over the plant, lift head, and the board with the name in gold on black. */
export const roof = (t: number) => (m: Mesher) => {
  const r = ringOf(t), box = inset(r, 1.4), top = ROOF + 4.3; white(m).cap(r, ROOF + LIP + 0.012); m.wall(box, ROOF + LIP, top, true); parapet(m, box, ROOF + 1.6, top, 0.35, 0xdadcd9, t ? 0xc9a48e : 0xb2afa8)
  const put = (s: number, w: number, y: number, l: number, h: number, d: number) => { const p = at(t, s, w); lump(m, p[0], y, p[1], l, h, d, 14) }
  m.look({ tex: TEX.plaster_stained, col: 0xdfe1de, rough: 0.7, age: 0.4 }); if (t) { put(43.5, 12, ROOF + 1.6, 5, 7, 5); put(20, 8, ROOF + 1.6, 13, 5, 14) } else { put(14, 13, ROOF + 1.6, 10, 4.4, 12); put(4.5, 5, ROOF + 1.6, 6, 4.8, 5) }
  const sign = (a: P, b: P, x0: number, x1: number) => on(m, a, b, () => {
    m.look({ col: 0x17191b, rough: 0.5 }); slab(m, x0, x1, top - 1, top + 2.3, -1.36, -1.1, ''); if (!fine()) return; m.look({ col: 0xd0a35c, rough: 0.4, metal: 0.4, glow: 0.8 }); letters(m, 'THE FIRST', x0 + (x1 - x0) * 0.36, top - 0.3, -1.1, 1.75, 0.12); letters(m, 'BY DSR', x0 + (x1 - x0) * 0.84, top - 0.2, -1.1, 0.95, 0.1)
  })
  if (t) sign(r[2], r[3], 1.6, 17.6); else sign(r[1], r[2], 6.8, 20.5); if (!fine()) return
  m.look({ col: 0x4c5256, rough: 0.7, metal: 0.3 }); for (let i = 0; i < 16; i++) put(t ? 13.4 + i * 0.9 : 25 + i * 0.95, t ? 8 : 9, top + (t ? 2.4 : 0.2), t ? 13 : 12, 0.34, 0.16)
}
/** guess: a low clubhouse on the plot's east side. An outline drawn by a machine stands there in Overture; Profound hides the place in every picture. Three plain floors in the towers' colours. */
export const CLUB: readonly P[] = [[-867.5, 1272], [-855.5, 1227.4], [-876.4, 1221.9], [-881, 1239.6], [-884, 1250], [-882.5, 1268]], CLUBTOP = 15.4
export function club(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, CLUB); CLUB.forEach((a, i) => on(m, a, CLUB[(i + 1) % CLUB.length], L => { dark(m, 61 + i); pane(m, 0, L, lo, CLUBTOP - 0.8, -0.5, 2, 4.4, 3.5); white(m); for (let k = 0; k < 4; k++) { const y = 4.2 + k * 3.5, y0 = k ? y - 0.35 : lo, y1 = y + (k === 3 ? 0.68 : 0.55); if (fine()) slab(m, 0, L, y0, y1, -0.5, 0); else q(m, 0, L, y0, y1, 0) } }))
  parapet(m, CLUB, CLUBTOP - 0.7, CLUBTOP, 0.5, 0xdadcd9, 0xa8a59d)
}
