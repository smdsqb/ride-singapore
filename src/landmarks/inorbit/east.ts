// Lake side: copper folded screen, window groups, roof garden, big sign, LED wall, white band with its net of joints, grey base.
// Every position was read off the 2025-01-06 photo from the far bank (18.5 px a metre); modules and rows were counted there.
import { GLASS, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { bush, palm } from './green'
import { C, NE, SE, face, rail, reveal, wall, type Hole, type Lv, type V3 } from './site'
import { inorbit, quarters } from './word'
export const N = 68, LEN = 173.5, P = LEN / 80, LED0 = N * P, ROW = 3.95
/** Runs of modules by row, [a, b) in modules; low = only the lower half of the module is there. */
const RUNS: { r: number; a: number; b: number; low?: boolean }[] = [
  { r: 0, a: 0, b: 68 }, { r: 1, a: 0, b: 0.5 }, { r: 2, a: 0, b: 0.5 }, { r: 3, a: 0, b: 0.5 },
  { r: 1, a: 7, b: 13.5 }, { r: 1, a: 13.5, b: 16, low: true }, { r: 1, a: 28, b: 30.5, low: true }, { r: 1, a: 30.5, b: 36.5 }, { r: 1, a: 44, b: 49.5 }, { r: 1, a: 63, b: 68 },
  { r: 2, a: 7, b: 16 }, { r: 2, a: 28, b: 36.5 }, { r: 2, a: 44, b: 49.5 }, { r: 2, a: 63, b: 68 },
  { r: 3, a: 7, b: 16 }, { r: 3, a: 16, b: 28, low: true }, { r: 3, a: 28, b: 36.5 }, { r: 3, a: 44, b: 68 },
]
/** Fins of the rows with odd numbers stand half a module further on, so the white diamonds interlock (lake photo). Calls f with the middle of every fin and the half to draw: 0 both, -1 left, 1 right. */
const fins = (r: { r: number; a: number; b: number }, f: (c: number, side: number) => void) => { const off = r.r % 2 / 2, on = (v: number) => v > r.a && v < r.b; for (let c = Math.ceil(r.a - 0.5 - off) + off; c - 0.5 < r.b; c++) { const l = on(c - 0.25), q = on(c + 0.25); if (l || q) f(c, l && q ? 0 : l ? -1 : 1) } }
const top = (S: number, r: number) => S - 0.45 - r * ROW
/** One folded scale, read off the lake photo at 56 px a metre and checked on the owner's pictures 04 and 30: a light triangle on each side of the crease, turned to the sky, whose tips stand out; under them
 *  a dark shield, a sharp point at the top and broad at the foot, that falls back to the wall; over every white gap a small facet that leads up to the crease of the row above. side -1 or 1 = only that half. */
const PIN = 0.53, YP = 1.55, YG = 3.42, YB = ROW, YC = 3.46, ZA = 0.62, ZP = 0.95, ZG = 0.5, ZC = 0.15
function fin(m: Mesher, x: number, y: number, side: number, low: boolean, foot: boolean) {
  const w = P / 2; m.look({ col: C.copper, rough: 0.5, metal: 0.2, age: 0.25 }); if (!low) m.quad([x - 0.022, y - YP, 0.605], [x + 0.022, y - YP, 0.605], [x + 0.022, y - 0.05, ZA + 0.02], [x - 0.022, y - 0.05, ZA + 0.02]).quad([x - 0.022, y - YC, ZC + 0.03], [x + 0.022, y - YC, ZC + 0.03], [x + 0.022, y - YP, 0.605], [x - 0.022, y - YP, 0.605])
  for (const s of [-1, 1]) { if (side && s !== side) continue
    const T = (a: V3, b: V3, c: V3) => { if (s < 0) [b, c] = [c, b]; const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], v = (q: V3) => m.v(q[0], q[1], q[2], n[0], n[1], n[2], q[0], q[1]); m.tri(v(a), v(b), v(c)) }
    const Q = (a: V3, b: V3, c: V3, d: V3) => s > 0 ? m.quad(a, b, c, d) : m.quad(b, a, d, c)
    const A: V3 = [x, y, ZA], K: V3 = [x, y - YP, 0.58], O: V3 = [x + s * w, y, ZA], I: V3 = [x + s * PIN, y - YP, ZP], G: V3 = [x + s * w, y - YG, ZG], B: V3 = [x + s * w, y - YB, ZA], F: V3 = [x, y - YC, ZC], back = (q: V3): V3 => [q[0], q[1], q[2] - 0.13]
    if (!low) { m.look({ col: C.copper, rough: 0.5, metal: 0.2, age: 0.25 }); T(A, I, O); m.look({ col: C.copperMid, rough: 0.55, metal: 0.2, age: 0.25 }); T(A, O, [x + s * w, y + ROW - YC, ZC]); m.look({ col: C.copperDark, rough: 0.55, metal: 0.2, age: 0.25 }); T(A, K, I); Q(I, O, back(O), back(I)) } else m.look({ col: C.copperDark, rough: 0.55, metal: 0.2, age: 0.25 })
    T(K, F, I); T(I, F, G); T(F, B, G); Q(G, I, back(I), back(G)) // the folded edges of the sheet on the gap side
    if (foot) { m.look({ col: C.copperMid, rough: 0.6, metal: 0.2 }); Q([x, y - YC - 0.02, 0.02], [x + s * w, y - YB - 0.02, 0.02], B, F) } }
}
const holes = (S: number) => ({ // [x0, x1, y0, y1] of each opening; across from the perspective of the 68 fins on the lake photo, good to 0.3 m
  A: [[1.3, 8.2, S - 8.3, S - 4.6], [8.7, 15.2, S - 8.3, S - 4.6], [1.3, 8.2, S - 13.8, S - 9.7], [8.7, 15.2, S - 13.8, S - 9.7], [1.1, 8.2, S - 19, S - 15.2], [8.7, 17, S - 19, S - 15.2]] as Hole[],
  up: [[29.4, 34.4, S - 6.8, S - 4.6], [35, 43.3, S - 8.3, S - 4.6], [43.8, 52, S - 8.3, S - 4.6], [52.5, 60.6, S - 8.3, S - 4.6], [61.2, 66, S - 6.8, S - 4.6]] as Hole[],
  low: [[35, 43.3, S - 13.8, S - 9.7], [43.8, 52, S - 13.8, S - 9.7], [52.5, 60.6, S - 13.8, S - 9.7]] as Hole[],
  B: [[79.4, 86.8, S - 8.3, S - 4.6], [88, 95.3, S - 8.3, S - 4.6], [79.4, 86.8, S - 13.8, S - 9.7], [88, 95.3, S - 13.8, S - 9.7], [79.4, 86.8, S - 19, S - 15.2], [88, 95.7, S - 19, S - 15.2]] as Hole[],
})
const lowest = (L: Lv) => Math.min(L.g(...SE), L.g(...NE)) - 1
/** One warm lamp at every joint of the copper screen: distance from the south corner, height, distance from the wall. At night they are four dotted lines across the lake. */
export function lamps(S: number): [number, number, number][] { const o: [number, number, number][] = []; for (let k = 0; k < N; k++) o.push([(k + 0.5) * P, S + 0.04, 0.17]); for (const r of RUNS) { const off = r.r % 2 ? 0 : 0.5; for (let k = Math.ceil(r.a - off) + off; k <= r.b + 1e-6; k++) o.push([k * P, top(S, r.r) - ROW, 0.64]) }; return o }
/** Ring pattern in the square panel at the left end of the sign. */
function art(m: Mesher, S: number, z: number, glow: number, n: number) {
  const NAVY = 0x2b2566, OR = 0xf08a4a, YEL = 0xf3c93c, BLUE = 0x3a57a8, x = 113.6, y = S - 7.97, edge = (a: number) => { const c = Math.cos(a), s = Math.sin(a); return Math.min(Math.abs((c > 0 ? 1.28 : 5.6) / (c || 1e-6)), Math.abs((s > 0 ? 3.2 : 3.4) / (s || 1e-6))) }
  m.push().move(x, y, 0); quarters(m, [0, 0.55, 0.95, 1.6, 2.1, 2.5, 3.3, 3.7, 4.7], [[NAVY, NAVY, NAVY, NAVY], [YEL, YEL, YEL, YEL], [YEL, OR, YEL, OR], [NAVY, BLUE, OR, NAVY], [YEL, NAVY, NAVY, YEL], [OR, BLUE, OR, OR], [NAVY, NAVY, NAVY, NAVY], [OR, OR, OR, OR]], edge, z, glow, n); m.pop()
}
export function eastFar(m: Mesher, L: Lv) {
  const S = L.S, W1 = S - 24.1, lo = lowest(L), b = holes(S); face(m, L, SE, NE)
  m.look({ col: C.white, age: 0.3 }).quad([0, W1, 0], [LEN, W1, 0], [LEN, S - 2.3, 0], [0, S - 2.3, 0]); m.look({ col: C.greyE, age: 0.4 }).quad([0, lo, 0], [LEN, lo, 0], [LEN, W1, 0], [0, W1, 0])
  m.glass(0x54666c, 0.35, 0.9, 7, { rooms: ROOMS.shop }); for (const h of [...b.A, ...b.up, ...b.low, ...b.B]) m.quad([h[0], h[2], 0.06], [h[1], h[2], 0.06], [h[1], h[3], 0.06], [h[0], h[3], 0.06], 0, 0, 5, 1)
  for (const r of RUNS) fins(r, (v, side) => { const c = v * P, y = top(S, r.r), l = side > 0 ? 0 : 1, q = side < 0 ? 0 : 1, x0 = c - l * P / 2, x1 = c + q * P / 2, i0 = c - l * PIN, i1 = c + q * PIN, yp = y - YP; if (!r.low) m.look({ col: C.copper, rough: 0.55 }).quad([i0, yp, 0.6], [i1, yp, 0.6], [x1, y + 0.2, 0.3], [x0, y + 0.2, 0.3])
    m.look({ col: C.copperDark, rough: 0.6 }).quad([x0, y - YB, 0.2], [x1, y - YB, 0.2], [i1, yp, 0.62], [i0, yp, 0.62]); if (!r.low && !side) { const z = 0.64, V = (x: number, h: number) => m.v(x, h, z, 0, 0, 1, x, h); m.tri(V(i0, yp), V(i1, yp), V(c, y)) } })
  m.look({ col: C.blue, glow: 0.6 }).box(122.15, S - 11.5, 0.5, 28.7, 6.9, 0.5, 'bnt'); inorbit(m, 116.6, S - 10.15, 0.78, 4.4, 0, C.yellow, C.yellow, 1, 4); art(m, S, 0.8, 0.7, 2)
  m.look({ col: 0x566377, glow: 1, rough: 0.5 }).box((LED0 + LEN) / 2, S - 16, 0.3, LEN - LED0, 15.2, 0.6, 'n'); m.pop()
}
/** The lake side in pieces, in building order; each sets its own frame. */
export const EAST: ((m: Mesher, L: Lv) => void)[] = [walls, ...[[0, 1], [1, 6], [6, 12], [12, 18]].map(([a, b]) => (m: Mesher, L: Lv) => screen(m, L, a, b)), edges, glazing, garden, signs]
function walls(m: Mesher, L: Lv) {
  const S = L.S, W1 = S - 24.1, lo = lowest(L), b = holes(S), glazed = [...b.A, ...b.low, ...b.B], base: Hole[] = []; face(m, L, SE, NE)
  // Car park openings: four groups of three (narrow, wide, narrow) and under them long ones at ground level, from the owner's picture 30 (camera solved on the screen's corners, +-0.5 m).
  for (let i = 0; i < 4; i++) { const x = 115.2 + i * 10.85; base.push([x, x + 2.1, S - 32.2, S - 30.6], [x + 2.45, x + 6.65, S - 32.2, S - 30.6], [x + 7, x + 9.2, S - 32.2, S - 30.6]); if (i < 3) base.push([x + 1.95, x + 8.9, S - 36, S - 34.3]) }
  // White wall behind the screen; its parapet stops half way up row one, so sky and the dome show through the points.
  m.look({ tex: TEX.plaster_clean, col: C.white, age: 0.3 }); wall(m, 0, LEN, W1, S - 2.35, [...glazed, ...b.up]); for (const h of glazed) reveal(m, h, 1.2)
  m.box(LEN / 2, S - 2.43, -0.15, LEN, 0.08, 0.3, 'bs').quad([LEN, S - 4.4, -0.3], [0, S - 4.4, -0.3], [0, S - 2.35, -0.3], [LEN, S - 2.35, -0.3])
  m.look({ tex: TEX.plaster_stained, col: C.greyE, age: 0.45 }); wall(m, 0, LEN, lo, W1, base); for (const h of base) reveal(m, h, 0.5)
  m.look({ col: 0x23272b, rough: 0.6 }); for (const h of base) { m.quad([h[0], h[2], -0.5], [h[1], h[2], -0.5], [h[1], h[3], -0.5], [h[0], h[3], -0.5]); m.box((h[0] + h[1]) / 2, h[2], -0.3, 0.08, h[3] - h[2], 0.08, 'btn') }
  m.pop()
}
function screen(m: Mesher, L: Lv, from: number, to: number) {
  const S = L.S; face(m, L, SE, NE)
  for (const r of RUNS.slice(from, to)) { fins(r, (c, side) => fin(m, c * P, top(S, r.r), side, !!r.low, r.r === 0 || r.r === 3)); if (r.low) m.look({ col: C.copperMid, rough: 0.6 }).box((r.a + r.b) / 2 * P, top(S, r.r) - YP - 0.04, 0.42, (r.b - r.a) * P, 0.07, 0.84, 'bn') }
  m.pop()
}
/** Steel posts behind the top row and the closing strips beside the openings. */
function edges(m: Mesher, L: Lv) {
  const S = L.S; face(m, L, SE, NE)
  m.look({ col: C.steel, rough: 0.6 }); for (let k = 0; k < N; k++) m.box((k + 0.5) * P, S - 2.35, -0.05, 0.07, 1.9, 0.07, 'bt')
  m.look({ col: C.copperMid, rough: 0.6, metal: 0.2 }); for (const [x, a, c] of [[15.2, 4.5, 16.2], [1.15, 4.5, 16.2], [79.3, 4.5, 16.2], [95.4, 4.5, 16.2], [34.8, 8.5, 13.8], [60.75, 8.5, 13.8], [LED0, 0, 16.2]]) m.box(x, S - c, 0.35, 0.12, c - a, 0.7, 'n')
  m.pop()
}
/** Glass 1.2 m back, with frames and a glass rail in front. */
function glazing(m: Mesher, L: Lv) {
  const b = holes(L.S); face(m, L, SE, NE)
  const bay = (h: Hole, n: number, seed: number, rooms: number, tint: number, mirror: number) => { m.glass(tint, mirror, 0.92, seed, { rooms, spandrel: 0.06, joints: 0 }).quad([h[0], h[2], -1.2], [h[1], h[2], -1.2], [h[1], h[3], -1.2], [h[0], h[3], -1.2], 0, 0, n, 1); m.look({ col: 0x4b5256, rough: 0.4, metal: 0.6 }); for (let i = 1; i < n; i++) m.box(h[0] + (h[1] - h[0]) * i / n, h[2], -1.16, 0.07, h[3] - h[2], 0.08, 'btn'); m.box((h[0] + h[1]) / 2, h[2] + (h[3] - h[2]) * 0.78, -1.17, h[1] - h[0], 0.06, 0.06, 'bnew'); rail(m, h[0], h[1], h[2], -0.12) }
  b.A.forEach((h, i) => bay(h, 6, 10 + i, i === 2 || i === 3 ? ROOMS.shop : ROOMS.lobby, i === 2 || i === 3 ? 0xcfe2e0 : 0xb9cbd0, 0.34)); b.B.forEach((h, i) => bay(h, i % 2 ? 6 : 7, 30 + i, ROOMS.shop, i === 0 ? 0xcfe2e0 : 0xb9cbd0, 0.34))
  b.low.forEach((h, i) => bay(h, 3, 50 + i, ROOMS.lobby, 0x6b6a66, 0.15))
  m.pop()
}
/** Roof garden on the upper floor: planted terrace with tables along the rail. */
function garden(m: Mesher, L: Lv) {
  const S = L.S, b = holes(S); face(m, L, SE, NE)
  const g0 = 29.4, g1 = 66, gy = S - 8.3, d = 5.5; m.look({ tex: TEX.footpath_tile, col: 0xb5aa98 }).quad([g0, gy, -0.35], [g1, gy, -0.35], [g1, gy, -d], [g0, gy, -d]); m.glass(...GLASS.blue, 0.7, 61, { rooms: ROOMS.lobby, spandrel: 0.05 }).quad([g0, gy, -d], [g1, gy, -d], [g1, S - 4.4, -d], [g0, S - 4.4, -d], 0, 0, 24, 1)
  m.look({ tex: TEX.plaster_clean, col: C.white }); for (const h of b.up) { reveal(m, h, 0.35); if (h[2] > gy + 0.1) m.quad([h[1], gy, -0.35], [h[0], gy, -0.35], [h[0], h[2], -0.35], [h[1], h[2], -0.35]) } for (const h of b.up.slice(1, 4)) rail(m, h[0], h[1], gy, -0.12)
  for (let i = 0; i < 26; i++) { const x = g0 + 0.8 + i * 1.4, z = -1.9 - (i * 7 % 5) * 0.55; if (i % 4 === 1) palm(m, x, gy, z, 1.9 + (i * 3 % 4) * 0.35); else bush(m, x, gy, z, 0.45 + (i * 5 % 4) * 0.12, 0.9 + (i * 3 % 5) * 0.22, i) }
  m.pop()
}
/** Blue panels with raised yellow letters with white edges and plain rings at the left, LED wall, downpipes, way out of the car park. */
function signs(m: Mesher, L: Lv) {
  const S = L.S, W1 = S - 24.1, lo = lowest(L); face(m, L, SE, NE)
  m.look({ col: 0x2a2e36, rough: 0.7 }).box(122.15, S - 11.55, 0.55, 28.8, 7, 0.7, 'n'); m.look({ tex: TEX.acp_panel, col: C.blue, rough: 0.4, glow: 0.32, age: 0.2 }).quad([107.8, S - 11.5, 0.93], [136.5, S - 11.5, 0.93], [136.5, S - 4.6, 0.93], [107.8, S - 4.6, 0.93]); inorbit(m, 116.6, S - 10.15, 0.93, 4.4, 0.3, C.yellow, 0xf6f4ee, 0.9, 12); art(m, S, 0.95, 0.4, 8); m.look({ col: 0x1c3f86, age: 0 }).quad([114.88, S - 11.5, 0.94], [114.94, S - 11.5, 0.94], [114.94, S - 4.6, 0.94], [114.88, S - 4.6, 0.94])
  // LED wall: cabinet and frame; the moving picture is drawn by art.ts.
  m.look({ tex: TEX.acp_panel, col: 0x3a4454, rough: 0.5, age: 0.2 }).box((LED0 + LEN) / 2, S - 16, 0.28, LEN - LED0, 15.25, 0.62, 'n'); m.look({ col: 0x20242a }).box((LED0 + LEN) / 2, S - 16.1, 0.4, LEN - LED0, 0.14, 0.7, 'n')
  m.look({ col: 0x9aa0a4, rough: 0.5 }); for (const x of [17, 34.4, 34.75, 42.8, 52.3, 61.4, 97, 125.2]) m.bar([x, lo, 0.1], [x, W1, 0.1], 0.07, 0.07, 6); m.look({ col: 0xd3d5d4, rough: 0.5 }); for (const x of [25.9, 87.35]) m.bar([x, lo, 0.1], [x, W1 + 7.6, 0.1], 0.08, 0.08, 6)
  for (const x of [9.4, 113.6]) { const y = L.g(SE[0] + 44.5 * x / LEN, SE[1] - 167.7 * x / LEN); m.look({ col: 0xb9beBF, rough: 0.6, age: 0.4 }).box(x, y - 0.4, 0.2, 2.1, 2.5, 0.4).look({ col: 0x2a2e31, rough: 0.8 }); for (const d of [-0.6, 0, 0.6]) m.box(x + d, y + 1.45, 0.405, 0.36, 0.36, 0.02, 'nb') } // pale switch cabinets at the foot of the wall, picture 30
  // Parking exit to the lane. guess: its exact place; the mapped lane widens here.
  const ex = 57, ey = L.g(SE[0] + 44.5 * ex / LEN, SE[1] - 167.7 * ex / LEN); m.look({ col: 0x16181a, rough: 1 }).quad([ex - 3.4, ey - 0.3, 0.02], [ex + 3.4, ey - 0.3, 0.02], [ex + 3.4, ey + 3, 0.02], [ex - 3.4, ey + 3, 0.02]); m.look({ col: 0xd8dadb }).box(ex, ey + 3, 0.5, 7.6, 0.5, 1, 'n').look({ col: 0xf0c022 }).box(ex, ey + 2.72, 0.95, 6.6, 0.14, 0.1).look({ col: 0xfff6e0, glow: 0.8 }).box(ex, ey + 2.95, 0.3, 4.5, 0.05, 0.2, 't')
  m.pop()
}
/** Hairlines and small things of the lake side, drawn when somebody is close. */
export function eastFine(m: Mesher, L: Lv) {
  const S = L.S, W0 = S - 16.2, W1 = S - 24.1, b = holes(S), ex = 57, ey = L.g(SE[0] + 44.5 * ex / LEN, SE[1] - 167.7 * ex / LEN); face(m, L, SE, NE)
  // Joints of the white band: level lines and diagonals that run up and down from the middle line, 4 m apart (vertices read off the lake photo).
  m.look({ col: 0x8f8d88, rough: 0.9, age: 0 }); const ym = (W0 + W1) / 2 - 0.15, q = 3.99, e = 0.03; for (const y of [W0 - 0.35, ym]) m.quad([0, y, 0.012], [LEN, y, 0.012], [LEN, y + 0.05, 0.012], [0, y + 0.05, 0.012])
  for (let i = 0; i < 42; i++) for (const yb of [W1, W0 - 0.35]) { const x = 2.9 + i * q, ya = ym; if (yb > ym && (x < 17 || x > 77 && x < 95.7)) continue; for (const h of [x, x + q]) { const a: V3 = [h - e, ya, 0.012], b: V3 = [h + e, ya, 0.012], c: V3 = [x + q / 2 + e, yb, 0.012], d: V3 = [x + q / 2 - e, yb, 0.012]; if (yb > ya) m.quad(a, b, c, d); else m.quad(d, c, b, a) } }
  m.look({ col: 0xb9b5a8 }); for (const [x, y] of [[24.6, W0 - 1.5], [24.6, W1 + 1.1], [16.2, ym - 0.3], [81.6, ym - 0.7], [106.3, ym]]) m.box(x, y, 0.04, 1.2, 0.4, 0.08, 'n')
  // White balls at the joints; every ball is a lamp at night.
  m.look({ col: 0xfff2da, rough: 0.4, glow: 1, age: 0 }); const ball = (x: number, y: number, z: number) => { const r = 0.08, D = m.v(x, y, z + r, 0, 0, 1, 0, 0); for (let i = 0; i < 4; i++) { const p = i * 1.5708 + 0.785, t = p + 1.5708; m.tri(m.v(x + Math.cos(p) * r, y + Math.sin(p) * r, z, Math.cos(p), Math.sin(p), 0.3, 0, 0), m.v(x + Math.cos(t) * r, y + Math.sin(t) * r, z, Math.cos(t), Math.sin(t), 0.3, 0, 0), D) } }
  for (const [x, y, z] of lamps(S)) ball(x, y, z)
  b.low.forEach((h, i) => { const w = h[1] - h[0]; m.look({ col: 0xe6e6e2, rough: 0.6 }) // pull-down screens: white battens
    for (let k = 1; k <= 7; k++) for (const [a, c] of i ? [[0, 0.49], [0.51, 1]] : [[0.35, 0.66], [0.68, 1]]) { const y = h[2] + 0.55 * k; m.quad([h[0] + w * a, y, -0.35], [h[0] + w * c, y, -0.35], [h[0] + w * c, y + 0.035, -0.35], [h[0] + w * a, y + 0.035, -0.35]) }
    for (let k = 0; k < 3; k++) m.look({ col: 0xb06a35, rough: 0.35, metal: 0.7 }).lathe(h[0] + 1.6 + k * 2.7, h[2] + 2.35, -0.8, [[0.6, 0], [0.5, 0.22], [0.25, 0.38], [0.05, 0.42]], 10).look({ col: 0xffd9a0, glow: 1 }).box(h[0] + 1.6 + k * 2.7, h[2] + 2.3, -0.8, 0.5, 0.05, 0.5, 't') })
  const gy = S - 8.3; // tables of the roof garden
  m.look({ tex: TEX.plywood, col: 0xa98a62 }); for (let i = 0; i < 11; i++) { const x = 36.1 + i * 2.3; if (Math.abs(x - 43.55) < 0.8 || Math.abs(x - 52.25) < 0.8) continue; m.box(x, gy + 0.72, -0.95, 0.9, 0.05, 0.7).box(x, gy, -0.95, 0.07, 0.72, 0.07, 'bt'); for (const s of [-1, 1]) m.box(x + s * 0.72, gy + 0.42, -0.95, 0.42, 0.05, 0.42).box(x + s * 0.92, gy + 0.44, -0.95, 0.04, 0.45, 0.42) }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) m.look({ col: i % 2 ? 0x1a1a1a : 0xf0c022, rough: 0.7 }).box(ex + s * 3.5, ey - 0.2 + i * 0.3, 0.2, 0.3, 0.3, 0.4, 'btn')
  m.pop()
}
