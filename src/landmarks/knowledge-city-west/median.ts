import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import type { Piece } from './blocks'
import { gsc, rnd, road, type P } from './frame'
import { WIDE } from './road'
/**
 * Median of Knowledge City Road: a planter of rough grey-brown stone under a green and white coping with bougainvillea in it (corridor survey, A 1400 and "What repeats": 0.7 to 0.8 m high; low wall
 * and pink flowers also on Knowledge_City_2.jpg). guess: where it begins, 0.45 m from the kerb, both sides alike. Its plants are real ones of the plants system (plants.ts).
 * The yellow sheets round a cable trench at A 1500 (April 2026) were works, so they are left out.
 */
export const PLANTER = { s0: 21, s1: WIDE ? 257 : 246, h: 0.74, w: 0.4, soil: 0.5, /** kerb lines of the median, [s, far side, campus side]: of the wide road as measured (facts file, "road"), of the old one read from the baked ground of 24 December */
  edge: (WIDE ? [[21, -4.05, -1.45], [60, -4.4, -1.8], [170, -5.5, -2.9], [257, -5.8, -3.2]] : [[21, -11.45, -3.75], [40, -11.15, -4], [60, -10.95, -4.35], [80, -10.7, -4.6], [100, -10.15, -4.1], [120, -10.05, -3.7], [170, -9.95, -3.6], [210, -9.75, -3.6], [246, -9.3, -3.55]]) as [number, number, number][] }
/** Outer faces of both walls at s: far side, campus side. */
export const planterAt = (s: number): [number, number] => { const E = PLANTER.edge; let i = 0; while (i < E.length - 2 && s > E[i + 1][0]) i++; const [a, b] = [E[i], E[i + 1]], t = (s - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t + 0.45, a[2] + (b[2] - a[2]) * t - 0.45] }
/** Walls as straight lengths [from, to] in (s, c), left to right as seen from outside. */
const N = 32, at = (i: number) => PLANTER.s0 + (PLANTER.s1 - PLANTER.s0) * i / N
export const LEGS: [P, P][] = [...Array.from({ length: N }, (_, i): [P, P] => [[at(i), planterAt(at(i))[0]], [at(i + 1), planterAt(at(i + 1))[0]]]), ...Array.from({ length: N }, (_, i): [P, P] => [[at(i + 1), planterAt(at(i + 1))[1]], [at(i), planterAt(at(i))[1]]]),
  [[at(0), planterAt(at(0))[1]], [at(0), planterAt(at(0))[0]]], [[at(N), planterAt(at(N))[0]], [at(N), planterAt(at(N))[1]]]]
/** A pitch the pattern can hold exactly (steps of a quarter octave from 1 cm). */
const PITCH = 0.01 * 2 ** 6.75, CAP = 0.11, { h: H, w: D } = PLANTER
/** Runs f in the frame of one length: x along it, z outwards, tops follow the slope. */
const along = (m: Mesher, ctx: Ctx, [A, B]: [P, P], f: (y: (x: number) => number, L: number) => void) => { const dx = B[0] - A[0], dz = A[1] - B[1], L = Math.hypot(dx, dz), y0 = gsc(ctx, A[0], A[1]), y1 = gsc(ctx, B[0], B[1]); m.push().move(A[0], 0, -A[1]).turn(Math.atan2(dz, dx) * 180 / Math.PI); f(x => y0 + (y1 - y0) * x / L, L); m.pop() }
const slope = (m: Mesher, y: (x: number) => number, x0: number, x1: number, a: number, b: number, z: number, ...uv: [] | [number, number, number, number]) => m.quad([x0, y(x0) + a, z], [x1, y(x1) + a, z], [x1, y(x1) + b, z], [x0, y(x0) + b, z], ...uv)
/** Coping of length n: from, to, and how many patterns lie on it. */
const LIP = 0.055, GREEN = 0x3f6a4e, span = (L: number, n: number): [number, number, number] => { const o = n < 2 * N ? LIP : -D - LIP; return [-o, L + o, Math.max(1, Math.round((L + 2 * o) / 1)) * PITCH] }
function wall(m: Mesher, ctx: Ctx, l: [P, P], n: number) { along(m, ctx, l, (y, L) => {
  m.look({ tex: TEX.stone_rubble, col: 0xa39b8d, rough: 0.95, age: 0.5 }); slope(m, y, 0, L, -0.4, H - CAP, 0); m.quad([L, y(L) + PLANTER.soil - 0.05, -D], [0, y(0) + PLANTER.soil - 0.05, -D], [0, y(0) + H - CAP, -D], [L, y(L) + H - CAP, -D])
  // whole pairs of a green and a white block, half a metre each; the coping of the sides runs through to the ends, that of the ends lies between
  const [a, b, U] = span(L, n), e0 = H - CAP; for (const paint of [false, true]) { const e = paint ? 0.003 : 0, top = H + e, f = LIP + e; paint ? m.look({ tex: PATTERN.bars, pitch: PITCH, fill: 0.5, col: GREEN, rough: 0.85 }, BUCKET.CUT) : m.look({ tex: TEX.plaster_old, col: 0xcac5bc, rough: 0.85, age: 0.6 })
    slope(m, y, a, b, e0, top, f, 0, 0, U, CAP); m.quad([a, y(a) + top, f], [b, y(b) + top, f], [b, y(b) + top, -D - f], [a, y(a) + top, -D - f], 0, 0, U, D).quad([b, y(b) + e0, -D - f], [a, y(a) + e0, -D - f], [a, y(a) + top, -D - f], [b, y(b) + top, -D - f], U, 0, 0, CAP)
    if (paint) continue; if (n === 0 || n === 2 * N - 1) m.quad([a, y(a) + e0, -D - f], [a, y(a) + e0, f], [a, y(a) + top, f], [a, y(a) + top, -D - f]); if (n === N - 1 || n === N) m.quad([b, y(b) + e0, f], [b, y(b) + e0, -D - f], [b, y(b) + top, -D - f], [b, y(b) + top, f]) } }) }
/** Close by: the green blocks as solid paint; the outer end of the first one goes round the corner. */
function paint(m: Mesher, ctx: Ctx, l: [P, P], n: number) { along(m, ctx, l, (y, L) => {
  const [a, b, U] = span(L, n), k = U / PITCH, d = (b - a) / k, top = H + 0.007, f = LIP + 0.007; m.look({ tex: TEX.plaster_old, col: GREEN, rough: 0.85, age: 0.55 })
  for (let i = 0; i < k; i++) { const p = a + i * d - (i ? 0 : 0.004), q = a + (i + 0.5) * d; slope(m, y, p, q, H - CAP, top, f, p, 0, q, CAP); m.quad([p, y(p) + top, f], [q, y(q) + top, f], [q, y(q) + top, -D - f], [p, y(p) + top, -D - f], p, 0, q, D).quad([q, y(q) + H - CAP, -D - f], [p, y(p) + H - CAP, -D - f], [p, y(p) + top, -D - f], [q, y(q) + top, -D - f], q, 0, p, CAP) }
  if (n === 0 || n === 2 * N - 1) m.quad([a - 0.004, y(a) + H - CAP, -D - f], [a - 0.004, y(a) + H - CAP, f], [a - 0.004, y(a) + top, f], [a - 0.004, y(a) + top, -D - f]) }) }
/** Close by: single blocks in four tones on a dark bed of mortar. */
function stones(m: Mesher, ctx: Ctx, l: [P, P], n: number) { along(m, ctx, l, (y, L) => {
  m.look({ col: 0x6b6458, rough: 0.95, age: 0.5 }); const o = 0.03, x0 = n === 0 || n >= 2 * N - 1 ? -o : 0, x1 = n === N - 1 || n === N || n >= 2 * N ? L + o : L; slope(m, y, x0, x1, -0.1, H - CAP, 0.012); const B: [number, number, number, number, number][] = [], R = [0, 0.2, 0.42, H - CAP], tall: [number, number][] = [], J = 0.009
  // rough courses: now and then a stone goes through the two upper ones
  const row = (r: number, from: number, to: number) => { for (let x = from, e = 0; x < to - 0.01; x = e) { e = x + 0.32 + 0.44 * rnd(x * 3.7 + n * 5.1 + r * 9); if (to - e < 0.26) e = to; const up = r === 1 && rnd(x * 9.1 + n * 2.3) < 0.2 && e - x < 0.6; if (up) tall.push([x, e]); B.push([x + J, e - J, r ? R[r] + J : -0.1, R[up ? 3 : r + 1] - (up || r === 2 ? 0 : J), rnd(x * 5.3 + n * 1.7 + r * 3)]) } }
  row(0, x0, x1); row(1, x0, x1); let x = x0; for (const [a, b] of [...tall, [x1, x1]]) { if (a - x > 0.02) row(2, x, a); x = b }
  ;[0x9c9484, 0x857d70, 0xaaa08c, 0x91877a].forEach((col, k) => { m.look({ tex: TEX.granite_rock, col, rough: 0.93, age: 0.6 }); for (const [x, e, a, b, v] of B) if (Math.floor(v * 4) === k) { const z = 0.024 + 0.018 * (v * 7 % 1), t = 0.016 * (v * 13 % 1), q = 0.016 * (v * 17 % 1), U = v * 37 % 3, V = v * 53 % 3, w = 2.2
    m.quad([x + t, y(x) + a, z], [e - q, y(e) + a, z], [e - t, y(e) + b, z - 0.008], [x + q, y(x) + b, z - 0.008], U, V, U + (e - x) * w, V + (b - a) * w) } }) }) }
const group = (n: number, f: (m: Mesher, ctx: Ctx, l: [P, P], i: number) => void): Piece[] => Array.from({ length: Math.ceil(LEGS.length / n) }, (_, k) => (m, ctx) => road(m, () => LEGS.slice(k * n, k * n + n).forEach((l, i) => f(m, ctx, l, k * n + i))))
export const median: Piece[] = [...group(20, wall), (m, ctx) => road(m, () => { m.look({ tex: TEX.soil_red, rough: 0.95 }); for (let i = 0; i < N; i++) { const [a, b] = [at(i), at(i + 1)], p = planterAt(a), q = planterAt(b), y = (s: number, c: number) => gsc(ctx, s, c) + PLANTER.soil, k = D - 0.02; m.quad([a, y(a, p[0]), -p[0] - k], [b, y(b, q[0]), -q[0] - k], [b, y(b, q[1]), -q[1] + k], [a, y(a, p[1]), -p[1] + k]) } })]
export const medianStones: Piece[] = group(8, (m, ctx, l, n) => { stones(m, ctx, l, n); paint(m, ctx, l, n) })
