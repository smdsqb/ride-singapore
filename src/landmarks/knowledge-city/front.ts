import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { letters, textWidth } from '../../build/letters'
import { ac, ground, OCT, on, type Piece, road } from './frame'
import { word } from './words'
/** Rust-brown sheet with an upright grain and faint upright seams (frames 154, 156, 158: no level joints). Frames 156 and 159 of 2020 give (168,89,50) and (180,110,68) in low sun, (56,38,31) and (65,47,41) under the soffit; in April 2026 it looked browner still. guess: the mix of both. */
const CORTEN = { tex: TEX.plywood, col: 0x8a6043, rough: 0.8, age: 0.35 }, SHADE = { ...CORTEN, col: 0x67462f }
/** One plate of that sheet: the grain runs upright whatever the outline of the plate (u goes up, v along). Corners as in quad(). */
function sheet(m: Mesher, ...P: [number, number, number][]) {
  const [a, b, , e] = P, U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], V = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, h = Math.hypot(n[0], n[2]), flat = Math.abs(n[1]) > 0.8 * l, hi = Math.max(...P.map(p => p[1]))
  const I = P.map(p => m.v(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, flat ? p[2] : p[1], flat ? p[0] : (p[0] * n[2] - p[2] * n[0]) / h, flat ? 99 : hi - p[1])); m.tri(I[0], I[1], I[2]).tri(I[0], I[2], I[3])
}
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Both gate portals: a thin frame in front, then soffit and end walls that slope inwards to a smaller opening, folded at the mitre. */
export const PORTAL = { O: { a0: -10.8, c0: 22, a1: 36.4, c1: 20.5, y: 38, cols: [20.9, 23.6] }, N: { a0: 122.8, c0: 26.3, a1: 149.8, c1: 26.4, y: 38.5, cols: [] as number[] } }
const D = 5.2, IN = 0.9, d = 2.2, DROP = 1.75, R = 0.12
export function portal(m: Mesher, ctx: Ctx, p: typeof PORTAL.O, near: boolean) {
  const A = ac(p.a0, p.c0), B = ac(p.a1, p.c1), Y = p.y, g = Math.min(ground(ctx, p.a0, p.c0), ground(ctx, p.a1, p.c1), 30.2) - 2, S = Y - R - DROP
  on(m, A, B, L => {
    const q4 = (...P: [number, number, number][]) => sheet(m, ...P)
    m.look(CORTEN)
    q4([0, Y - R, 0], [L, Y - R, 0], [L, Y, 0], [0, Y, 0]); q4([0, g, 0], [R, g, 0], [R, Y - R, 0], [0, Y - R, 0]); q4([L - R, g, 0], [L, g, 0], [L, Y - R, 0], [L - R, Y - R, 0])
    q4([R, g, 0], [IN, g, -d], [IN, S, -d], [R, Y - R, 0]); q4([L - IN, g, -d], [L - R, g, 0], [L - R, Y - R, 0], [L - IN, S, -d]); q4([IN, g, -d], [IN, g, -D], [IN, S, -D], [IN, S, -d]); q4([L - IN, g, -D], [L - IN, g, -d], [L - IN, S, -d], [L - IN, S, -D])
    q4([0, g, -D], [0, g, 0], [0, Y, 0], [0, Y, -D]); q4([L, g, 0], [L, g, -D], [L, Y, -D], [L, Y, 0]); q4([L, S, -D], [0, S, -D], [0, Y, -D], [L, Y, -D]); q4([IN, g, -D], [0, g, -D], [0, S, -D], [IN, S, -D]); q4([L, g, -D], [L - IN, g, -D], [L - IN, S, -D], [L, S, -D])
    m.look(SHADE); q4([IN, S, -d], [L - IN, S, -d], [L - R, Y - R, 0], [R, Y - R, 0]); q4([IN, S, -D], [L - IN, S, -D], [L - IN, S, -d], [IN, S, -d])
    m.look({ tex: TEX.concrete, col: 0xb9b5ab, rough: 0.8, age: 0.6 }).quad([0, Y, 0], [L, Y, 0], [L, Y, -D], [0, Y, -D]) // the roof is pale grey (aerial of August 2026)
    if (p === PORTAL.N) for (const x of [7.2, 17.8, 22.4]) { m.box(x, g, -2.6, 0.42, S - g, 0.8).box(x, g, -4.7, 0.42, S - g, 1); m.box(x, S - 1.1, -3.6, 0.42, 1.1, 1.3, 't') }
    m.look({ tex: TEX.concrete, col: 0x8f8d88, rough: 0.8, age: 0.5 }); for (const x of p.cols) m.bar([x, g, -3], [x, S, -3], 0.31, 0.31, near ? 14 : 8)
    if (!near) return
    // panel joints on the end walls, small lamps in the soffit and at the foot of the end walls
    m.look({ col: 0x4b3428, rough: 0.8, age: 0 }); for (let x = 2.4; x < L - 1; x += 2.4) m.quad([x, S + 0.01, -d + 0.03], [x + 0.02, S + 0.01, -d + 0.03], [x + 0.02, Y - R, 0.02], [x, Y - R, 0.02])
    if (p === PORTAL.O) for (const z of [-1.3, -2.6, -3.9]) { const s = 0.014; m.quad([-0.02, g, z], [-0.02, g, z + s], [-0.02, Y, z + s], [-0.02, Y, z]).quad([L + 0.02, g, z + s], [L + 0.02, g, z], [L + 0.02, Y, z], [L + 0.02, Y, z + s]) }
    const sy = 0.46, q = (y: number, x0: number, z0: number, x1: number, z1: number) => m.quad([x0, y, z0], [x1, y, z1], [x1, y + 0.02, z1], [x0, y + 0.02, z0])
    if (p === PORTAL.N) for (let y = 30.4; y < Y - 0.4; y += sy) { q(y, -0.015, -D, -0.015, 0); q(y, L + 0.015, 0, L + 0.015, -D); if (y > S) continue; const k = 0.02; q(y, R + k, -0.02, IN + k, -d + 0.02); q(y, L - IN - k, -d + 0.02, L - R - k, -0.02); q(y, IN + k, -d, IN + k, -D); q(y, L - IN - k, -D, L - IN - k, -d); if (p === PORTAL.N) for (const x of [7.2, 17.8, 22.4]) { q(y, x - 0.23, -3, x - 0.23, -2.2); q(y, x - 0.23, -5.2, x - 0.23, -4.2) } }
    m.look({ col: 0xffe6c0, glow: 1, rough: 0.5, age: 0 }); for (let x = 2.5; x < L - 1; x += 3) m.box(x, S - 0.03, -3.9, 0.2, 0.04, 0.2, 't')
    for (const x of [0.75, L - 0.75]) m.box(x, 30.25, 0.35, 0.18, 0.05, 0.18)
  })
}
/** Bush or clipped ball: an uneven round of leaves, r wide and h high, standing on y. `wild` 0 is clipped. */
const round = (x: number, y: number, z: number, r: number, h: number, seed: number, sides: number, wild: number) => { const R = Math.max(4, sides >> 1); return (i: number, j: number): [number, number, number] => {
  const t = Math.PI * j / R, p = -(i % sides) / sides * Math.PI * 2, k = 1 + wild * (hash(seed * 3.1 + (j && j < R ? i % sides : 0) * 7.7 + j * 13.3) - 0.5) * 2, s = Math.sin(t) * k * r; return [x + Math.cos(p) * s, y + h * (0.5 - 0.5 * Math.cos(t) * (0.7 + 0.3 * k)), z + Math.sin(p) * s] } }
export function blob(m: Mesher, x: number, y: number, z: number, r: number, h: number, seed: number, sides = 10, wild = 0.12) {
  const at = round(x, y, z, r, h, seed, sides, wild), R = Math.max(4, sides >> 1), row = (j: number) => { const o: number[] = []; for (let i = 0; i <= sides; i++) { const t = Math.PI * j / R, p = -(i % sides) / sides * Math.PI * 2, q = at(i, j); o.push(m.v(q[0], q[1], q[2], Math.cos(p) * Math.sin(t) / r, -Math.cos(t) / (h / 2), Math.sin(p) * Math.sin(t) / r, i, j)) } return o }
  let A = row(0); for (let j = 1; j <= R; j++) { const B = row(j); for (let i = 0; i < sides; i++) { if (j > 1) m.tri(A[i], A[i + 1], B[i + 1]); if (j < R) m.tri(A[i], B[i + 1], B[i]) } A = B }
}
/** Skin of clipped plants: a photo of leaves, tinted. */
const leaf = (col: number) => ({ tex: TEX.leaf_litter, tri: true, col, rough: 0.8, age: 0 })
/** Planting drawn along a: coarse from afar, a finer uneven skin close by (the coarse one lies inside it). */
type Bed = [a0: number, a1: number, c: number, w: number, h: number, col: number, wild: number]
/** White pickets with two rails. */
function pickets(m: Mesher, ctx: Ctx, a0: number, a1: number, c0: number, c1: number, h = 1.1, col = 0xeceae2) {
  m.look({ col, rough: 0.6, age: 0.45 }); const n = Math.round(Math.hypot(a1 - a0, c1 - c0) / 0.17), L = Math.hypot(a1 - a0, c1 - c0), th = Math.atan2(-(c1 - c0), a1 - a0) * 180 / Math.PI, g0 = ground(ctx, a0, c0), g1 = ground(ctx, a1, c1)
  m.push().move(a0, g0, -c0).turn(th); for (let i = 0; i <= n; i++) { const x = L * i / n; m.box(x, (g1 - g0) * i / n + 0.08, 0, 0.07, h - 0.08 + (i % 12 ? 0 : 0.12), 0.03) }
  for (const y of [0.25, h - 0.25]) m.bar([0, y, -0.04], [L, y + g1 - g0, -0.04], 0.025, 0.025, 4); m.pop()
}
const board = (m: Mesher, a: number, y: number, c: number, w: number, h: number, bg: number, lines: [string, number, number][], glow = 0.1) => {
  m.look({ col: bg, rough: 0.5, glow, age: 0.25 }).box(a, y, -c, w, h, 0.05); const n = lines.length, s = lines.reduce((q, l) => q + l[1], 0), gap = (h - s) / (n + 1); let t = y + h
  for (const [txt, lh, col] of lines) { t -= gap + lh; m.look({ col, rough: 0.5, glow: glow * 2, age: 0 }); letters(m, txt, a, t, -c + 0.025, Math.min(lh, lh * (w * 0.88) / textWidth(txt, lh)), 0.012, 0.18) }
}
const post = (m: Mesher, a: number, y: number, c: number, h: number, r = 0.03, col = 0x8d9296) => m.look({ col, rough: 0.5, metal: 0.4 }).bar([a, y - 0.3, -c], [a, y + h, -c], r, r, 6)
/** Guard cabin: base, glass, thin oversailing roof. */
function cabin(m: Mesher, a0: number, a1: number, c0: number, c1: number, g: number, base: number, top: number, look: object, over: number, roofH: number, glass = true) {
  const x = (a0 + a1) / 2, w = a1 - a0, z = -(c0 + c1) / 2, dd = c1 - c0; m.look(look).box(x, g - 1.5, z, w, base - g + 1.5, dd)
  if (glass) { m.glass(0x46555a, 0.3, 1, 31, { rooms: ROOMS.shop, spandrel: 0.08, joints: 2 }); const h = top - base, X = w / 2 - 0.05, Z = dd / 2 - 0.05; for (const [q, W, t] of [[0, X, Z], [90, Z, X], [180, X, Z], [270, Z, X]]) { m.push().move(x, base, z).turn(q); m.quad([-W, 0, t], [W, 0, t], [W, h, t], [-W, h, t], 0, 0, Math.max(1, Math.round(W * 2 / 1.1)), 1); m.pop() } }
  m.look({ col: 0xe6e3da, rough: 0.6, age: 0.45 }).box(x, top, z, w + over * 2, roofH, dd + over * 2, '')
}
/** Dull terracotta. `col` is the average of the tinted texture, not a factor. */
const BRICK = { tex: TEX.brick, col: 0x92573f, rough: 0.9, age: 0.4 }
const stone = { tex: TEX.stone_rubble, col: 0x8d8a83, rough: 0.95, age: 0.5 }
const PALE = { tex: TEX.stone_rubble, col: 0xaaa59a, rough: 0.9, age: 0.5 }, POST = { tex: TEX.plaster_clean, col: 0xb7b2a7, rough: 0.8, age: 0.5 }
/** Wall in the road frame that follows the ground, with its top at a fixed level. */
const bank = (m: Mesher, ctx: Ctx, a0: number, a1: number, c: number, top: number, w = 0.45, look: object = stone) => { const g = Math.min(ground(ctx, a0, c), ground(ctx, a1, c)) - 0.8; m.look(look).box((a0 + a1) / 2, g, -c - w / 2 + w / 2, a1 - a0, top - g, w) }
const boom = (m: Mesher, a: number, y: number, c: number, len: number) => { m.look({ col: 0xe8a11d, rough: 0.6, age: 0.3 }).box(a, y, -c, 0.34, 1.05, 0.34); m.look({ col: 0x30343a, rough: 0.6 }).box(a, y + 1.05, -c, 0.36, 0.05, 0.36); m.push().move(a, y + 0.9, -c + 0.2).roll(len < 0 ? -80 : 80); for (let i = 0; i < 8; i++) m.look({ col: i % 2 ? 0xc8262b : 0xf1efe8, rough: 0.6, age: 0.2 }).box(Math.sign(len) * 0.2 + len * (i + 0.5) / 8, -0.05, 0, Math.abs(len) / 8, 0.1, 0.05, ''); m.pop() }
const lampArm = (m: Mesher, a: number, y: number, c: number, h: number, dir: number) => { m.look({ col: 0x43484c, rough: 0.5, metal: 0.4 }); let p: [number, number, number] = [a, y - 0.3, -c]; for (const [u, v] of [[0, 0.55], [0.12, 0.72], [0.38, 0.88], [0.8, 0.98], [1.3, 1]]) { const q: [number, number, number] = [a + dir * u, y + h * v, -c]; m.bar(p, q, 0.055, 0.045, 6); p = q } m.look({ col: 0xfff1d6, glow: 1, rough: 0.5 }).box(p[0] + dir * 0.2, p[1] - 0.05, p[2], 0.5, 0.06, 0.16, '') }

/**
 * The median's walls. Campus side: frames 156 to 165 and the later 231; other side: frames 111, 114 and 117 of December 2020, one unbroken wall as well. Two or three courses of grey-beige stone,
 * 0.55 m high, under a cap in worn green and white; where the median runs out to the north-west both are painted all over. Amber studs, half round with the flat side up, stand on top and face the traffic (frames 149 to 152); frame 156
 * shows them on the campus side 3 to 6 m apart. A white pier stands in the other wall about a = 52 (frame 114). guess: exact place of the studs, and of the change to all-over paint, +-4 m.
 */
export const MEDIAN = { h: 0.55, w: 0.42, /** outer foot of each wall in the road frame: corners [a, c] from the south-east end on; painted all over from the corner `paint` on. The first pair lies before the campus. The second runs from the pier of the
   * blue footbridge to the bismarck palm at the signals (frames 148 to 153, campus side; feet 7 cm outside the baked kerb); guess: its other side alike, both ends +-4 m */
  parts: [{ campus: { line: [[-52.8, -7.93], [66.6, -7.93], [88, -7.93], [91.2, -7.55]], paint: 1 }, other: { line: [[-52.8, -11.6], [72, -11.6], [80, -10.9], [91.2, -8.95]], paint: 2 } },
    { campus: { line: [[-162.4, -7.2], [-139, -6.95], [-121, -6.71], [-109, -6.63], [-98.5, -6.62]], paint: 9 }, other: { line: [[-162.4, -12.4], [-139, -12.01], [-121, -11.66], [-109, -11.58], [-98.5, -11.57]], paint: 9 } }] as Record<'campus' | 'other', { line: [number, number][]; paint: number }>[] }
/** From A to B in the road frame, the road on its left hand side as drawn (+z of its own frame). */
function stretch(m: Mesher, ctx: Ctx, A: readonly [number, number], B: readonly [number, number], full: boolean) {
  const { h, w } = MEDIAN, L = Math.hypot(B[0] - A[0], B[1] - A[1]), ya = ground(ctx, A[0], A[1]), yb = ground(ctx, B[0], B[1]), y = (x: number) => ya + (yb - ya) * x / L, cap = 0.12, n = Math.max(1, Math.round(L / 0.6)), s = L / n
  m.push().move(A[0], 0, -A[1]).turn(Math.atan2(A[1] - B[1], B[0] - A[0]) * 180 / Math.PI)
  if (!full) {
    // rough grey stone in two courses on a crumbled footing; the level joint shows, the upright ones hardly do (frame 159). Tones measured there: stone 0.6 and green 0.15 of the grey paint
    m.look({ tex: TEX.granite_rock, col: 0x686b6d, rough: 0.95, age: 0.3 }).quad([0, ya - 0.4, 0], [L, yb - 0.4, 0], [L, yb + h - cap, 0], [0, ya + h - cap, 0]).quad([L, yb - 0.4, -w], [0, ya - 0.4, -w], [0, ya + h - cap, -w], [L, yb + h - cap, -w])
    const r = (h - cap) / 2, B: [number, number, number, number][] = []; for (let q = 0; q < 2; q++) for (let x = 0, e = 0; x < L - 0.01; x = e) { e = x + 0.26 + 0.24 * hash(x * 3.7 + A[0] + q * 9); if (L - e < 0.22) e = L; B.push([x + 0.002, e - 0.002, q, Math.floor(3 * hash(x * 5.3 + A[0] * 1.7 + q * 3))]) }
    ;[0x83878a, 0x7b7f82, 0x8d9092].forEach((col, k) => { m.look({ tex: TEX.granite_rock, col, rough: 0.95, age: 0.3 }); for (const [x, e, q, c] of B) if (c === k) { const z = 0.012 + 0.012 * hash(x + q), b = q * r + (q ? 0.009 : -0.1), o = q * r + r - 0.009; m.quad([x, y(x) + b, z], [e, y(e) + b, z], [e, y(e) + o, z], [x, y(x) + o, z], (A[0] + x) * 1.7, b * 1.7 + q * 0.9, (A[0] + e) * 1.7, o * 1.7 + q * 0.9) } })
    // grey dust swept against the foot, as low as frame 157 shows it: no step
    m.look({ tex: TEX.concrete, col: 0x5d5a55, rough: 1, age: 0 }); const F = 3, u = (i: number) => (i % F ? 0.02 + 0.05 * hash(i * 5.1 + A[0]) : 0.045), f = (i: number) => (i % F ? 0.1 + 0.08 * hash(i * 2.3 + A[0]) : 0.13); for (let i = 0; i < F; i++) { const a = L * i / F, b = L * (i + 1) / F; m.quad([a, y(a) - 0.03, f(i)], [b, y(b) - 0.03, f(i + 1)], [b, y(b) + u(i + 1), 0.02], [a, y(a) + u(i), 0.02], A[0] + a, 0, A[0] + b, 0.2) }
  }
  const i0 = Math.round((A[0] + 59.4) / 0.6); for (const odd of [0, 1]) { m.look({ tex: TEX.plaster_stained, col: odd ? 0x243d35 : 0x98948c, rough: 0.85, age: 0.9 }); for (let i = 0; i < n; i++) if ((i + i0 & 1) === odd) { const x = (i + 0.5) * s, v = y(x); m.box(x, full ? v - 0.35 : v + h - cap, 0.0275 - w / 2, s, full ? h + 0.35 : cap, w + 0.055, i && i < n - 1 ? 'bew' : 'b') } }
  m.look({ col: 0xe9a61f, rough: 0.45, glow: 0.3, age: 0.2 }); for (let x = 1.4; x < L; x += 5.4) for (const f of [1, -1]) { const v = y(x) + h - 0.01, X = x + f * 0.03, c = -0.17, W: [number, number][] = [[0.035, 0], [0.06, 0.025], [0.075, 0.07], [0.078, 0.15]]; for (let i = 0; i < 3; i++) { const [a, p] = W[i], [b, q] = W[i + 1]; m.quad([X, v + p, c + a * f], [X, v + p, c - a * f], [X, v + q, c - b * f], [X, v + q, c + b * f]).quad([x - 0.03 * f, v + p, c + a * f], [x + 0.03 * f, v + p, c + a * f], [x + 0.03 * f, v + q, c + b * f], [x - 0.03 * f, v + q, c + b * f]) } if (f > 0) m.quad([x - 0.03, v + 0.15, c + 0.078], [x + 0.03, v + 0.15, c + 0.078], [x + 0.03, v + 0.15, c - 0.078], [x - 0.03, v + 0.15, c - 0.078]) }
  m.pop()
}
/** One of the two walls; the campus side is walked backwards so that its road lies on the same hand. */
/** One half of one side of the wall in the median, so that no piece takes long to build. */
const wallSide = (part: 0 | 1, side: 'campus' | 'other', half: 0 | 1): Piece => (m, ctx) => road(m, () => {
  const { line, paint } = MEDIAN.parts[part][side], N = line.slice(1).map((B, i) => Math.ceil(Math.hypot(B[0] - line[i][0], B[1] - line[i][1]) / 6.01)), mid = N.reduce((s, n) => s + n, 0) / 2; let nr = 0; for (let i = 0; i + 1 < line.length; i++) { const [A, B] = [line[i], line[i + 1]], n = N[i]; for (let k = 0; k < n; k++) { if ((nr++ < mid ? 0 : 1) !== half) continue; const P = (t: number): [number, number] => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], p = P(k / n), q = P((k + 1) / n); if (side === 'campus') stretch(m, ctx, q, p, i >= paint); else stretch(m, ctx, p, q, i >= paint) } }
  if (side === 'campus' || !half) return
  const E = MEDIAN.parts[part].campus.line, e = line.length - 1; stretch(m, ctx, line[e], E[E.length - 1], !part)
  if (part) { // the end at the bridge pier, and the white pier in the campus side (frames 151 and 152)
    stretch(m, ctx, E[0], line[0], false); const y = ground(ctx, -119, -6.7); m.look({ tex: TEX.plaster_stained, col: 0xdad7cd, rough: 0.85, age: 0.6 }).box(-119, y - 0.4, 6.88, 1.05, 1.02, 0.56, 'b'); return
  }
  const y0 = ground(ctx, -52.8, -9.8); m.look({ tex: TEX.concrete, col: 0xa9a69c, rough: 0.9, age: 0.7 }).box(-52.75, y0 - 0.4, 9.83, 0.24, 0.78, 3.7)
  const y1 = ground(ctx, 52, -11.6); m.look({ tex: TEX.plaster_stained, col: 0xdad7cd, rough: 0.85, age: 0.6 }).box(52, y1 - 0.4, 11.55, 0.62, 1.05, 0.62, 'b'); m.look({ col: 0x24503f, rough: 0.8, age: 0.5 }).box(52, y1 + 0.65, 11.55, 0.68, 0.09, 0.68, '')
})
/** Planted terrace before JPMorgan, road frame. */
export const TERRACE = { a0: -62, a1: -27.5, c0: 17.6, c1: 22.4 }
/** A piece that is drawn in the road frame; g is the ground there. */
const beside = (f: (m: Mesher, ctx: Ctx, g: (a: number, c: number) => number) => void): Piece => (m, ctx) => road(m, () => f(m, ctx, (a, c) => ground(ctx, a, c)))
export const portals: readonly Piece[] = [(m, ctx, near) => portal(m, ctx, PORTAL.O, near), (m, ctx, near) => portal(m, ctx, PORTAL.N, near)]
/** Low concrete planter in the gate mouth with rounded ends; clipped green and three cloud-pruned ficus stand in it. */
function planter(m: Mesher, g: (a: number, c: number) => number) {
  const y = planterY(g); m.look({ tex: TEX.granite_clad, col: 0xb3a994, rough: 0.8, age: 0.6 }).box(12.2, y - 1.2, -17, 5.4, 1.2 + 0.46, 1.9); for (const a of [9.5, 14.9]) m.lathe(a, y - 1.2, -17, [[0.95, 0], [0.95, 1.66], [0.8, 1.66]], 14)
  m.look({ tex: TEX.concrete, col: 0xb9b3a5, rough: 0.9, age: 0.6 }).box(20.85, y - 1.2, -17, 9.7, 1.2 + 0.28, 1.9).box(4.3, y - 1.1, -18.65, 5.6, 1.1 + 0.16, 1.5); m.look({ tex: TEX.soil_red }).box(12.2, y + 0.4, -17, 6.4, 0.08, 1.5).box(20.85, y + 0.22, -17, 9.3, 0.08, 1.5).box(4.3, y + 0.1, -18.65, 5.3, 0.08, 1.2)
}
/** Capitals leaning to the right: the shared upright letters, then every corner moved on along the wall by its height. */
function slanted(m: Mesher, s: string, x: number, y: number, z: number, h: number, lean: number) {
  const b = m.b[BUCKET.SOLID], n = b.nv; letters(m, s, x, y, z, h, 0.05, 0.17); let y0 = Infinity; for (let i = n; i < b.nv; i++) y0 = Math.min(y0, b.pos[i * 3 + 1])
  for (let i = n; i < b.nv; i++) { const k = (b.pos[i * 3 + 1] - y0) * lean; b.pos[i * 3] -= 0.777 * k; b.pos[i * 3 + 2] -= 0.629 * k }
}
/** Pavilion at the wall, a long low strip of glass: pale frame, beige blinds in the upper half, green glass below, on a stone base. It was the visitor centre in 2020; in April 2026 it carries OCTAVE
 * in white slanted capitals and is 25 to 30 m long. guess: that it grew towards the north-west, and where on it the word stands. */
function visitors(m: Mesher, g: (a: number, c: number) => number) {
  const a0 = 47, a1 = 73.4, c0 = 19, c1 = 23.4, N = 20, x = (a0 + a1) / 2, z = -(c0 + c1) / 2, w = a1 - a0, dd = c1 - c0, y = g(53, 19)
  m.look(stone).box(x, y - 1.5, z, w + 0.3, 31.6 - y + 1.5, dd + 0.3); m.glass(0x4f7d6a, 0.4, 1, 41, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 })
  m.quad([a0, 31.6, -c0], [a1, 31.6, -c0], [a1, 33, -c0], [a0, 33, -c0], 0, 0, N, 1).quad([a0, 31.6, -c1], [a0, 31.6, -c0], [a0, 33, -c0], [a0, 33, -c1], 0, 0, 4, 1).quad([a1, 31.6, -c0], [a1, 31.6, -c1], [a1, 33, -c1], [a1, 33, -c0], 0, 0, 4, 1).quad([a1, 31.6, -c1], [a0, 31.6, -c1], [a0, 33, -c1], [a1, 33, -c1], 0, 0, N, 1)
  m.look({ col: 0xb5a98f, rough: 0.7, glow: 0.12, age: 0.2 }).box(x, 33, z, w - 0.02, 1, dd - 0.02, 'tb'); m.look({ col: 0x3b3a36, rough: 0.6 }); for (let i = 1; i < N; i++) m.box(a0 + w * i / N, 33, -c0 + 0.02, 0.06, 1, 0.05); for (let i = 1; i < 4; i++) m.box(a0 - 0.02, 33, -c0 - dd * i / 4, 0.05, 1, 0.06)
  m.look({ col: 0xdcd8cb, rough: 0.6, age: 0.4 }).box(x, 34, z, w + 0.3, 0.25, dd + 0.3, '').box(a0 + 0.1, 32.9, -c0 + 0.03, w * 0, 0, 0).box(x, 32.94, -c0 + 0.02, w + 0.1, 0.1, 0.1, '').box(a0 - 0.02, 32.94, z, 0.1, 0.1, dd + 0.1, ''); for (const [a, c] of [[a0, c0], [a1, c0], [a0, c1], [a1, c1]]) m.box(a, 31.5, -c, 0.24, 2.6, 0.24, 'tb')
  m.look({ col: 0xf6f5f0, rough: 0.5, glow: 0.45, age: 0 }); slanted(m, 'OCTAVE', 58.4, 33.16, -c0 + 0.08, 0.68, 0.2)
  for (const a of [48.8, 71.6]) m.look({ col: 0x8d9296, rough: 0.5, metal: 0.4 }).box(a, 34.25, z, 1.3, 0.55, 1.1)
}
// All green here is real plants of the plants system with their soil height in `lift`: data/dossier/clear/knowledge-city.json. Only planters, stems and kerbs are drawn.
function banks(m: Mesher, ctx: Ctx) {
  bank(m, ctx, 40, 66.8, 16.9, 30.9); bank(m, ctx, 42, 66, 18.3, 31.5); { m.look(stone); const y = ground(ctx, 67.9, 16.9); m.box(67.9, y - 0.8, -16.9, 0.9, 31.9 - y + 0.8, 0.9); m.look({ col: 0xb9b4a8, rough: 0.8 }).box(67.9, 31.9, -16.9, 1.05, 0.1, 1.05, '') }
  bank(m, ctx, 68.4, 99, 17.2, 30.9, 0.45, PALE); m.look({ col: 0xd0ccc0, rough: 0.8 }).box(83.7, 30.9, -17.2, 30.6, 0.08, 0.55, ''); m.look({ tex: PATTERN.bars, pitch: 0.11, fill: 0.22, col: 0xb9b6ac, rough: 0.6 }, BUCKET.CUT).quad([68.4, 31, -17.2], [99, 31, -17.2], [99, 31.62, -17.2], [68.4, 31.62, -17.2]); m.look({ col: 0xb9b6ac, rough: 0.6 }).box(83.7, 31.6, -17.2, 30.6, 0.05, 0.05, '').box(83.7, 31.08, -17.2, 30.6, 0.04, 0.04, '')
  for (let a = 71.8; a < 99.5; a += 3.88) { const y = ground(ctx, a, 17.2); m.look(POST).box(a, y - 0.8, -17.2, 0.5, 31.9 - y + 0.8, 0.6); m.look({ col: 0xd9d4c8, rough: 0.7 }).box(a, 31.9, -17.2, 0.62, 0.1, 0.72, '') }
}
/** Black OCTAVE EXIT board, wide at the top and narrow at the foot, turned towards the traffic that comes along the road (frames 157, 162 and 163). */
function exitBoard(m: Mesher, a: number, y: number, c: number) {
  m.push().move(a, y, -c).turn(68); post(m, 0, 0, 0.03, 1, 0.035, 0x17181a); const q = (z: number, d: number) => { const P = [[-0.2 * d, 0.86], [0.2 * d, 0.86], [0.45 * d, 1.56], [-0.45 * d, 1.56]].map(p => [p[0], p[1], z] as [number, number, number]); m.quad(P[0], P[1], P[2], P[3]) }
  m.look({ col: 0x17181a, rough: 0.6 }); q(0.012, 1); q(-0.012, -1); m.look({ col: 0xffffff, rough: 0.6, glow: 0.2, age: 0 }); letters(m, 'OCTAVE', 0, 1.34, 0.016, 0.12, 0.006, 0.18); letters(m, 'EXIT', 0, 1.14, 0.016, 0.12, 0.006, 0.18); m.pop()
}
/** Kerb with a level top through a row of points. */
const kerbs = (m: Mesher, ctx: Ctx, P: [number, number][], h: number, w: number) => { for (let i = 0; i + 1 < P.length; i++) { const [a, c] = P[i], [b, d] = P[i + 1], y0 = ground(ctx, a, c), y1 = ground(ctx, b, d), L = Math.hypot(b - a, d - c); m.push().move(a, Math.min(y0, y1), -c).turn(Math.atan2(c - d, b - a) * 180 / Math.PI); m.box(L / 2, -0.4, 0, L + 0.04, 0.4 + h, w); m.pop() } }
/** Corner between the way in and the pavilion, by a camera fit of frames 157 to 159 (feet of the kerbs within 5 cm, places 1 m): a pale paved strip along the asphalt, stone kerbs in two steps with a pier, a white rail across the
 * edge with the twin bins in its gap, the grey steel fence and the two tall white frames for people on foot. The bushes are plants. */
const corner = beside((m, ctx, g) => {
  const IN: [number, number][] = [[16, 15.95], [20.5, 15.95], [25.8, 16.2], [28.9, 16.3], [31.2, 15.65], [33, 15], [35.3, 13.7]], OUT: [number, number][] = [[16, 14.6], [20.5, 14.3], [25.8, 14.2], [28.7, 13.95], [30.8, 13.6], [33.2, 13.1], [34.9, 12.5]], Q = (p: [number, number], d = 0): [number, number, number] => [p[0], g(p[0], p[1]) + 0.035 - d, -p[1]]
  m.look({ tex: TEX.concrete, col: 0xaca395, rough: 1, age: 0.7 }); for (let i = 0; i < 6; i++) { m.quad(Q(OUT[i]), Q(OUT[i + 1]), Q(IN[i + 1]), Q(IN[i]), OUT[i][0], 0, OUT[i + 1][0], 1.7); m.quad(Q(OUT[i], 0.08), Q(OUT[i + 1], 0.08), Q(OUT[i + 1]), Q(OUT[i])) }
  m.look({ tex: TEX.concrete, col: 0xb4ab98, rough: 0.9, age: 0.7 }); kerbs(m, ctx, [[28.9, 16.42], [31.2, 15.78], [33.05, 15.1]], 0.33, 0.24); m.look({ tex: TEX.granite_rock, col: 0x8b877e, rough: 0.9, age: 0.5 }); kerbs(m, ctx, [[28.3, 17.1], [31.4, 16.5], [34.4, 16.1]], 0.57, 0.3); m.look({ tex: TEX.plaster_stained, col: 0xb7a88a, rough: 0.85, age: 0.6 }).box(28.25, g(28.2, 17) - 0.3, -17.1, 0.34, 0.95, 0.34)
  // rail across the edge of the asphalt, bins in the gap
  const R = (t: number): [number, number] => [35.6 + 0.95 * t, 13.4 - 3.2 * t], W = { col: 0xefeee8, rough: 0.6, age: 0.4 }, bar = (t: number, u: number, h: number) => { const p = R(t), q = R(u), y = g(p[0], p[1]), z = g(q[0], q[1]); m.look(W).bar([p[0], y - 0.2, -p[1]], [p[0], y + h, -p[1]], 0.03, 0.03, 6).bar([q[0], z - 0.2, -q[1]], [q[0], z + h, -q[1]], 0.03, 0.03, 6).bar([p[0], y + h, -p[1]], [q[0], z + h, -q[1]], 0.03, 0.03, 6) }
  bar(0, 0.2, 1.05); bar(0.2, 0.34, 1.05); bar(0.79, 1, 1.05); { const p = R(0.56); bins(m, p[0], g(p[0], p[1]), p[1], 73.5, 0x1d4a34, 0x23305c) }
  // frames for people on foot, 2.05 m high, with a turning bar between them, and the steel fence that ends at them
  const frame = (a: number, c: number, b: number, d: number) => { const y = g(a, c), h = 2.05; m.look(W); for (const [u, v] of [[a, c], [b, d]]) m.box(u, y - 0.2, -v, 0.08, h + 0.2, 0.08); m.bar([a, y + h, -c], [b, y + h, -d], 0.045, 0.045, 4) }
  frame(33.6, 19.9, 34.6, 19.75); frame(35.3, 19.7, 36.2, 19.55); { const y = g(35, 19.7) + 0.92; m.look(W).bar([34.6, y, -19.75], [35.3, y, -19.7], 0.04, 0.04, 6) }
  for (const [a, c, b, d, h] of [[26.7, 19.1, 33.5, 19.9, 1.72], [9.1, 19.7, 14.8, 19.7, 1.9], [7, 20.2, 8.4, 20.2, 1.9]]) { const y = g(a, c), n = Math.round((b - a) / 1.7); m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.4, col: 0x8f8a82, rough: 0.6, age: 0.4 }, BUCKET.CUT).quad([a, y + 0.12, -c], [b, y + 0.12, -d], [b, y + h - 0.05, -d], [a, y + h - 0.05, -c]); m.look({ col: 0x8f8a82, rough: 0.6, age: 0.4 }); for (const e of [0.12, h - 0.06]) m.bar([a, y + e, -c], [b, y + e, -d], 0.03, 0.03, 4); m.look({ col: 0xd9d6cd, rough: 0.6, age: 0.4 }); for (let i = 0; i <= n; i++) m.box(a + (b - a) * i / n, y - 0.2, -c - (d - c) * i / n, 0.07, h + 0.2, 0.07) }
})
/** Two litter bins on posts under round lids, the white signs on their front. `turn` is the way the front looks: 90 against the traffic. */
function bins(m: Mesher, a: number, y: number, c: number, turn: number, first: number, second: number) {
  m.push().move(a, y, -c).turn(turn); for (const [x, col] of [[-0.33, first], [0.33, second]]) { m.look({ col, rough: 0.6, age: 0.4 }).box(x, 0.6, 0, 0.6, 0.6, 0.48); m.push().move(x, 1.2, 0).roll(90); m.lathe(0, -0.31, 0, [[0.25, 0], [0.25, 0.62]], 12); m.pop(); m.look({ col: 0xeceae4 }).box(x, 0.78, 0.245, 0.2, 0.3, 0.01, 'n') } m.look({ col: 0x2c2f33 }); for (const q of [-0.68, 0.68]) m.bar([q, -0.2, 0], [q, 1.2, 0], 0.025, 0.025, 5); m.pop()
}
/** The two small cabins on the way out. */
function exits(m: Mesher, g: (a: number, c: number) => number) {
  for (const [a0, a1, c0, c1] of [[79, 88.4, 20.6, 23.4], [99.4, 104, 20.2, 23.6]]) { const y = g((a0 + a1) / 2, 22); cabin(m, a0, a1, c0, c1, y, y + 0.95, 33.1, BRICK, 1.3, 0.36); m.look(BRICK); for (let i = 0; i <= 3; i++) for (const c of [c0, c1]) m.box(a0 + (a1 - a0) * i / 3, y + 0.9, -c, 0.42, 33.1 - y - 0.9, 0.24, 'tb'); m.box((a0 + a1) / 2, 32.75, -c0, a1 - a0, 0.35, 0.2, 'tb') }
  exitBoard(m, 76.6, g(76.6, 18.6), 18.6)
  const y = g(96.5, 21); board(m, 96.4, y + 0.9, 19, 1.2, 0.8, 0x1c4f9c, [['EXIT', 0.24, 0xffffff], ['GATE 2', 0.15, 0xffffff]]); post(m, 96, y, 19.05, 0.95); post(m, 96.8, y, 19.05, 0.95)
}
/** Gate N: posts with rough stone panels in between, hedge, orange board, sail, and the wall with the name to the north-west of it. */
function gateN(m: Mesher, ctx: Ctx) {
  const g = (a: number, c: number) => ground(ctx, a, c), P: [number, number][] = [[119, 17.8], [118.1, 20.6], [117.3, 23.3]], y = Math.min(g(118, 20), 31)
  for (const [a, c] of P) { m.look(POST).box(a, y - 1, -c, 0.55, 33.55 - y + 1, 0.55); m.look({ col: 0xd9d4c8, rough: 0.7 }).box(a, 33.55, -c, 0.7, 0.12, 0.7, '') }
  const wallOf = (a0: number, c0: number, a1: number, c1: number, top: number) => { const w = ac(a0, c0), v = ac(a1, c1); void w; void v; const L = Math.hypot(a1 - a0, c1 - c0), h = Math.atan2(-(c1 - c0), a1 - a0) * 180 / Math.PI, y = Math.min(g(a0, c0), g(a1, c1), 31); m.push().move(a0, 0, -c0).turn(h); m.look(PALE).box(L / 2, y - 1, 0, L, top - y + 1, 0.35); m.look({ col: 0x2e3236, rough: 0.6 }).box(L / 2, top - 0.75, 0, L, 0.28, 0.38, ''); for (let x = 0.6; x < L - 0.4; x += 0.72) for (const z of [0.185, -0.185]) m.box(x, top - 1.1 - 0.18 * (Math.round(x * 7) % 2), z, 0.3, 0.36, 0.03); m.look({ col: 0x3a3d40, rough: 0.5 }); for (const u of [0.25, 0.5]) m.bar([0, top + u, 0], [L, top + u, 0], 0.025, 0.025, 5); for (let x = 0; x <= L; x += L / 3) m.bar([x, top, 0], [x, top + 0.5, 0], 0.025, 0.025, 5); m.pop() }
  wallOf(119, 17.8, 118.1, 20.6, 32.9); wallOf(118.1, 20.6, 117.3, 23.3, 32.9); wallOf(119, 17.8, 127.4, 17.8, 32.4); m.look(POST).box(127.6, y - 1, -17.8, 0.55, 33.3 - y + 1, 0.55)
  { const yy = g(140.2, 17.5); m.look({ col: 0x9a9c9b, rough: 0.7, age: 0.4 }).box(140.4, yy - 0.3, -17.5, 1.7, 1.35, 0.5); m.look({ col: 0xd9532c, rough: 0.6, glow: 0.3, age: 0.2 }).box(140.4, yy + 1.05, -17.5, 1.75, 1.85, 0.55); m.look({ col: 0xffffff, rough: 0.6, glow: 0.5, age: 0 }); letters(m, 'ASSOCIATE ENTRY', 140.5, yy + 2.1, -17.22, 0.14, 0.01, 0.18); letters(m, 'VISITOR CENTER', 140.5, yy + 1.25, -17.22, 0.14, 0.01, 0.18)
    m.box(139.85, yy + 2.5, -17.21, 0.34, 0.05, 0.02, 'n').quad([139.62, yy + 2.525, -17.2], [139.76, yy + 2.42, -17.2], [139.76, yy + 2.63, -17.2], [139.76, yy + 2.63, -17.2]).box(139.85, yy + 1.55, -17.21, 0.05, 0.3, 0.02, 'n').quad([139.74, yy + 1.83, -17.2], [139.96, yy + 1.83, -17.2], [139.85, yy + 1.97, -17.2], [139.85, yy + 1.97, -17.2]).box(140.4, yy + 1.98, -17.22, 1.5, 0.015, 0.01, 'n').box(140.4, yy + 2.8, -17.22, 1.5, 0.015, 0.01, 'n') }
  { const yy = g(128.6, 13.5); m.look({ col: 0x26282a, rough: 0.6 }).bar([128.6, yy - 0.3, -13.5], [128.6, yy + 1.9, -13.5], 0.08, 0.08, 8); m.look({ col: 0xe6cf8a, rough: 0.6 }).bar([128.6, yy + 1.9, -13.5], [128.6, yy + 2.9, -13.5], 0.082, 0.082, 8, true); post(m, 126.6, g(126.6, 13), 13, 2.3, 0.03); m.look({ col: 0xf2f0ea, rough: 0.6, age: 0.3 }).box(126.6, g(126.6, 13) + 1.75, -12.95, 0.8, 0.7, 0.03); m.look({ col: 0xc8262b, rough: 0.6 }); m.push().move(126.6, g(126.6, 13) + 2.12, -12.93).tilt(90); m.lathe(0, 0, 0, [[0.2, 0], [0.2, 0.012], [0.15, 0.012]], 16); m.pop() }
  // thin flat roof of the checking point behind the wall, dark sliding gate drawn back beside it
  m.look({ col: 0xdcd8cc, rough: 0.7, age: 0.4 }).box(123.6, 33.0, -22.6, 6.2, 0.2, 4.4, ''); m.look({ col: 0x8f8f8a, rough: 0.6 }); for (const [a, c] of [[121, 20.8], [126.2, 20.8], [126.2, 24.4], [121, 24.4]]) m.bar([a, g(a, c) - 0.3, -c], [a, 33, -c], 0.06, 0.06, 6)
  { const yy = g(129, 24.6); m.look({ col: 0x2a2d31, rough: 0.5 }).box(126.4, yy + 0.08, -25.6, 5.6, 0.12, 0.1).box(126.4, yy + 1.7, -25.6, 5.6, 0.1, 0.1); m.look({ tex: PATTERN.bars, pitch: 0.11, fill: 0.3, col: 0x2a2d31 }, BUCKET.CUT).quad([123.6, yy + 0.1, -25.6], [129.2, yy + 0.1, -25.6], [129.2, yy + 1.75, -25.6], [123.6, yy + 1.75, -25.6]) }
}
/** Wall of rough beige stone with raised letters, west of the Novartis portal, and the boxes before it. */
function stoneWall(m: Mesher, ctx: Ctx) {
  const g = (a: number, c: number) => ground(ctx, a, c)
  const w0 = 152.5, w1 = 186, c = 17.2; for (let a = w0; a < w1; a += 4.7875) { const yy = Math.min(g(a, c), g(a + 4.78, c)); m.look({ ...stone, col: 0xb7a98d }).box(a + 2.39, yy - 1, -c, 4.79, 3.5, 0.45); m.look({ col: 0xcfc6b2, rough: 0.8, age: 0.5 }).box(a + 2.39, yy + 2.5, -c, 4.79, 0.1, 0.6, ''); m.look({ col: 0x3a3d40 }); for (const q of [0.4, 2.4, 4.4]) m.bar([a + q, yy + 2.6, -c], [a + q, yy + 3.3, -c], 0.03, 0.03, 5); for (const u of [2.85, 3.05, 3.25]) m.bar([a, yy + u, -c], [a + 4.79, yy + u, -c], 0.008, 0.008, 3) }
  m.look({ col: 0x1f5fae, rough: 0.5, glow: 0.4 }); letters(m, 'NOVARTIS', 157.5, g(157.5, c) + 1.35, -c + 0.23, 0.7, 0.07, 0.16, 0.42); m.look({ col: 0x6e1a1f, rough: 0.5, glow: 0.35 }); letters(m, 'KNOWLEDGE CITY', 173.8, g(173.5, c) + 1.3, -c + 0.23, 0.78, 0.08, 0.17, 0.45)
  m.look({ col: 0x8f9598, rough: 0.6, age: 0.5 }); for (const [a, w, h] of [[161, 1.1, 1.4], [162.4, 0.9, 1.2], [163.6, 1.2, 1.6]]) { const yy = g(a, 16.2); m.box(a, yy + 0.25, -16.2, w, h, 0.55) } m.look({ tex: TEX.concrete, col: 0xa8a49a }).box(162.4, g(162.4, 16.2) - 0.4, -16.2, 4.4, 0.65, 1)
}
const planterY = (g: (a: number, c: number) => number) => Math.max(g(12, 16.6), 29.7)
/** Stems of the cloud-pruned ficus (frame 157; places by a camera fit, 0.5 m), the largest with its foot wrapped in sacking; the tiers of leaves are plants. And the stem of the golden duranta at the corner. */
const STEMS: [number, number, number, number, number, number][] = [[4.1, 18.6, -0.1, 2.85, 0.06, 0.1], [10.2, 18.3, -0.1, 3.0, 0.15, 0.3], [11.4, 17, 0.4, 4.0, 0.11, 0.12], [20.9, 17, 0.2, 2.7, 0.08, 0.1], [37, 15.9, -0.2, 2.3, 0.045, 0.05]]
const stems = beside((m, _, g) => { const y = planterY(g); m.look({ tex: TEX.bark_neem, rough: 0.9 }); for (const [a, c, lo, hi, r, w] of STEMS) { const P = (t: number): [number, number, number] => [a + Math.sin(t * 5 + a) * w, y + lo + (hi - lo) * t, -c + Math.cos(t * 4 + c) * w * 0.6]; for (let i = 0; i < 5; i++) m.bar(P(i / 5), P((i + 1) / 5), r * (1 - i * 0.12), r * (0.88 - i * 0.12), 7) }
  m.look({ tex: TEX.plaster_stained, col: 0xb9a785, rough: 0.95, age: 0.5 }).lathe(11.4, y + 0.4, -17, [[0.36, 0], [0.34, 0.3], [0.24, 0.62], [0.17, 0.78], [0.13, 0.8]], 11) })
/** Small things in the forecourt, seen from the footpath and the lane. */
export const forecourt: readonly Piece[] = [
  stems, corner,
  beside((m, ctx, g) => {
    m.look({ tex: TEX.granite_clad, col: 0x8a857b }).box(-17, g(-17, 20.8), -20.8, 5.4, 0.45, 0.45)
    const y1 = g(0, 22), y2 = g(23.5, 22); for (const [a, col] of [[-1.4, 0xc4262e], [-0.3, 0xe9b31e]] as const) m.look({ col, rough: 0.6, glow: 0.05 }).box(a, y1 + 0.9, -20.93, 0.7, 1.1, 0.03).look({ col: a < -1 ? 0xf6f1e6 : 0x23262b, rough: 0.6, glow: 0.05, age: 0 }).box(a, y1 + 1.74, -20.91, 0.5, 0.13, 0.004, 'n').box(a - 0.05, y1 + 1.5, -20.91, 0.4, 0.05, 0.004, 'n').box(a - 0.02, y1 + 1.4, -20.91, 0.46, 0.05, 0.004, 'n').box(a - 0.1, y1 + 1.3, -20.91, 0.3, 0.05, 0.004, 'n').box(a + 0.15, y1 + 0.98, -20.91, 0.22, 0.22, 0.004, 'n')
    m.look({ col: 0xdedbd2, rough: 0.6 }).box(23.8, y2 + 1.05, -20.6, 3, 0.06, 0.5, ''); m.look({ col: 0xfff3da, glow: 1 }); for (const a of [22.9, 24.6]) m.lathe(a, 33.42, -20.3, [[0.12, 0], [0.1, 0.12]], 8)
    pickets(m, ctx, 0.4, 14.6, 19.45, 19.45, 1.4); pickets(m, ctx, 20.8, 26.6, 19, 19, 1.3)
    { m.look({ col: 0xe4e1d8, rough: 0.6, age: 0.4 }); const y = g(17.5, 18.8); for (const h of [0.35, 0.65, 0.95]) m.bar([14.9, y + h, -18.8], [20.4, y + h, -18.8], 0.03, 0.03, 6); for (const a of [14.9, 16.7, 18.5, 20.4]) m.bar([a, y - 0.2, -18.8], [a, y + 0.98, -18.8], 0.035, 0.035, 6) }
  }), beside((m, _, g) => {
    { const y = g(1.5, 15.7); m.push().move(8.8, 0.42, -17.3).turn(66).move(-7.2, 0, 15.5); post(m, 7.2, y, 15.5, 1.55, 0.022, 0x3a3d40); m.look({ col: 0xf4f2ec, rough: 0.6, glow: 0.05, age: 0.3 }).box(7.2, y + 0.8, -15.46, 0.95, 0.78, 0.03); m.look({ col: 0xc02020, rough: 0.6 }); word(m, 'te', 7.2, y + 1.32, -15.44, 0.17, 0.8); m.look({ col: 0x26262a, rough: 0.6 }); word(m, 'hi', 7.2, y + 1.09, -15.44, 0.15, 0.7); m.look({ col: 0xc02020, rough: 0.6, age: 0 }); letters(m, 'ENTRY ONLY', 7.2, y + 0.88, -15.445, 0.112, 0.006, 0.2); m.pop() }
    exitBoard(m, 24.6, g(24.6, 17) , 16.9)
    bins(m, -6.8, g(-6.8, 10.7), 10.7, 75, 0x23305c, 0x1d4a34) // the pair before the way in (frames 156 and 157)
  }), beside((m, _, g) => {
    const cone = (a: number, c: number) => { const y = g(a, c); m.look({ col: 0x2d2b2a, rough: 0.8 }).box(a, y, -c, 0.36, 0.035, 0.36); m.look({ col: 0xe0491f, rough: 0.6, age: 0.4 }).lathe(a, y + 0.03, -c, [[0.13, 0], [0.095, 0.24]], 10); m.look({ col: 0xf2efe8, rough: 0.6 }).lathe(a, y + 0.27, -c, [[0.095, 0], [0.065, 0.17]], 10); m.look({ col: 0xe0491f, rough: 0.6 }).lathe(a, y + 0.44, -c, [[0.065, 0], [0.03, 0.26], [0.01, 0.27]], 10) }
    const row = [[8, 18.1], [6.8, 16.7], [8, 15.75], [8.7, 15.1]]; row.forEach(q => cone(q[0], q[1])); m.look({ col: 0xd9c9a0, rough: 0.7 }); for (let i = 0; i < 3; i++) { const [a, c] = row[i], [b, e] = row[i + 1], y = g(a, c) + 0.62; m.bar([a, y, -c], [(a + b) / 2, y - 0.22, -(c + e) / 2], 0.012, 0.012, 4).bar([(a + b) / 2, y - 0.22, -(c + e) / 2], [b, y, -e], 0.012, 0.012, 4) }
    for (const [a, c] of [[103, 9.8], [104.4, 10.6], [131.5, 15], [147, 14.6]]) cone(a, c)
    { const y = g(20.6, 20.3); m.look({ col: 0xeceae4, rough: 0.6 }).bar([20.6, y - 0.3, -20.3], [20.6, 35.6, -20.3], 0.05, 0.04, 6).bar([20.6, 35.4, -20.3], [21.4, 35.55, -20.1], 0.03, 0.03, 5); blob(m, 21.4, 35.25, -20.1, 0.13, 0.25, 4, 8, 0) }
    // guess: where the booms stand; the photos show cones and a chain at the entry, booms are usual beside the cabin; the arms stand up, the way in is open
    boom(m, -3.1, g(-3.1, 21.5), 21.5, -5.6); boom(m, 130.6, g(130.6, 24), 24, 4.6); boom(m, 146, g(146, 24), 24, -4.8)
  }),
]
export const front: readonly Piece[] = [
  wallSide(0, 'campus', 0), wallSide(0, 'campus', 1), wallSide(0, 'other', 0), wallSide(0, 'other', 1), wallSide(1, 'campus', 0), wallSide(1, 'campus', 1), wallSide(1, 'other', 0), wallSide(1, 'other', 1), beside((m, ctx, g) => {
    // Shelter in raw concrete on a stone wall, beside the entry: a closed room, a thick flat roof, an open bay with dark red posts.
    const y0 = g(-19, 19.5); bank(m, ctx, -28, -12.6, 17.1, Math.max(y0 + 0.35, 29.9), 0.5); m.look({ tex: TEX.concrete, col: 0xb3afa4, rough: 0.85, age: 0.55 }).box(-22.2, y0 - 1, -19.4, 3.4, 34 - 0.65 - y0 + 1, 3.4); m.box(-18.8, 33.35, -19.4, 10.9, 0.65, 4.2, '')
    m.look({ col: 0x1a1f24, rough: 0.65, age: 0 }).box(-23.93, y0 + 1.5, -19.1, 0.06, 0.8, 0.8, 'e'); m.look({ col: 0x6b1f1c, rough: 0.6 }); for (const a of [-19.8, -17, -14.2]) for (const c of [17.7, 21]) m.box(a, y0 - 0.3, -c, 0.12, 33.35 - y0 + 0.3, 0.12, 'tb')
    // The bed left of the mouth runs on to a -9 (frames 156, 157); the baked ground has asphalt from a -17 on. Flat earth until it has soil there too.
    { const p = ac(-13, 11), t = ctx.ground.surfaceAt?.(p[0], p[1]) ?? 2; if (t === 1 || t === 2) { m.look({ tex: TEX.soil_red, col: 0x75604a, rough: 1, age: 0 }); const A = [-17.6, -15.3, -13, -10.9, -8.9], C = [8.05, 9.9, 11.8, 13.6], P = (i: number, k: number): [number, number, number] => { const a = A[i] + (i ? 0.5 * (hash(i * 5.1 + k) - 0.5) : 0) - (i === 4 ? 0.12 * k : 0), c = C[k] + (k === 3 ? 0.5 * hash(i * 2.7) : k ? 0.2 * hash(i + k) : 0); return [a, g(a, c) + (k && k < 3 && i < 4 ? 0.07 + 0.05 * hash(i * 3 + k) : 0.025), -c] }; for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) m.quad(P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1)) } }
    // pit of the big tree that stands free in the mouth of the gate (bearings of frames 155, 156 and 157 cross within 0.4 m; the aerial of August 2026 shows its crown). guess: size of the pit
    { const A = 2.5, C = 6.3, y = g(A, C), r = 0.6; m.look({ tex: TEX.concrete, col: 0xa9a59a, rough: 0.9, age: 0.8 }).box(A, y - 0.2, -C - r, r * 2 + 0.14, 0.34, 0.14).box(A, y - 0.2, -C + r, r * 2 + 0.14, 0.34, 0.14).box(A - r, y - 0.2, -C, 0.14, 0.34, r * 2 - 0.14).box(A + r, y - 0.2, -C, 0.14, 0.34, r * 2 - 0.14); m.look({ tex: TEX.soil_red, col: 0x6e4f3b, rough: 0.95, age: 0 }).quad([A - r, y + 0.06, -C + r], [A + r, y + 0.06, -C + r], [A + r, y + 0.06, -C - r], [A - r, y + 0.06, -C - r]) }
    // Glass guard cabin at the entry, brick cabin between the lanes, both with a thin pale roof.
    const y1 = g(0, 22); cabin(m, -2.2, 1.7, 21, 23.8, y1, y1 + 0.2, 33.6, { tex: TEX.granite_clad, col: 0x8f8b84 }, 0.5, 0.2)
    const y2 = g(23.5, 22); cabin(m, 22, 25.4, 20.7, 24.8, y2, y2 + 1.05, 33.55, BRICK, 0.75, 0.2); m.look(BRICK).box(22.15, y2, -20.85, 0.4, 33.55 - y2, 0.4, 'tb')
  }), beside((m, ctx, g) => { planter(m, g); visitors(m, g); banks(m, ctx) }), beside((m, _, g) => exits(m, g)), beside(gateN), beside(stoneWall), beside((m, ctx, g) => {
    for (const [a, c, s] of [[40.6, 24.6, 1], [52, 25, 1], [66, 24.8, 1], [80, 25, 1], [94, 25, 1], [-14, 25.6, 1], [-34, 24, 1]]) lampArm(m, a, g(a, c), c, 5.4, s)
    // Before JPMorgan: rubble wall 1.5 m high with a planted terrace behind it, on which ten Bismarck palms stand in a row (April 2026; the palms are plants of data/dossier/clear/knowledge-city.json). guess: depth of the terrace
    const T0 = TERRACE, y = g(-45, 17.6) + 1.5; bank(m, ctx, T0.a0, T0.a1, T0.c0, y, 0.45); m.look({ col: 0xb9b4a8, rough: 0.8, age: 0.5 }).box((T0.a0 + T0.a1) / 2, y, -T0.c0, T0.a1 - T0.a0, 0.08, 0.55, '')
    m.look({ tex: TEX.plaster_stained, col: 0xb7b2a7, rough: 0.85, age: 0.6 }).box((T0.a0 + T0.a1) / 2, y - 2.6, -(T0.c0 + T0.c1) / 2, T0.a1 - T0.a0, 2.5, T0.c1 - T0.c0, 'bt'); m.look({ tex: TEX.lawn, col: 0x5d6f35, rough: 0.95, age: 0 }).quad([T0.a0, y - 0.1, -T0.c0], [T0.a1, y - 0.1, -T0.c0], [T0.a1, y - 0.1, -T0.c1], [T0.a0, y - 0.1, -T0.c1], T0.a0, T0.c0, T0.a1, T0.c1)
    // Free white letters on thin posts over the stone wall north-west of the pavilion (April 2026). guess: size and exact place
    const n0 = 84.5, nz = -17.15, ny = 31.95; m.look({ col: 0xf4f3ee, rough: 0.55, glow: 0.4, age: 0.1 }); letters(m, 'KNOWLEDGE CITY', n0, ny, nz, 0.52, 0.06, 0.18); letters(m, 'SATTVA', n0 - 2.2, ny + 0.68, nz, 0.3, 0.05, 0.18)
    ;[0x2b6fc2, 0x46a84a, 0xe98a22, 0xd4392e].forEach((col, i) => m.look({ col, rough: 0.5, glow: 0.4, age: 0 }).box(n0 - 1.05 + i * 0.13, ny + 0.68, nz + 0.03, 0.09, 0.14 + i * 0.1, 0.05, ''))
    const nw = textWidth('KNOWLEDGE CITY', 0.52); m.look({ col: 0x8d9296, rough: 0.5, metal: 0.4 }); for (let i = 0; i <= 9; i++) { const a = n0 - nw / 2 + 0.2 + (nw - 0.4) * i / 9; m.bar([a, 30.9, nz], [a, ny + (a < n0 - 0.6 ? 0.7 : 0.05), nz], 0.018, 0.018, 5) }
  }),
  // Drop-off canopy beside Octave's front block, between the towers. guess: shape; a structure 11 m high stands here in the height data.
  m => on(m, OCT[7], OCT[0], L => { m.look({ col: 0xe7e5de, rough: 0.6, age: 0.3 }).box(L * 0.42, 34.2, 3.6, 24, 0.45, 8.4, ''); m.look({ col: 0xfff0d2, glow: 0.8 }); for (let x = -8; x < 12; x += 2.5) m.box(L * 0.42 + x, 34.17, 4, 1.2, 0.04, 0.16, 't'); m.look({ col: 0xd0d2d2, rough: 0.4, metal: 0.4 }); for (let x = -10; x <= 10; x += 5) m.bar([L * 0.42 + x, 26, 6.6], [L * 0.42 + x, 34.2, 6.6], 0.16, 0.16, 10) }),
]
