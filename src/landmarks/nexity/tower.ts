import type { Mesher } from '../../core/mesh'
import { BUCKET, GLASS, PATTERN } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { type P, rnd, Side, T10, T20, T30 } from './frame'
/**
 * The office storeys of the three Nexity towers. Counted on the award photos and the owner's aerial pictures: 20 rows of offices over a ground floor and a mezzanine (22 storeys, as published);
 * from the top: 3 rows over the full width, 2 rows of planted terrace at the outer corner, 15 rows of a box that stands 0.9 m proud. Panes are 1.1 m wide; upright fins stand on every second joint and jump by one pane from storey to storey.
 */
export const H = 4.2, ROWS = 20, BOX = 15, TOP = 17, PARAPET = 1.6
export interface Tower { sof: number; /** corners: outer front, inner front, inner back, outer back */ c: readonly P[]; mirror: boolean; seed: number }
/** Underside of the lowest office storey and, 85.6 m over it, the roof edge: towers 10 and 30 are level (award photo); tower 20 within 2 m of them in the aerial pictures. */
export const TEN: Tower = { sof: 38.4, c: [T10[0], T10[1], T10[2], T10[3]], mirror: false, seed: 10 }
export const THIRTY: Tower = { sof: 38.4, c: [T30[1], T30[0], T30[3], T30[2]], mirror: true, seed: 30 }
export const SOF20 = 40
export const roofOf = (sof: number) => sof + ROWS * H + PARAPET
export interface Walls { front: Side; side: Side; plaza: Side; back: Side }
/** front and side count from the outer front corner, plaza from the inner front corner, back from the outer back corner. */
export const walls = (m: Mesher, t: Tower): Walls => { const [o, i, j, k] = t.c, w = (a: P, b: P) => t.mirror ? new Side(m, b, a, true) : new Side(m, a, b)
  return { front: w(o, i), side: t.mirror ? new Side(m, o, k) : new Side(m, k, o, true), plaza: w(i, j), back: t.mirror ? new Side(m, k, j) : new Side(m, j, k, true) } }
/** Set back of the body behind the box, plaza face: at the roof, at the fold 5.2 storeys up, at the soffit. */
export const BACK = 0.9, LEAN = 0.85, FOLD = 5.2, CUTIN = 5.5
/** Box and slot along the front and along the long side, measured on tower 30 in the owner's picture 31 (about 1 m); depth of the slot and of the terrace. */
export const BF = 28.6, SF = 29.4, BS = 32, SS = 34.4, SLOT = 3.5, DEEP = 5.4
const WHITE = 0xe6e8e6, FIN = 0xc3c8c6, BAND = 0x59635f, WARM = 0xffe2b0, STONE = 0x9a9994
const pane = (m: Mesher, seed: number, o: { spandrel?: number; joints?: number } = {}, lit = 0.42) => m.glass(PANE.darkGreen[0], PANE.darkGreen[1], lit, seed, { spandrel: 0.28, joints: 1, ...o })
/** Fins of one field: every second joint, on the fronts shifted by one pane in every other storey, on the long sides (`thin`) slim and in line, as the owner's pictures 02 and 31 show. The strong ones are blades that change depth from foot to head (`FOOTD`, `HEADD`), which gives the slanted brackets of picture 31; the edge carries a line of warm light. `end(y)`: how far the wall reaches at that height. */
const FOOTD = 0.62, HEADD = 0.24
function fins(w: Side, u0: number, u1: (y: number) => number, k0: number, k1: number, sof: number, z: number, top = 0, thin = false) {
  const m = w.m, W = thin ? 0.09 : 0.2, D0 = thin ? 0.3 : FOOTD, D1 = thin ? 0.3 : HEADD, blade = (u: number, a: number, b: number, dir: number) => { const x = w.x(u); (w.flip ? -dir : dir) > 0 ? m.quad([x, a, z + D0], [x, a, z], [x, b, z], [x, b, z + D1]) : m.quad([x, a, z], [x, a, z + D0], [x, b, z + D1], [x, b, z]) }
  for (const lit of [false, true]) { m.look(lit ? { col: thin ? 0x93a09f : 0xb9c0be, rough: 0.45, metal: 0.1, glow: thin ? 0.2 : 0.34, age: 0.15 } : { col: thin ? FIN : 0xe0e3e1, rough: 0.45, metal: 0.1, age: 0.2 })
    for (let k = k0; k < k1; k++) { const a = sof + k * H + 0.12, b = k === ROWS - 1 ? sof + ROWS * H + top : a + H - 0.24, e = Math.min(u1(a), u1(b)) - 0.3
      for (let u = u0 + 0.55 + (thin ? 0 : k % 2) * 1.1; u < e; u += 2.2) if (lit) w.q(u - W / 2, u + W / 2, a, b, z + D0, z + D1); else { blade(u - W / 2, a, b, -1); blade(u + W / 2, a, b, 1) } } }
}
/** Grey sill bands, one a storey, 1.2 m of 4.2 as counted in picture 02. */
const bands = (w: Side, u0: number, u1: (y: number) => number, k0: number, k1: number, sof: number, z: number) => { w.m.look({ col: BAND, rough: 0.32, metal: 0.3, age: 0.2 }); for (let k = k0 + 1; k <= k1; k++) { const y = sof + k * H; w.q(u0, Math.min(u1(y), u1(y - 1)), y - 1.12, y + 0.08, z + 0.05) } }
/**
 * Opening windows of the box, recessed panes whose reveals are lit: one upright side, the lower and the upper edge. Counted in pictures 02 and 31: 15 a row on the long side (2.05 m apart),
 * 6 or 5 on the front (4.4 m), there every other storey is shifted by half of that. guess: tower 20 keeps 2.44 m.
 */
function windows(w: Side, L: number, sof: number, dense: boolean, seed: number, rows = BOX, d = dense ? 2.05 : 4.4) {
  const m = w.m, at: [number, number][] = []; for (let k = 0; k < rows; k++) for (let u = (k % 2 ? dense ? 0.42 : 0.85 : 0.35) * d; u < L - 1.2; u += d) at.push([u, sof + k * H + 0.3])
  pane(m, seed + 7, { spandrel: 0, joints: 0 }, 0.6); for (const [u, y] of at) w.q(u + 0.06, u + 0.96, y, y + 2.6, 0.03, 0.03, 0, 0, 1, 0.98)
  m.look({ col: 0xd2d4cd, rough: 0.4, glow: 0.72, age: 0.1 }); for (const [u, y] of at) { w.box(u, u + 0.1, y, y + 2.7, 0, 0.12, 'btn'); w.q(u + 0.87, u + 0.96, y, y + 2.7, 0.1); w.q(u + 0.1, u + 0.96, y, y + 0.09, 0.1); w.q(u + 0.1, u + 0.96, y + 2.62, y + 2.7, 0.1) }
}
/** A tree or shrub in a planter up here: leaves as a rough ball, drawn small. The plants system only plants on the ground. */
export function shrub(m: Mesher, x: number, y: number, z: number, r: number, h: number, seed: number) { m.look({ tex: TEX.lawn, col: [0x4d6b33, 0x5b7a3a, 0x3f5c2f][Math.floor(rnd(seed) * 3)], tri: true, rough: 0.95, age: 0.2 }); m.lathe(x, y, z, [[0.12 * r, 0], [0.75 * r, h * 0.3], [r, h * 0.55], [0.6 * r, h * 0.88], [0.02, h]], 7) }
/** Head of a stone column that spreads into quarter arches to one or both sides (pictures 02 and 31). */
export function spread(s: Side, u: number, y1: number, z0: number, z1: number, half: number, R: number, H: number, dirs: readonly number[] = [-1, 1]) {
  const m = s.m, N = 4, e = (i: number) => half + R * (1 - Math.cos(Math.PI / 2 * i / N)), d = (i: number) => y1 - 0.22 - H * (1 - Math.sin(Math.PI / 2 * i / N))
  for (const k of dirs) for (let i = 0; i < N; i++) { const p = [s.x(u + k * e(i)), d(i)], q = [s.x(u + k * e(i + 1)), d(i + 1)], [l, r] = p[0] < q[0] ? [p, q] : [q, p]
    m.quad([l[0], l[1], z1], [r[0], r[1], z1], [r[0], y1, z1], [l[0], y1, z1]).quad([r[0], r[1], z0], [l[0], l[1], z0], [l[0], y1, z0], [r[0], y1, z0]).quad([l[0], l[1], z0], [r[0], r[1], z0], [r[0], r[1], z1], [l[0], l[1], z1]) }
}
/** The planted terrace two storeys high between box and top storeys: L-shaped, on the front and on the long side. */
function sky(m: Mesher, t: Tower, w: Walls, near: boolean) {
  const y0 = t.sof + BOX * H, y1 = t.sof + TOP * H
  w.front.in(() => { m.look({ tex: TEX.footpath_tile, col: 0xb9b6ac, rough: 0.8 }); w.front.deck(0, BF, -DEEP, 0, y0); w.front.deck(BF, SF, -DEEP, -SLOT, y0); m.look({ col: 0xc9a673, rough: 0.6, glow: 0.3, age: 0.1 }); w.front.deck(BACK, BF, -DEEP, -BACK, y1, false); m.look({ col: 0x2b3233, rough: 0.6 }); w.front.deck(BF, SF, -DEEP, -BACK, y1, false); pane(m, t.seed + 5, {}, 0.7); w.front.g(DEEP, SF, DEEP, SF, y0, y1, -DEEP, -DEEP, t.sof, H) })
  w.side.in(() => { m.look({ tex: TEX.footpath_tile, col: 0xb9b6ac, rough: 0.8 }); w.side.deck(DEEP, BS, -DEEP, 0, y0); w.side.deck(BS, SS, -DEEP, -SLOT, y0); m.look({ col: 0xc9a673, rough: 0.6, glow: 0.3, age: 0.1 }); w.side.deck(DEEP, BS, -DEEP, -BACK, y1, false); m.look({ col: 0x2b3233, rough: 0.6 }); w.side.deck(BS, SS, -DEEP, -BACK, y1, false); pane(m, t.seed + 6, {}, 0.7); w.side.g(DEEP, SS, DEEP, SS, y0, y1, -DEEP, -DEEP, t.sof, H) })
  if (!near) return
  const edge = (s: Side, L: number, from: number) => s.in(() => {
    m.look({ col: WHITE, rough: 0.5, age: 0.3 }); s.box(0, L, y0 - 0.3, y0 + 0.12, -0.25, 0.1, 'bn'); m.glass(GLASS.clear[0], 0.3, 0, t.seed, { rooms: 5, spandrel: 0, joints: 1 }); s.q(0.1, L, y0 + 0.12, y0 + 1.2, -0.08, -0.08, 0, 0, L / 1.4, 1); m.look({ col: 0x8b9294, rough: 0.35, metal: 0.6 }); s.box(0, L, y0 + 1.2, y0 + 1.26, -0.12, -0.04, 'n')
    m.look({ tex: TEX.granite_clad, col: 0xa3a5a1, rough: 0.55, age: 0.3 }); for (const u of from ? [12.5, 23.5] : [2, 12.5]) { s.box(u - 0.55, u + 0.55, y0, y1, -2.5, -1.4, 'bt'); spread(s, u, y1 - 0.02, -2.5, -1.4, 0.55, 3, 2.6, u < 3 ? [1] : [-1, 1]) }; if (from) spread(s, 2, y1 - 0.02, -2.5, -1.4, 0.55, 3, 2.6, [1])
    m.look({ tex: TEX.granite_clad, col: 0x7d7a73, rough: 0.6 }); s.box(from + 3, L - 0.5, y0, y0 + 0.55, -1.15, -0.35, 'b')
    for (let u = from + 3.8, i = 0; u < L - 1; u += 1.7 + rnd(i + t.seed) * 1.5, i++) shrub(m, s.x(u), y0 + 0.5, -0.75, 0.5 + rnd(i * 3 + t.seed) * 0.35, 0.9 + rnd(i * 5 + from) * (i % 4 === 1 ? 3.4 : 0.9), i * 7 + t.seed)
    m.look({ col: 0xfff0d0, glow: 1, rough: 0.5, age: 0 }); for (let u = from + 2.5; u < L; u += 4) for (const z of [-2, -4.2]) s.deck(u - 0.15, u + 0.15, z - 0.15, z + 0.15, y1 - 0.01, false)
  }); edge(w.front, BF, 0); edge(w.side, BS, DEEP)
}
/** Front (`k` 0) and long side (1): box with single windows, dark slot, field with fins; above both the three storeys that run through. */
export function street(m: Mesher, t: Tower, w: Walls, k: number, near: boolean) {
  const s = k ? w.side : w.front, B = k ? BS : BF, S = k ? SS : SF, y = (r: number) => t.sof + r * H, fold = y(FOLD), roof = y(ROWS)
  // the inner edge of the front follows the leaning plaza face; the long side ends at the back wall
  const end = (h: number) => k ? s.L - 0.02 : s.L - (h < fold ? CUTIN * (fold - h) / (fold - t.sof) : LEAN * (h - fold) / (roof - fold))
  s.in(() => {
    pane(m, t.seed + k); s.g(0, B, 0, B, y(0), y(BOX), 0, 0, t.sof, H)
    const tint = near ? PANE.darkGreen[0] : 0x3b514d; const field = () => m.glass(tint, PANE.darkGreen[1], 0.42, t.seed + 2 + k, { spandrel: 0.28, joints: 1 })
    field(); s.g(S, end(y(0)), S, end(fold), y(0), fold, -BACK, -BACK, t.sof, H); s.g(S, end(fold), S, end(y(TOP)), fold, y(TOP), -BACK, -BACK, t.sof, H); s.g(BACK, end(y(TOP)), BACK, end(roof), y(TOP), roof, -BACK, -BACK, t.sof, H)
    m.glass(0x10191a, 0.4, 0.2, t.seed, { spandrel: 0.3 }); s.g(B, S, B, S, y(0), y(BOX), -SLOT, -SLOT, t.sof, H); s.r(B, 0, -SLOT, y(0), y(BOX), 1, 3, BOX); s.r(S, -BACK, -DEEP, y(0), y(TOP), -1, 4, TOP)
    m.look({ col: 0x3a4244, rough: 0.4, metal: 0.3 }); if (k) s.r(0, 0, -BACK, y(TOP), y(TOP) + 0.01, -1)
    if (!near) return
    bands(s, S, end, 0, TOP, t.sof, -BACK); bands(s, BACK, end, TOP, ROWS, t.sof, -BACK); bands(s, 0, () => B, 0, BOX, t.sof, 0)
  })
}
export const streetFins = (m: Mesher, t: Tower, w: Walls, k: number) => { const s = k ? w.side : w.front, roof = t.sof + ROWS * H, fold = t.sof + FOLD * H, end = (h: number) => k ? s.L : s.L - (h < fold ? CUTIN * (fold - h) / (fold - t.sof) : LEAN * (h - fold) / (roof - fold)); s.in(() => { fins(s, k ? SS : SF, end, 0, TOP, t.sof, -BACK, 0, !!k); fins(s, BACK, end, TOP, ROWS, t.sof, -BACK, PARAPET - 0.3, !!k) }) }
export const streetWindows = (m: Mesher, t: Tower, w: Walls) => { w.front.in(() => windows(w.front, BF, t.sof, false, t.seed)); w.side.in(() => windows(w.side, BS, t.sof, true, t.seed + 1)) }
/** Face to the plaza between the towers: no fins; leans out from the roof to a fold, then cuts back to the foot. */
export function plaza(m: Mesher, t: Tower, w: Walls, near: boolean) {
  const s = w.plaza, y = (r: number) => t.sof + r * H, roof = y(ROWS), fold = y(FOLD), L = s.L
  s.in(() => {
    m.glass(0x23423f, 0.48, 0.42, t.seed + 11, { spandrel: 0.3, joints: 1 }); s.g(BACK, L, BACK, L, fold, roof, 0, -LEAN, t.sof, H); m.glass(0x162a29, 0.5, 0.5, t.seed + 12, { spandrel: 0.15, joints: 1 }); s.g(BACK, L, BACK, L, y(0), fold, -CUTIN, 0, t.sof, H)
    if (!near) return
    m.look({ col: 0x86a09d, rough: 0.3, metal: 0.25, age: 0.2 }); for (let k = 6; k <= ROWS; k++) { const h = y(k), z = (q: number) => -LEAN * (q - fold) / (roof - fold) + 0.05; s.q(BACK, L, h - 0.62, h + 0.12, z(h - 0.62), z(h + 0.12)) }
    m.look({ col: 0x0d1416, rough: 0.6 }); for (const k of [8, 11, 14, 17]) s.q(L - 13, L - 4.5, y(k) + 0.5, y(k) + 1.15, 0.02 - LEAN * (y(k) - fold) / (roof - fold))
    // edges of the lower facet: a line of light runs up the front edge and along the fold
    m.look({ col: 0xf2efe4, rough: 0.4, glow: 0.8, age: 0.1 }); s.q(BACK, L, fold - 0.07, fold + 0.07, 0.03); m.bar([s.x(BACK), y(0), -CUTIN + 0.05], [s.x(BACK), fold, 0.05], 0.09, 0.09, 4)
  })
}
/** Rear wall: glass with strong fins at both ends (seen on towers 10 and 30 in the owner's picture 26), grey metal with a dark louvre between; it begins 14.5 m from the outer corner. guess: where it ends, and the louvre. */
export function rear(m: Mesher, t: Tower, w: Walls, near: boolean) {
  const s = w.back, y = (r: number) => t.sof + r * H, roof = y(ROWS), fold = y(FOLD), a = 14.5, b = 40, end = (h: number) => s.L - (h < fold ? CUTIN * (fold - h) / (fold - t.sof) : LEAN * (h - fold) / (roof - fold))
  s.in(() => { pane(m, t.seed + 14); s.g(BACK, a, BACK, a, y(0), roof, 0, 0, t.sof, H); s.g(b, end(y(0)), b, end(fold), y(0), fold, 0, 0, t.sof, H); s.g(b, end(fold), b, end(roof), fold, roof, 0, 0, t.sof, H); m.look({ tex: TEX.corrugated, col: 0x9da2a2, rough: 0.5, metal: 0.3, age: 0.35 }); s.q(a, 25, y(0), roof, 0.12); s.q(28.5, b, y(0), roof, 0.12); m.look({ col: 0x1b2022, rough: 0.7 }); s.q(25, 28.5, y(0), roof, -0.3); if (near) { bands(s, BACK, () => a, 0, ROWS, t.sof, 0); bands(s, b, end, 0, ROWS, t.sof, 0); fins(s, BACK, () => a, 0, ROWS, t.sof, 0, PARAPET - 0.3); fins(s, b, end, 0, ROWS, t.sof, 0, PARAPET - 0.3); m.look({ tex: PATTERN.slats, pitch: 0.42, fill: 0.5, col: 0x6b7274, rough: 0.5 }, BUCKET.CUT); s.q(25, 28.5, y(0), roof, 0.02) } })
}
/** Underside with lamps, roof slab, parapet with a thin projecting ledge, and the terrace. */
export function lids(m: Mesher, t: Tower, w: Walls, near: boolean) {
  const f = w.front, D = w.side.L, L = f.L, r = roofOf(t.sof)
  f.in(() => {
    m.look({ col: 0x8d918f, rough: 0.6, glow: 0.06, age: 0.2 }); f.deck(0, BF, -BS, 0, t.sof, false); f.deck(BF, L - CUTIN, -BS, -BACK, t.sof, false); f.deck(BACK, L - CUTIN, -D, -BS, t.sof, false)
    m.look({ tex: TEX.concrete, col: 0xc9c8c2, rough: 0.9, age: 0.5 }); f.deck(BACK, L - LEAN, -D, -BACK, r - 1.1)
  })
  // body behind the parapet: outer face in glass colour, white inside and on top
  for (const [s, a, b, z] of [[f, BACK, L - LEAN, -BACK], [w.side, BACK, D, -BACK], [w.plaza, BACK, D, -LEAN], [w.back, BACK, L - LEAN, 0]] as const) s.in(() => {
    pane(m, t.seed + 3, { spandrel: 0.5 }, 0); s.q(a, b, r - PARAPET, r, z, z, 0, 0, (b - a) / 1.1, 0.4); m.look({ col: WHITE, rough: 0.55, age: 0.35 }); s.box(a - (near ? 0.5 : 0), b + (near ? 0.5 : 0), r - 0.24, r, z - 0.5, z + 0.55, near ? '' : 'nb'); m.quad([s.x(s.flip ? a : b), r - 1.1, z - 0.4], [s.x(s.flip ? b : a), r - 1.1, z - 0.4], [s.x(s.flip ? b : a), r - 0.2, z - 0.4], [s.x(s.flip ? a : b), r - 0.2, z - 0.4])
  })
  sky(m, t, w, near)
}
/** Tower 20: the long slab behind. Box with a terrace on top towards Knowledge City Road, banded glass on the long side to the plaza with one dark notch. The north-west side has a pale ribbed core 24 to 63 m from the west corner with a dark slot, between two grooves (owner's picture 26);
 * the north-east end is dark glass with four recessed ledges by the north corner (picture 31). guess: the three lower ledges round the corner on the north-west side. */
const CORE = [24.4, 41.6, 43.8, 63, 65.5] as const, NOTCH = [4, 8, 12, 18] as const
export const B20 = 23.4, N20 = 25.9
export const walls20 = (m: Mesher) => ({ end: new Side(m, T20[3], T20[0]), se: new Side(m, T20[0], T20[1]), ne: new Side(m, T20[1], T20[2]), nw: new Side(m, T20[2], T20[3], true) })
/** Recessed ledge: dark opening over a pale rail. */
const recess = (s: Side, a: number, b: number, y: number, z: number) => { s.m.look({ col: 0x0b1012, rough: 0.7 }); s.q(a, b, y + 0.75, y + 3.1, z + 0.08); s.m.look({ col: 0xc9cecb, rough: 0.5, age: 0.3 }); s.box(a, b, y + 0.45, y + 0.8, z, z + 0.4, 'n') }
export function twenty(m: Mesher, near: boolean) {
  const w = walls20(m), sof = SOF20, y = (r: number) => sof + r * H, r = roofOf(sof), roof = y(ROWS), L = w.end.L, D = w.se.L
  w.end.in(() => {
    pane(m, 21); w.end.g(0, L, 0, L, y(0), y(BOX), 0, 0, sof, H); w.end.g(BACK, L - BACK, BACK, L - BACK, y(TOP), roof, -BACK, -BACK, sof, H); pane(m, 22, {}, 0.7); w.end.g(BACK, L - BACK, BACK, L - BACK, y(BOX), y(TOP), -DEEP, -DEEP, sof, H)
    m.look({ tex: TEX.footpath_tile, col: 0xc6c4bb, rough: 0.8 }); w.end.deck(0, L, -DEEP, 0, y(BOX)); m.look({ col: 0xc9a673, rough: 0.6, glow: 0.3, age: 0.1 }); w.end.deck(BACK, L - BACK, -DEEP, -BACK, y(TOP), false); m.look({ col: 0x8d918f, rough: 0.6, glow: 0.06, age: 0.2 }); w.end.deck(0, L, -B20, 0, sof, false); w.end.deck(BACK, L - BACK, -D, -B20, sof, false)
    m.look({ tex: TEX.concrete, col: 0xd6d5cf, rough: 0.9, age: 0.4 }); w.end.deck(BACK, L - BACK, -D, -BACK, r - 1.1)
    if (!near) return
    bands(w.end, 0, () => L, 0, BOX, sof, 0); bands(w.end, BACK, () => L - BACK, TOP, ROWS, sof, -BACK)
    m.look({ col: WHITE, rough: 0.5, age: 0.3 }); w.end.box(0, L, y(BOX) - 0.35, y(BOX) + 1.05, -0.3, 0.08, 'bn'); m.look({ tex: TEX.granite_clad, col: STONE, rough: 0.5 }); for (const u of [2, 13.5, 25.5, 37]) w.end.box(u - 0.5, u + 0.5, y(BOX), y(TOP), -2.3, -1.3, 'bt')
    for (let i = 0; i < 17; i++) shrub(m, 1.6 + i * 2.2, y(BOX), -0.95, 0.55 + rnd(i) * 0.3, 1.4 + rnd(i + 40) * (i % 5 === 2 ? 3 : 0.9), i + 50)
  })
  for (const s of [w.se, w.nw]) s.in(() => {
    const k = s === w.se ? 0 : 1; pane(m, 23 + k); s.g(0, B20, 0, B20, y(0), y(BOX), 0, 0, sof, H); s.g(DEEP, B20, DEEP, B20, y(BOX), y(TOP), -BACK, -BACK, sof, H); s.g(BACK, B20, BACK, B20, y(TOP), roof, -BACK, -BACK, sof, H)
    const N0 = k ? CORE[4] : N20, G1 = k ? CORE[0] : N20; m.glass(0x23423f, 0.48, 0.42, 25 + k, { spandrel: 0.3, joints: 1 }); s.g(N0, D, N0, D, y(0), roof, -BACK, -BACK, sof, H); m.glass(0x10191a, 0.4, 0.2, 27, { spandrel: 0.3 }); s.g(B20, G1, B20, G1, y(0), roof, -SLOT, -SLOT, sof, H); if (k) s.g(CORE[3], N0, CORE[3], N0, y(0), roof, -SLOT, -SLOT, sof, H); s.r(B20, 0, -SLOT, y(0), y(BOX), 1, 3, BOX); s.r(B20, -BACK, -SLOT, y(BOX), roof, 1, 3, 5); s.r(N0, -BACK, -SLOT, y(0), roof, -1, 3, ROWS); if (k) { const [a, b, c, d] = CORE, t = r - 0.26; m.look({ tex: TEX.corrugated, col: 0x9ea8a6, rough: 0.55, metal: 0.2, age: 0.35 }); s.q(a, b, y(0), t, 0.1); s.q(c, d, y(0), t, 0.1); s.r(a, 0.1, -SLOT, y(0), t, -1); s.r(d, 0.1, -SLOT, y(0), t, 1); s.deck(a, d, -BACK, 0.1, t); m.look({ col: 0x14191b, rough: 0.7 }); s.q(b, c, y(0), t, -0.8); s.r(b, 0.1, -0.8, y(0), t, 1); s.r(c, 0.1, -0.8, y(0), t, -1) } m.look({ col: 0x8d918f, rough: 0.6 }); s.deck(DEEP, B20, -BACK, 0, y(BOX))
    if (near) { bands(s, 0, () => B20, 0, BOX, sof, 0); m.look({ col: 0x86a09d, rough: 0.3, metal: 0.25, age: 0.2 }); for (let r = 0; r <= ROWS; r++) s.q(N0, D, y(r) - 0.62, y(r) + 0.1, 0.05 - BACK); if (k) for (const n of NOTCH) recess(s, D - 18, D - BACK, y(n), -BACK) }
  })
  w.ne.in(() => { const s = w.ne; pane(m, 28); s.g(BACK, L - BACK, BACK, L - BACK, y(0), roof, 0, 0, sof, H); if (near) { bands(s, BACK, () => L - BACK, 0, ROWS, sof, 0); for (const n of NOTCH) recess(s, 25, L - BACK, y(n), 0) } })
  for (const [s, a, b, z] of [[w.end, BACK, L - BACK, -BACK], [w.se, BACK, D, -BACK], [w.nw, BACK, D, -BACK], [w.ne, BACK, L - BACK, 0]] as const) s.in(() => { pane(m, 29, { spandrel: 0.5 }, 0); s.q(a, b, r - PARAPET, r, z, z, 0, 0, (b - a) / 1.1, 0.4); m.look({ col: WHITE, rough: 0.55, age: 0.35 }); s.box(a - (near ? 0.5 : 0), b + (near ? 0.5 : 0), r - 0.24, r, z - 0.5, z + 0.55, near ? '' : 'nb') })
}
export const twentyWindows = (m: Mesher) => { const w = walls20(m); w.end.in(() => windows(w.end, w.end.L, SOF20, true, 20, BOX, 2.44)); w.se.in(() => windows(w.se, B20, SOF20, true, 26, BOX, 2.44)) }
