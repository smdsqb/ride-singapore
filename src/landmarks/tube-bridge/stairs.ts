// The stair tubes: three ring ribs each, diamonds above, triangles below, grey sheets, steps on the walking surface of the ground data, rails.
import type { Look, Mesher, V3 } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { DEPTH, LOOK, blend, type Frame, type P2, type St, type Stair } from './frame'
import { letters } from '../../build/letters'
import { band, beam, face, on, rad, run, skin, TAU, weave } from './tube'
type Draw = (m: Mesher, T: Stair, F: Frame) => void
export const RISE = 0.161, /** clear width of the steps, away from the road and towards it */ W0 = -1.75, W1 = 1, PLINTH = 0.36
const X: V3 = [0, 1, 0], neg = (v: V3): V3 => [-v[0], -v[1], -v[2]]
/** Level of the walking surface t metres down. */
export const walk = (T: Stair, t: number) => { const w = T.way; if (t <= w[0][0]) return w[0][1]; for (let i = 0; i + 1 < w.length; i++) if (t <= w[i + 1][0]) return w[i][1] + (w[i + 1][1] - w[i][1]) * (t - w[i][0]) / (w[i + 1][0] - w[i][0]); return Math.max(w[w.length - 1][1], T.g(t, 0)) }
/** Straight parts of the course: slopes and landings. */
const flights = (T: Stair) => { const o: [P2, P2][] = []; for (let i = 0; i + 1 < T.way.length; i++) { const a = T.way[i], b = T.way[i + 1], q = o[o.length - 1], k = (b[1] - a[1]) / (b[0] - a[0]); if (q && Math.abs((q[1][1] - q[0][1]) / (q[1][0] - q[0][0]) - k) < 0.02) q[1] = b; else o.push([a, b]) } return o }
/** Angle at which a ring comes down to the plinth; the whole half circle if it does not. */
export const foot = (T: Stair, s: St, h = PLINTH) => { const g = T.g(tOf(T, s), 0) + h, c = (g - s.c[1]) / (s.h * s.u[1]); return Math.acos(Math.max(-1, Math.min(1, c))) }
const tOf = (T: Stair, s: St) => { const o = T.p(0, 0, 0); return (s.c[0] - o[0]) * T.d[0] + (s.c[2] - o[2]) * T.d[2] }
const upper = (T: Stair, n: number) => Array.from({ length: n + 1 }, (_, i) => blend(T.head, T.mid, i / n)), leg = (s: St): St => ({ ...s, leg: true }), lower = (T: Stair, n: number) => Array.from({ length: n + 1 }, (_, i) => blend(leg(T.mid), leg(T.mouth), i / n))
const of3 = (T: Stair): [St, number][] => [[T.head, DEPTH.head], [leg(T.mid), DEPTH.mid], [leg(T.mouth), DEPTH.mouth]]
export const rings: Draw = (m, T) => {
  m.look(LOOK.steel); for (const [s, d] of of3(T)) { const q = s === T.head ? Math.PI : foot(T, s, -0.1); band(m, s, 0.27, 0, d, -q, q, 26, true, s.c === T.mouth.c) }
  // Round foot of the middle ring under the stair: the pipes of the upper tube end on it.
  m.look(LOOK.pipe); run(m, Array.from({ length: 11 }, (_, i) => on(T.mid, rad(88 + 18.4 * i), 0.06)), 0.06, 5)
}
/** Rings of nodes between head and middle ring: every pipe crosses four others on its way down. Eighteen nodes round the tube, 20 degrees apart: fitted on the pipe ends of both families at both rings (18.4, 18.2, 18.0, 17.9; kv3277305_145). */
export const ROWS = 4, NODES = 18
export const upperMesh = (part: number, of: number): Draw => (m, T) => { m.look(LOOK.pipe); weave(m, T.head, T.mid, NODES, ROWS, 0.045, 0.06, 4, Math.round(ROWS * part / of), Math.round(ROWS * (part + 1) / of)) }
/** Triangles between middle ring and mouth: three hoops, nodes about a metre apart, uprights that stand on the plinth. */
export const lowerMesh: Draw = (m, T) => {
  const S = lower(T, 4), k = 5, Q = S.map(s => foot(T, s)), node = (i: number, j: number) => on(S[i], Math.max(-1, Math.min(1, (j + (i & 1) / 2) / k)) * Q[i], 0.06); m.look(LOOK.pipe)
  for (let i = 1; i < 4; i++) run(m, Array.from({ length: 17 }, (_, j) => on(S[i], (j / 8 - 1) * Q[i], 0.06)), 0.043, 4)
  for (let i = 0; i < 4; i++) for (let j = -k; j <= k; j++) { if (i & 1 && j === k) { m.bar(node(i, j), node(i + 1, k), 0.043, 0.043, 4); continue } const p = node(i, j); if (i & 1) { m.bar(p, node(i + 1, j), 0.043, 0.043, 4); m.bar(p, node(i + 1, j + 1), 0.043, 0.043, 4) } else { if (j < k) m.bar(p, node(i + 1, j), 0.043, 0.043, 4); if (j > -k) m.bar(p, node(i + 1, j - 1), 0.043, 0.043, 4) } }
}
/** Sheets: see-through blue-grey ones above, flat grey panels below them down to the slope of the stair; the lower tube is closed to the ground. */
export const sheets: Draw = (m, T) => {
  const U = upper(T, 4), L = lower(T, 4), top = rad(62), low = (i: number) => rad(i === 0 ? 78 : 97), Q = L.map(s => foot(T, s)), join = (i: number) => Math.min(Q[i] - 0.05, rad(97))
  for (let i = 0; i < 4; i++) { m.look({ ...LOOK.sheet, col: [0x606363, 0x5c5f66, 0x626360, 0x5f6266][i] }); skin(m, U.slice(i, i + 2), () => -top, () => top, 12, 0, 1) } m.look(LOOK.dim); skin(m, U, () => -top, () => top, 8, -0.04, -1); skin(m, U, i => top, low, 3, -0.02, -1); skin(m, U, i => -low(i), () => -top, 3, -0.02, -1); m.look(LOOK.panel); skin(m, U, () => top, low, 3, 0, 1); skin(m, U, i => -low(i), () => -top, 3, 0, 1)
  m.look({ ...LOOK.sheet, col: 0x636468 }); skin(m, L, i => -join(i) * 0.72, i => join(i) * 0.72, 12, 0, 1); m.look(LOOK.dim); skin(m, L, i => -Q[i], i => Q[i], 12, -0.04, -1); m.look({ ...LOOK.sheet, col: 0x384154 }); for (const k of [-1, 1]) skin(m, L, i => k * join(i) * 0.72, i => k * Q[i], 4, 0, 1)
  // The lowest panels, from the middle ring halfway to the mouth, are flat grey like those above the slope.
  m.look(LOOK.panel); for (const k of [-1, 1]) skin(m, L.slice(0, 3), i => k * foot(T, L[i], 1.3 - 0.25 * i), i => k * Q[i], 1, 0.015, 1)
  // Ribs under the sheets that show as pale lines, about a metre apart, and the edge of the sheets.
  m.look(LOOK.rib); for (const [A, B, n] of [[T.head, T.mid, 8], [leg(T.mid), leg(T.mouth), 8]] as const) for (let i = 1; i < n; i++) { const a = blend(A, B, i / n), b = blend(A, B, i / n + 0.006), q = A === T.head ? rad(92) : Math.min(foot(T, a), rad(97)); skin(m, [a, b], () => -q, () => q, 12, 0.04, 1) }
  m.look(LOOK.edge); for (const k of [-1, 1]) { run(m, U.map((s, i) => on(s, k * low(i), 0.02)), 0.035, 4); run(m, U.map(s => on(s, k * top, 0.015)), 0.022, 4) }
}
const STEP: Look = LOOK.stone
/** Steps whose middles lie on the walking surface, the plates at their sides, the underside, and paving to the mouth. */
export const steps: Draw = (m, T) => {
  const up: V3 = X, d = T.d, b = neg(T.d)
  for (const [p, q] of flights(T)) {
    const H = p[1] - q[1], L = q[0] - p[0]; m.look(STEP)
    if (H < 0.05 * L) { face(m, T.p(p[0], W0, p[1]), T.p(q[0], W0, q[1]), T.p(q[0], W1, q[1]), T.p(p[0], W1, p[1]), up); continue }
    const n = Math.max(1, Math.round(H / RISE)); for (let i = 0; i < n; i++) { const t0 = p[0] + L * i / n, t1 = p[0] + L * (i + 1) / n, y = p[1] - H * (i + 0.5) / n, y1 = i ? y + H / n : p[1]; m.look({ ...STEP, col: 0xd6c9ac }); face(m, T.p(t0, W0, y), T.p(t1, W0, y), T.p(t1, W1, y), T.p(t0, W1, y), up); m.look({ ...STEP, col: 0xbfae8e }); face(m, T.p(t0, W0, y), T.p(t0, W1, y), T.p(t0, W1, y1), T.p(t0, W0, y1), d) }
  }
  const [t0, y0] = T.top, [t1, y1] = T.foot, slab = 0.34; m.look(LOOK.deep)
  for (const [r, o] of [[W0 - 0.03, neg(T.out)], [W1 + 0.03, T.out]] as const) for (let i = 0; i + 1 < T.way.length; i++) { const p = T.way[i], q = T.way[i + 1]; face(m, T.p(p[0], r, p[1] - slab), T.p(q[0], r, q[1] - slab), T.p(q[0], r, q[1] + 0.16), T.p(p[0], r, p[1] + 0.16), o); face(m, T.p(p[0], r * 0.985, p[1]), T.p(q[0], r * 0.985, q[1]), T.p(q[0], r * 0.985, q[1] + 0.16), T.p(p[0], r * 0.985, p[1] + 0.16), neg(o)); face(m, T.p(p[0], r, p[1] + 0.16), T.p(q[0], r, q[1] + 0.16), T.p(q[0], r * 0.985, q[1] + 0.16), T.p(p[0], r * 0.985, p[1] + 0.16), up) }
  m.look(LOOK.dark); for (let i = 0; i + 1 < T.way.length; i++) { const p = T.way[i], q = T.way[i + 1]; face(m, T.p(p[0], W0, p[1] - slab), T.p(q[0], W0, q[1] - slab), T.p(q[0], W1, q[1] - slab), T.p(p[0], W1, p[1] - slab), neg(X)) } void b; void y0; void t0
  // Paving from the last step to the mouth, 2 cm over the ground, with a kerb face at the mouth.
  m.look(LOOK.concrete); const e = T.mouth, te = tOf(T, e) - 0.1; for (let i = 0; i < 4; i++) { const a = t1 + (te - t1) * i / 4, c = t1 + (te - t1) * (i + 1) / 4, y = (t: number, r: number) => Math.min(y1, T.g(t, r) + 0.02) + (t > t1 + 0.1 ? Math.max(0, T.g(t, r) + 0.02 - y1) : 0); face(m, T.p(a, -2, y(a, -2)), T.p(c, -2, y(c, -2)), T.p(c, 2, y(c, 2)), T.p(a, 2, y(a, 2)), up) }
}
/** Rails: one at the open side, one at each edge of the walking surface. */
export const rails = (R: readonly number[]): Draw => (m, T) => {
  const [, y1] = T.foot, t1 = T.foot[0], te = tOf(T, T.mouth) - 0.5, way: P2[] = [...T.way, [te, Math.max(y1, T.g(te, 0))]]; m.look(LOOK.rail)
  for (const r of R) {
    const end = r > 0 ? t1 + 1.4 : te, W = way.map(([t, y]): P2 => t > end ? [end, y] : [t, y]); for (const h of r < -1.5 ? [1.02, 0.12] : [0.95, 0.68, 0.4]) run(m, W.map(([t, y]) => T.p(t, r, y + h)), h > 0.9 ? 0.028 : 0.018, h > 0.9 ? 6 : 4)
    const n = Math.round((end - W[0][0]) / 1.5); for (let i = 0; i <= n; i++) { const t = W[0][0] + (end - W[0][0]) * i / n, y = walk(T, t); m.bar(T.p(t, r, y - 0.05), T.p(t, r, y + (r < -1.5 ? 1.02 : 0.95)), 0.024, 0.024, 5) }
  }
  if (R[0] > -1.5) return; m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.16, col: LOOK.rail.col, rough: 0.5 }, BUCKET.CUT); let u = 0; for (let i = 0; i + 1 < way.length; i++) { const [a, ya] = way[i], [b, yb] = way[i + 1], l = b - a; m.quad(T.p(a, -1.68, ya + 0.12), T.p(b, -1.68, yb + 0.12), T.p(b, -1.68, yb + 1.02), T.p(a, -1.68, ya + 1.02), u, 0, u + l, 0.9); u += l }
}
/** Foot: painted plinth along the lower tube, blocks before the mouth with a gap in the middle, the painted switch box, pads under the rings. */
export const plinth: Draw = (m, T, F) => {
  const S = lower(T, 18), side = (k: number) => S.map((s): V3 => { const t = tOf(T, s), q = foot(T, s), p = on(s, k * q, 0.02); return [p[0], T.g(t, k * 2), p[2]] }), hy = PLINTH
  for (const k of [-1, 1]) { const P = side(k), O: V3 = [T.out[0] * k, 0, T.out[2] * k], o = (p: V3, d: number, h: number): V3 => [p[0] + O[0] * d, p[1] + h, p[2] + O[2] * d]; for (let i = 0; i < 18; i++) { m.look(T.e > 0 ? LOOK.concrete : i & 1 ? LOOK.white : LOOK.green); const a = P[i], b = P[i + 1]; face(m, o(a, 0.16, -0.25), o(b, 0.16, -0.25), o(b, 0.16, hy), o(a, 0.16, hy), O); face(m, o(a, 0.16, hy), o(b, 0.16, hy), o(b, -0.12, hy), o(a, -0.12, hy), X); face(m, o(a, -0.12, -0.05), o(b, -0.12, -0.05), o(b, -0.12, hy), o(a, -0.12, hy), neg(O)) } const e = P[18]; m.look(T.e > 0 ? LOOK.concrete : LOOK.white); face(m, o(e, 0.16, -0.25), o(e, -0.12, -0.25), o(e, -0.12, hy), o(e, 0.16, hy), T.d) }
  const t = tOf(T, T.mouth) + 0.35; for (const [a, b] of [[-2.25, -0.62], [0.62, 2.25]] as const) for (let j = 0; j < 4; j++) for (const [l, h, d] of [[0, 0.17, 0.42], [0.17, 0.33, 0.2]] as const) { const p = a + (b - a) * j / 4, q = a + (b - a) * (j + 1) / 4, y = T.g(t, (p + q) / 2), on2 = (j + (l > 0 ? 1 : 0)) & 1; m.look(T.e > 0 ? LOOK.concrete : on2 ? LOOK.white : LOOK.green); const t1 = t - 0.2 + d; face(m, T.p(t1, p, y + (l || -0.2)), T.p(t1, q, y + (l || -0.2)), T.p(t1, q, y + h), T.p(t1, p, y + h), T.d); face(m, T.p(t - 0.25, p, y + h), T.p(t - 0.25, q, y + h), T.p(t1, q, y + h), T.p(t1, p, y + h), X); if (l) face(m, T.p(t - 0.25, p, y), T.p(t - 0.25, q, y), T.p(t - 0.25, q, y + h), T.p(t - 0.25, p, y + h), neg(T.d)); if (j === 0 || j === 3) { const z = j === 0 ? a : b, O: V3 = [T.out[0] * (j === 0 ? -1 : 1), 0, T.out[2] * (j === 0 ? -1 : 1)]; face(m, T.p(t - 0.25, z, y + (l || -0.2)), T.p(t1, z, y + (l || -0.2)), T.p(t1, z, y + h), T.p(t - 0.25, z, y + h), O) } }
  // Switch box beside the middle ring: dirty white, a broad black band on the road half of its front, worn off at the bottom, a black panel in the side to the road (kv3277305_145).
  if (T.e < 0) {
    const g = T.g(12.4, 2.85), w = 0.33, d = 0.36, h = 1.5, q = (t: number, r: number, y: number): V3 => T.p(12.4 + t, 2.85 + r, g + y), R = T.out, D = T.d; m.look({ ...LOOK.white, col: 0xc9c4b6 })
    face(m, q(d, -w, -0.2), q(d, w, -0.2), q(d, w, h), q(d, -w, h), D); face(m, q(-d, -w, -0.2), q(-d, w, -0.2), q(-d, w, h), q(-d, -w, h), neg(D)); face(m, q(-d, w, -0.2), q(d, w, -0.2), q(d, w, h), q(-d, w, h), R); face(m, q(-d, -w, -0.2), q(d, -w, -0.2), q(d, -w, h), q(-d, -w, h), neg(R)); face(m, q(-d, -w, h), q(d, -w, h), q(d, w, h), q(-d, w, h), X)
    m.look({ ...LOOK.black, col: 0x262d33, age: 0.9 }); const o = 0.004; face(m, q(d + o, 0.01, 0.2), q(d + o, w - 0.01, 0.24), q(d + o, w - 0.01, h - 0.06), q(d + o, 0.01, h), D); face(m, q(-d - o, -w, 0.2), q(-d - o, 0, 0.2), q(-d - o, 0, h), q(-d - o, -w, h), neg(D)); face(m, q(d - 0.16, w + o, 0.04), q(d - 0.38, w + o, 0.04), q(d - 0.38, w + o, 1.1), q(d - 0.16, w + o, 1.13), R)
  }
  m.look(LOOK.concrete); for (const k of [-1, 1]) { const p = on(leg(T.mid), k * foot(T, T.mid, 0), 0.18), y = T.g(11.2, k * 2); m.push().move(p[0], y, p[2]).turn(T.heading); m.box(0, -0.3, 0, 0.7, 0.42, 0.8); m.pop() } void F
}
/** The no-parking board beside the mouth, on a post in black and white. It looks at the traffic of its side (kv3277305_145, kv3322917_124). */
export const sign: Draw = (m, T) => {
  const c = T.p(16.4, 3.35, 0), g = T.g(16.4, 3.35); m.push().move(c[0], g, c[2]).turn(T.heading + (T.e < 0 ? 180 + 38 : 38)); m.look({ col: 0x3b3833, rough: 0.95, age: 0.9 }); m.lathe(0, -0.05, 0, [[0.24, 0], [0.17, 0.14], [0.06, 0.38], [0.04, 0.4]], 9)
  for (let i = 0; i < 4; i++) { m.look(i & 1 ? { col: 0xe6e5de, rough: 0.6, age: 0.5 } : LOOK.black); m.bar([0, 0.3 + i * 0.34, 0], [0, 0.64 + i * 0.34, 0], 0.036, 0.036, 8) } m.look(LOOK.black); m.bar([0, 1.6, -0.03], [0, 2.4, -0.03], 0.03, 0.03, 6); m.push().move(0, -0.66, 0)
  m.look({ col: 0x8d9194, rough: 0.5, metal: 0.6 }); m.box(0, 2.3, 0, 0.6, 0.86, 0.012, 's'); const q = (w: number, y0: number, y1: number, z: number) => m.quad([-w, y0, z], [w, y0, z], [w, y1, z], [-w, y1, z]), disc = (r: number, z: number) => { for (let i = 0; i < 18; i++) { const a = i * TAU / 18, b = a + TAU / 18; m.quad([0, 2.8, z], [Math.cos(a) * r, 2.8 + Math.sin(a) * r, z], [Math.cos(b) * r, 2.8 + Math.sin(b) * r, z], [0, 2.8, z]) } }
  m.look({ col: 0xf0f1ee, rough: 0.5, age: 0.4 }); q(0.3, 2.3, 3.16, 0.008); m.look({ col: 0x1d3f97, rough: 0.5, age: 0.4 }); q(0.275, 2.325, 3.135, 0.011); m.look({ col: 0xc3202a, rough: 0.5, age: 0.4 }); disc(0.22, 0.014); m.look({ col: 0xf0f1ee, rough: 0.5, age: 0.4 }); disc(0.165, 0.017); letters(m, 'NO PARKING', 0, 2.4, 0.013, 0.062, 0.002, 0.18); m.look(LOOK.black); letters(m, 'P', 0, 2.69, 0.019, 0.22, 0.002, 0.2)
  m.look({ col: 0xc3202a, rough: 0.5 }); m.quad([-0.135, 2.91, 0.024], [-0.108, 2.937, 0.024], [0.135, 2.69, 0.024], [0.108, 2.663, 0.024]); m.quad([0.135, 2.69, 0.024], [0.108, 2.663, 0.024], [-0.135, 2.91, 0.024], [-0.108, 2.937, 0.024]); m.pop(); m.pop()
}
/** Close by: nosings, bolts on the ring flanges. */
export const fine: Draw = (m, T) => {
  for (const [p, q] of flights(T)) { const H = p[1] - q[1], L = q[0] - p[0]; if (H < 0.05 * L) continue; const n = Math.max(1, Math.round(H / RISE)); m.look({ col: 0x4a463f, rough: 0.9, age: 0.6 }); for (let i = 0; i < n; i++) { const t1 = p[0] + L * (i + 1) / n, y = p[1] - H * (i + 0.5) / n; for (const k of [0.03, 0.065]) face(m, T.p(t1 - k - 0.012, W0 + 0.05, y + 0.003), T.p(t1 - k + 0.012, W0 + 0.05, y + 0.003), T.p(t1 - k + 0.012, W1 - 0.05, y + 0.003), T.p(t1 - k - 0.012, W1 - 0.05, y + 0.003), X)
    // Edge of the tread above, seen from below as a dark line.
    const t0 = p[0] + L * i / n + 0.004, y1 = i ? y + H / n : p[1]; face(m, T.p(t0, W0, y1 - 0.03), T.p(t0, W1, y1 - 0.03), T.p(t0, W1, y1), T.p(t0, W0, y1), T.d) } }
  m.look(LOOK.steel); for (const [s, d] of of3(T)) { const q = s === T.head ? Math.PI : foot(T, s, -0.1); band(m, s, 0.33, d, d + 0.025, -q, q, 26) }
  m.look(LOOK.deep); for (const s of [T.head, leg(T.mid)]) { const q = s === T.head ? rad(130) : foot(T, s), n = 12, ax: V3 = [T.d[0], 0, T.d[2]]; for (let j = -n; j <= n; j++) { const c = on(s, q * j / n * 0.98, 0.24); m.bar([c[0] - ax[0] * 0.15, c[1], c[2] - ax[2] * 0.15], [c[0] + ax[0] * 0.15, c[1], c[2] + ax[2] * 0.15], 0.016, 0.016, 6, true) } }
}
/** Far off: closed oval tubes with a drawn lattice, steps as a slope. */
export const far: Draw = (m, T) => {
  const U = upper(T, 1), L = lower(T, 2), Q = L.map(s => foot(T, s)), net = { tex: PATTERN.chain, pitch: 1.0, fill: 0.09, col: LOOK.pipe.col, rough: 0.6 }
  m.look(LOOK.sheet); skin(m, U, () => -rad(92), () => rad(92), 8, 0, 1); skin(m, L, i => -Q[i], i => Q[i], 10, 0, 1); m.look(LOOK.dim); skin(m, U, () => -rad(92), () => rad(92), 6, -0.02, -1); skin(m, L, i => -Q[i], i => Q[i], 8, -0.02, -1)
  m.look(net, BUCKET.CUT); skin(m, U, () => 0, () => TAU, 12, 0.07, 1); skin(m, L, i => -Q[i], i => Q[i], 10, 0.07, 1); m.look(LOOK.steel); for (const [s, d] of of3(T)) { const q = s === T.head ? Math.PI : foot(T, s, 0); band(m, s, 0.34, 0, d, -q, q, 12, false) }
  m.look(STEP); const [a, ya] = T.top, [b, yb] = T.foot; face(m, T.p(a, W0, ya), T.p(b, W0, yb), T.p(b, 2, yb), T.p(a, 2, ya), X); m.look(LOOK.dark); face(m, T.p(a, W0, ya - 0.34), T.p(b, W0, yb - 0.34), T.p(b, 2, yb - 0.34), T.p(a, 2, ya - 0.34), neg(X)); void beam
}
