import type { Look, Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import { along, boxSolid, column, level, run, slope, stair, stairSolid, type Flight } from './access'
import { across, sign } from './boards'
import type { Frame } from './line'
import { bx, LOOK, p3, railing, type P2 } from './shape'
import type { Spec } from './spec'
import type { Draw } from './station'
import { kiosk } from './street'
/**
 * Raidurg, E end of the S foot bridge: roofed walkway S along the footpath, landing where the brown skywalk to Mindspace begins, roofed stair down to the gate, porch at its foot.
 * Line of the stair: OSM steps 1095373410. Widths, bends and roof levels: read off an aerial picture of 2026 whose camera was solved on the roof of IKEA and the box of the station (+-1 m); looked at for numbers only.
 * guess: columns between the landing and the bridge, no escalator, posts, lamps, words over the porch, what the kiosks sell.
 */
const H = 69.51, F = -7.3, R = F + 3.4, at = (s: number) => s - H
/** Frame of the stair: from the head of the mapped steps along their course, its right-hand side to the road. */
const O: P2 = [at(164.1), -21.7], TURN = -51.77, C = Math.cos(TURN * Math.PI / 180), N = Math.sin(TURN * Math.PI / 180)
const made = new WeakMap<Spec, Spec>()
const skew = (S: Spec): Spec => { let T = made.get(S); if (T) return T; const f = Object.create(S.f) as Frame, g = S.f, e = H + 5; f.at = (s, v) => g.at(O[0] + s * C - v * N, O[1] + s * N + v * C); f.y = (_, h) => g.y(e, h); f.lev = (_, y) => g.lev(e, y); made.set(S, T = { ...S, f }); return T }
const turned = (d: Draw): Draw => S => { const g = d(skew(S)); return m => { m.push().move(O[1], 0, -O[0]).turn(TURN); g(m); m.pop() } }
/** Place in the station's frame of a point `t` metres down the stair's course and `o` metres to its right. */
const T = (t: number, o: number): P2 => [O[0] + t * C - o * N, O[1] + t * N + o * C]
/** Walkway and landing, corners clockwise in (s, v): first the straight part, then the landing. Its end is the line t = 3.14 square to the stair: the brown skywalk (src/landmarks/mindspace-junction, WEST) begins there, 3.45 to 7.35 m left of the stair's middle. */
const END = 3.14, W0 = -16.8, A: P2[] = [[at(143.3), W0], [at(168.3), W0], [at(157.3), -23.2], [at(143.3), -22.7]], B: P2[] = [[at(168.3), W0], T(END, 7.2), T(END, -7.35), [at(157.3), -23.2]]
const PALE: Look = { ...LOOK.sheet, col: 0xc2c4c0, age: 0.4 }, sheet = (m: Mesher, q: readonly P2[], h: number, up: boolean) => { const [a, b, c, d] = q.map(p => p3(p[0], p[1], h)); if (up) m.quad(a, b, c, d); else m.quad(d, c, b, a) }
/** Upright strip along an edge, seen from the outside and, `two`, from the inside. */
const strip = (m: Mesher, a: P2, b: P2, h0: number, h1: number, two = true) => { m.quad(p3(a[0], a[1], h0), p3(b[0], b[1], h0), p3(b[0], b[1], h1), p3(a[0], a[1], h1)); if (two) m.quad(p3(b[0], b[1], h0), p3(a[0], a[1], h0), p3(a[0], a[1], h1), p3(b[0], b[1], h1)) }
/** Moves an outline outwards by `o`; the two halves keep their common edge. */
const wide = (o: number): [P2[], P2[]] => [[[A[0][0] - o, W0 + o], [A[1][0] - o * 0.2, W0 + o], [A[2][0], A[2][1] - o], [A[3][0] - o, A[3][1] - o]], [[A[1][0] - o * 0.2, W0 + o], T(END - 0.01, 7.2 + o), T(END - 0.01, -7.35), [B[3][0], B[3][1] - o]]]
/** Edges with beam, railing and posts. Open: the bridge comes in on the W side, the stair (2.15 m to both sides) and the skywalk leave at the end. */
const mix = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], EDGES: [P2, P2, boolean][] = [[[at(148.1), W0], A[1], true], [A[1], B[1], true], [B[1], T(END, 2.15), true], [T(END, -2.15), T(END, -3.4), true], [B[2], B[3], true], [A[2], A[3], true], [A[3], A[0], true], [T(END, 2.15), T(END, -2.15), false], [T(END, -3.4), B[2], false]]
export const walkway: Draw = S => m => {
  const L = S.wall ?? LOOK.wall; for (const q of [A, B]) { m.look({ ...LOOK.floor, col: 0x8b8f8e }); sheet(m, q, F, true); m.look(LOOK.under); sheet(m, q, F - 0.5, false) }
  for (const [a, b, shut] of EDGES) { m.look(L); strip(m, a, b, F - 1.15, F + (shut ? 0.12 : 0)); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 3.4)); if (!shut) continue; railing(m, [[a[0], a[1], F + 0.08], [b[0], b[1], F + 0.08]], 1.1, 2.2); m.look(LOOK.steel); for (let i = a === B[2] ? 1 : 0; i < n; i++) { const p = mix(a, b, i / n); /* the corner post belongs to the skywalk */ bx(m, 1, p[0] - 0.07, p[0] + 0.07, p[1] - 0.07, p[1] + 0.07, F + 0.1, R - 0.05, 'tb') } }
  const top = wide(0.45); for (const q of top) { m.look(PALE); sheet(m, q, R, true); m.look(LOOK.lining); sheet(m, q, R - 0.07, false) } m.look(LOOK.trim); const [a, b] = top; for (const [p, q] of [[a[0], a[1]], [b[0], b[1]], [b[1], b[2]], [b[2], b[3]], [a[2], a[3]], [a[3], a[0]]] as const) strip(m, p, q, R - 0.2, R + 0.03)
  m.look(LOOK.steel); for (const s of [at(146.6), at(150.2), at(153.8), at(157.4), at(161), at(164.6)]) bx(m, 1, s - 0.05, s + 0.05, -22.9 - Math.max(0, s - at(157.4)) * 0.8, W0, R - 0.2, R - 0.06, 't')
  m.look({ col: 0xfff3dc, glow: 0.95, age: 0 }); for (const s of [at(145), at(149), at(153), at(157), at(161), at(165)]) m.quad(p3(s, -19.6, R - 0.22), p3(s + 1.2, -19.6, R - 0.22), p3(s + 1.2, -19.75, R - 0.22), p3(s, -19.75, R - 0.22))
}
/** Columns of the walkway: [s, v]. The shaft under the landing stands 2 m nearer to the houses than in the picture, because the baked kerb runs wider there. */
const COLS: readonly P2[] = [[at(153.6), -20.4], [at(161.6), -20.6]], SHAFT = [3.4, 6.6, -0.8, 1.9] as const
const cols: Draw = S => m => { for (const [s, v] of COLS) { column(S, 1, s, v, 0.75, 0.75, F - 1.1)(m); m.look(LOOK.grey); bx(m, 1, s - 0.4, s + 0.4, v - 2.4, v + 3.2, F - 1.15, F - 0.5, 't') } }
/** The stair; its sheet roof stays level over head and foot. */
const DOWN: Flight = { k: 1, v0: -2.15, v1: 2.15, way: [[END, 0], [10, 0], [18.9, 0.5], [20.3, 0.5], [28.8, 1]], roof: 'none', solidFoot: true }
const ROOF: readonly P2[] = [[3.3, R], [10.4, R], [23.3, R - 7], [34.1, R - 7]]
const flight = turned(S => m => { stair(S, DOWN)(m); m.look(LOOK.concrete); const g = Math.min(S.f.low(SHAFT[0], SHAFT[3]), S.f.low(SHAFT[1], SHAFT[2])); bx(m, 1, ...SHAFT, g - 0.5, F + 0.02, 'tb')
  const w = 2.8, pts = run(S, DOWN), floor = (s: number) => s > pts[pts.length - 1][0] ? -99 : level(pts, s); m.look(PALE); slope(m, 1, -w, w, ROOF, 0.06, true); m.look(LOOK.lining); slope(m, 1, -w, w, ROOF, -0.01, false); m.look(LOOK.trim); for (const v of [-w, w]) for (const o of [true, false]) along(m, 1, v, ROOF, -0.16, 0.08, o); for (const s of [ROOF[0][0], ROOF[3][0]]) bx(m, 1, s - 0.03, s + 0.03, -w, w, level(ROOF, s) - 0.16, level(ROOF, s) + 0.08)
  m.look(LOOK.steel); for (let i = 0; i <= 10; i++) { const s = 3.6 + i * 3.02, h = level(ROOF, s); for (const v of [-2.45, 2.45]) bx(m, 1, s - 0.07, s + 0.07, v - 0.07, v + 0.07, Math.max(floor(s) - 0.3, S.f.low(s, v) - 0.3), h, 'tb'); bx(m, 1, s - 0.05, s + 0.05, -2.7, 2.7, h - 0.18, h - 0.02, 't') }
  m.look({ col: 0xfff3dc, glow: 0.95, age: 0 }); for (const s of [5, 9, 25, 29]) { const h = level(ROOF, s) - 0.2; m.quad(p3(s, 0.08, h), p3(s + 1.2, 0.08, h), p3(s + 1.2, -0.08, h), p3(s, -0.08, h)) } })
/** Porch across the foot, along the road: sheet on four posts, the board to the S. */
const P = { s0: at(180.4), s1: at(183.3), v0: -49.1, v1: -43.0, h: -14.75 }
const porch: Draw = S => m => { const { s0, s1, v0, v1, h } = P; m.look(PALE); bx(m, 1, s0, s1, v0, v1, h - 0.22, h); m.look(LOOK.trim); for (const s of [s0 + 0.15, s1 - 0.15]) for (const v of [v0 + 0.15, v1 - 0.15]) bx(m, 1, s - 0.09, s + 0.09, v - 0.09, v + 0.09, S.f.low(s, v) - 0.3, h - 0.2, 'tb'); m.look({ col: 0xfff3dc, glow: 0.95, age: 0 }); m.quad(p3(s1 - 0.8, v0 + 1, h - 0.23), p3(s1 - 0.6, v0 + 1, h - 0.23), p3(s1 - 0.6, v1 - 1, h - 0.23), p3(s1 - 0.8, v1 - 1, h - 0.23)); m.quad(p3(s1 - 0.6, v0 + 1, h - 0.23), p3(s1 - 0.8, v0 + 1, h - 0.23), p3(s1 - 0.8, v1 - 1, h - 0.23), p3(s1 - 0.6, v1 - 1, h - 0.23))
  across(m, s1 + 0.01, 1, (v0 + v1) / 2, h + 0.05, () => sign(m, 0, 0, 0, 4.6, 0.6, [['RAIDURG METRO STATION', 0.24]])) }
/** White cabin under the stair, its roof turned up at both ends; the open hatch looks to the road. */
const CAB = [14.1, 19.1, -1.5, 0.9] as const
const cabin = turned(S => m => { const [s0, s1, v0, v1] = CAB, g = Math.min(S.f.low(s0, v0), S.f.low(s1, v0)), t = Math.max(S.f.low(s0, v1), S.f.low(s1, v1)) + 0.1; m.look({ tex: LOOK.sheet.tex, col: 0xd9dadd, rough: 0.6, age: 0.35 }); bx(m, 1, s0, s1, v0, v1, g - 0.3, t + 2.35, 'b'); m.look({ col: 0xe9e9e6, rough: 0.6, age: 0.3 }); bx(m, 1, s0 - 0.25, s1 + 0.25, v0 - 0.2, v1 + 0.5, t + 2.35, t + 2.5); for (const s of [s0 - 0.25, s1 + 0.1]) bx(m, 1, s, s + 0.15, v0 - 0.2, v1 + 0.5, t + 2.5, t + 2.85, 'b')
  m.look({ col: 0x2b2f36, rough: 0.6, glow: 0.25, age: 0 }); const f = v1 + 0.02, q = (a: number, b: number, c: number, d: number, e = 0) => m.quad(p3(a, f + e, c), p3(b, f + e, c), p3(b, f + e, d), p3(a, f + e, d)); q(s0 + 0.5, s0 + 3.1, t + 0.95, t + 1.95); q(s1 - 1.2, s1 - 0.4, t + 0.05, t + 1.95); m.look({ col: 0x4a63a8, rough: 0.5, age: 0.2, glow: 0.2 }); q(s0 + 0.1, s1 - 0.1, t + 2.02, t + 2.3, 0.01); m.look(LOOK.rail); bx(m, 1, s0 + 0.4, s0 + 3.2, v1, v1 + 0.35, t + 0.9, t + 0.94) })
export const east: Draw[] = [walkway, cols, flight, porch, cabin]
/** Ribs and two tube lamps under walkway and landing: only seen from below. */
const below: Draw = () => m => { m.look(LOOK.under); for (const s of [at(145.7), at(149.3), at(157.4), at(165)]) bx(m, 1, s - 0.18, s + 0.18, s > at(158) ? -24 : s > at(157) ? -23 : -22.5, W0 - 0.05, F - 0.95, F - 0.5, 't'); for (const v of [-18.4, -20.9]) bx(m, 1, at(143.4), at(159), v - 0.15, v + 0.15, F - 0.8, F - 0.5, 't')
  for (const [s, v] of [[at(151), -19.6], [at(163.4), -21.5]] as const) { m.look({ col: 0xc9cdcc, rough: 0.5, age: 0.3 }); bx(m, 1, s - 0.65, s + 0.65, v - 0.06, v + 0.06, F - 1.0, F - 0.92, ''); m.look({ col: 0xf2f6ff, glow: 1, age: 0 }); m.quad(p3(s - 0.6, v - 0.05, F - 1.005), p3(s + 0.6, v - 0.05, F - 1.005), p3(s + 0.6, v + 0.05, F - 1.005), p3(s - 0.6, v + 0.05, F - 1.005)) } }
export const eastClose: Draw[] = [below, turned(S => m => { kiosk(S, -1, 8.6, 0.2, 'JUICE', 1)(m); kiosk(S, -1, 11.9, 0.2, 'CHAI', 0)(m) })]
export const eastFar: Draw = S => m => { const L = S.wall ?? LOOK.wall; for (const q of [A, B]) { m.look(LOOK.under); sheet(m, q, F - 1.1, false) } m.look(L); for (const [a, b] of EDGES) strip(m, a, b, F - 1.15, F + 0.9); for (const q of wide(0.45)) { m.look(PALE); sheet(m, q, R, true); m.look(LOOK.lining); sheet(m, q, R - 0.05, false) } m.look(LOOK.grey); for (const [s, v] of COLS) bx(m, 1, s - 0.4, s + 0.4, v - 0.4, v + 0.4, S.f.low(s, v) - 0.5, F - 1.1, 'tb')
  turned(S => m => { const p = run(S, DOWN), w = 2.8; m.look(PALE); slope(m, 1, -w, w, ROOF, 0, true); m.look(LOOK.lining); slope(m, 1, -w, w, ROOF, -0.05, false); m.look(L); for (const v of [-2.15, 2.15]) for (const o of [true, false]) along(m, 1, v, p, -0.42, 0.9, o); m.look(LOOK.under); slope(m, 1, -2.15, 2.15, p, -0.42, false); m.look(LOOK.concrete); bx(m, 1, ...SHAFT, S.f.low(SHAFT[0], 0) - 0.5, F, 'tb') })(S)(m); m.look(PALE); bx(m, 1, P.s0, P.s1, P.v0, P.v1, P.h - 0.22, P.h) }
export const eastSolid = (S: Spec, s: Solids) => { for (const [q, v] of COLS) boxSolid(S, s, 1, q - 0.4, q + 0.4, v - 0.4, v + 0.4, S.f.y(q, F - 1.1)); const T = skew(S); stairSolid(T, s, DOWN); boxSolid(T, s, 1, ...SHAFT, T.f.y(0, F)); boxSolid(T, s, 1, ...CAB, T.f.ground0(CAB[0], 0) + 2.6); for (const q of [8.6, 11.9]) boxSolid(T, s, 1, q - 1.25, q + 1.25, -1.25, 0.85, T.f.ground0(q, 0) + 2.5)
  for (const q of [P.s0 + 0.15, P.s1 - 0.15]) for (const v of [P.v0 + 0.15, P.v1 - 0.15]) boxSolid(S, s, 1, q - 0.12, q + 0.12, v - 0.12, v + 0.12, S.f.y(q, P.h)) }
