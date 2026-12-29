import type { Mesher, V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curve, DOWN, foot, mix, type P, type Piece, rnd, ss, UP, type Way } from './frame'
/**
 * The cutting of Dallas Centre Road: broken granite on both sides, scrub on top. The way of drawing jointed granite is that of knowledge-city-west/rock.ts.
 * u runs along the road with the hill on its left, w goes into the hill from the foot of the face. The foot follows the ground at run time. Behind the crest the top runs level until the hill is as high, and there half a metre into it, so it fits
 * the slope of today and a steeper one. Heights by eye from the owner's aerials 33 and 34 (+-3 m).
 */
export interface Cut { way: Way; /** from the middle of the carriageway to the foot */ off: readonly P[]; /** height of the crest over the foot */ h: readonly P[]; /** deepest reach into the hill */ deep: readonly P[]; /** how far the crest lies behind the foot, as a share of the height */ lean: readonly P[]; k: number }
/** West and north side, from the corner wall uphill (u 0 at z 1355, 80 at z 1278, 325 at z 1036). */
export const WEST: Cut = { way: UP, off: [[0, 11.4], [44, 11.4], [66, 8.4], [330, 8]], h: [[0, 1.4], [20, 4.4], [34, 6], [40, 8.6], [54, 9.4], [76, 11.5], [120, 14], [165, 15.6], [215, 15], [258, 12], [288, 8.6], [312, 4.4], [325, 1.2]], deep: [[0, 6], [20, 13], [40, 21], [60, 28], [300, 28], [325, 12]], lean: [[0, 1.1], [30, 0.8], [40, 0.3], [70, 0.17], [325, 0.14]], k: 1 }
/** East side, downhill to the mouth (u 165 at z 1212, 312 at z 1358): low and broken above, 12 m high near the mouth. */
export const EAST: Cut = { way: DOWN, off: [[0, 7.9], [270, 7.9], [313, 9]], h: [[0, 1.5], [14, 5], [60, 6.4], [130, 6.6], [165, 9], [200, 11.8], [262, 12.6], [285, 11.6], [299, 8.6], [308, 4], [313, 1.6]], deep: [[0, 10], [40, 18], [280, 22], [313, 9]], lean: [[0, 0.35], [160, 0.3], [200, 0.16], [285, 0.17], [313, 0.4]], k: 400 }
export const uw = (c: Cut, u: number, w: number) => c.way.at(u, curve(c.off, u) + w)
export const crest = (c: Cut, u: number) => { const h = curve(c.h, u); return Math.max(0.6, h + (rnd(Math.floor(u / 5) + c.k) - 0.5) * 1.8 * ss(2, 9, h)) }
const lean = (c: Cut, u: number) => crest(c, u) * curve(c.lean, u)
/** How far back the hill has come up to the crest (then the top ends there), or the deepest reach. */
export function reach(ctx: Ctx, c: Cut, u: number) { const g = foot(ctx, uw(c, u, 0)), top = g + curve(c.h, u) - 0.5, l = lean(c, u), D = curve(c.deep, u); for (let w = l + 2; w < D; w += 1) if (foot(ctx, uw(c, u, w)) > top) return w + 0.8; return Math.max(l + 3, D) }
/** Height of the top, t 0 at the crest to 1 at the back. */
const roof = (ctx: Ctx, c: Cut, u: number, l: number, D: number, t: number) => { const q = uw(c, u, mix(l, D, t)), g = foot(ctx, q), y0 = foot(ctx, uw(c, u, 0)) + crest(c, u), y1 = foot(ctx, uw(c, u, D)) - 0.5, e = y0 - y1 > 3 ? Math.cos(t * Math.PI / 2) ** 0.75 : 1 - t; return { q, y: t > 0.99 ? y1 : Math.max(mix(y1, y0, e), g + 0.12) } }
interface Block { d: number; d2: number; c: number; crack: number }
const O = { q: 0, r: 0, x: 0, y: 0, Q: 0, R: 0, X: 0, Y: 0, a: 0, b: 0 }
/** Blocks of the face: the nearest and second nearest at (u, v). Kept in numbers, since the rock asks thousands of times. */
function cells(u: number, v: number, su: number, sv: number, k: number) {
  const a = (u + v * 0.18) / su, b = v / sv, i = Math.floor(a), j = Math.floor(b); let d1 = 9, d2 = 9, q1 = 0, r1 = 0, x1 = 0, y1 = 0, q2 = 0, r2 = 0, x2 = 0, y2 = 0
  for (let q = i - 1; q <= i + 1; q++) for (let r = j - 1; r <= j + 1; r++) { const h = rnd(q * 7.1 + r * 3.3 + k), x = q + 0.05 + h * 0.9, y = r + 0.05 + (h * 977 % 1) * 0.9, ex = Math.abs(a - x), ey = Math.abs(b - y), d = Math.max(ex, ey * 0.9) + 0.25 * Math.sqrt(ex * ex + ey * ey); if (d < d1) { d2 = d1; q2 = q1; r2 = r1; x2 = x1; y2 = y1; d1 = d; q1 = q; r1 = r; x1 = x; y1 = y } else if (d < d2) { d2 = d; q2 = q; r2 = r; x2 = x; y2 = y } }
  O.q = q1; O.r = r1; O.x = x1; O.y = y1; O.Q = q2; O.R = r2; O.X = x2; O.Y = y2; O.a = a; O.b = b; return d2 - d1
}
const plane = (q: number, r: number, x: number, y: number, k: number) => { const s = q * 13.7 + r * 5.9 + k; return rnd(s) - 0.5 + (O.a - x) * (rnd(s + 1) - 0.5) * 1.1 + (O.b - y) * (rnd(s + 2) - 0.6) * 1.1 }
function block(u: number, v: number, su: number, sv: number, k: number): Block { const crack = cells(u, v, su, sv, k); return { d: plane(O.q, O.r, O.x, O.y, k), d2: plane(O.Q, O.R, O.X, O.Y, k), c: rnd(O.q * 13.7 + O.r * 5.9 + k + 3), crack } }
/** Upright joints stand closer than level ones, as in both aerials. */
const SU = 4.3, SV = 5.6, idAt = (u: number, v: number, k: number) => { cells(u, v, SU, SV, k); return (O.q + 60) * 64 + O.r + 8 }
const GREY = [0xa3988a, 0x93897c, 0xb3a898, 0x857a6d], RUST = [0xa4785a, 0xae8462, 0x997155, 0xa6886a]
export type P3 = [number, number, number]
export type Tri = [number, number, number, number]
/** Triangles (a, b, c, group) whose light runs softly across a group and breaks where groups meet, as on weathered rock. */
export function soft(m: Mesher, P: readonly (readonly number[])[], T: readonly Tri[], draw: (t: Tri, corner: number) => boolean) {
  const S = new Map<number, number[]>(), key = (i: number, g: number) => i * 8192 + g % 8192, N = T.map(([i, j, k, g]) => { const a = P[i], b = P[j], c = P[k], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const q of [i, j, k]) { const s = S.get(key(q, g)); if (s) for (let r = 0; r < 3; r++) s[r] += n[r]; else S.set(key(q, g), [n[0], n[1], n[2]]) } return n })
  T.forEach((t, x) => { const n = N[x], l = 0.3 / (Math.hypot(n[0], n[1], n[2]) || 1), V = (i: number) => { const s = S.get(key(i, t[3]))!, k = 0.7 / (Math.hypot(s[0], s[1], s[2]) || 1), p = P[i]; return m.v(p[0], p[1], p[2], n[0] * l + s[0] * k, n[1] * l + s[1] * k, n[2] * l + s[2] * k, 0, 0) }
    if (!draw(t, t[0])) return; const a = V(t[0]); draw(t, t[1]); const b = V(t[1]); draw(t, t[2]); m.tri(a, b, V(t[2])) })
}
interface Net { c: Cut; nu: number; nv: number; near: boolean; /** columns and lines over the top worked out once, for all pieces */ cols: Map<number, { p: P3[]; t: P3[] }>; tops: Map<number, P3[]>; of: unknown }
const kept = (ctx: Ctx, f: Net) => { if (f.of !== ctx.ground) { f.cols.clear(); f.tops.clear(); f.of = ctx.ground } return f }
const net = (c: Cut, near: boolean): Net => ({ c, near, cols: new Map(), tops: new Map(), of: null, nu: Math.round(c.way.len / (near ? 1.75 : 13)), nv: near ? 12 : 2 })
/** Column i, from foot to crest; `t` is [u, height, crack]. Near, points beside a crack move onto it, so that the edges of blocks run clean. */
function column(ctx: Ctx, f: Net, i: number) { const C = kept(ctx, f).cols; let r = C.get(i); if (!r) C.set(i, r = makeColumn(ctx, f, i)); return r }
function makeColumn(ctx: Ctx, { c, nu, nv, near }: Net, i: number): { p: P3[]; t: P3[] } {
  const du = c.way.len / nu, U = du * i, p: P3[] = [], t: P3[] = [], edge = i === 0 || i === nu, H = crest(c, U), size = ss(1, 6, H)
  for (let k = 0; k <= nv; k++) {
    let u = U, v = H * k / nv
    if (near && !edge) { const s = cells(u, v, SU, SV, c.k); if (s < 0.3) { const h = 0.05, x = (cells(u + h, v, SU, SV, c.k) - s) / h, y = k && k < nv ? (cells(u, v + h, SU, SV, c.k) - s) / h : 0, g = x * x + y * y; if (g > 1e-3) { const w = Math.sqrt(g), l = Math.min(s / w, 0.36 * du) / w; u -= x * l; v -= y * l } } }
    const A = block(u, v, SU, SV, c.k), join = near ? Math.max(0, 1 - A.crack / 0.1) : 0, B = near ? block(u, v, 1.7, 1.9, c.k + 50).d : 0
    // the blocks step back from the foot line only, never out over the footpath
    const D = near ? ((A.d * (1 - join / 2) + A.d2 * join / 2) * 2 + B * 0.4 * (1 - join) - 1 - join * 0.25) * size : -size, w = Math.max(0, lean(c, u) * (H ? k / nv : 0) ** 1.15 - D), q = uw(c, u, w), g = foot(ctx, uw(c, u, 0))
    p.push([q[0], g - (k ? 0 : 1.2) + v, q[1]]); t.push([u, v, join])
  }
  return { p, t }
}
const drift = (x: number, y: number, s: number) => { const i = Math.floor(x), j = Math.floor(y), q = (v: number) => v * v * (3 - 2 * v), a = q(x - i), b = q(y - j), h = (p: number, r: number) => rnd(p * 7.3 + r * 13.1 + s); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b }
function facets(ctx: Ctx, f: Net, i0: number, i1: number) {
  const a = Math.max(0, i0 - 1), b = Math.min(f.nu, i1 + 1), P: P3[] = [], Q: P3[] = [], T: Tri[] = [], w = f.nv + 1; for (let i = a; i <= b; i++) { const c = column(ctx, f, i); P.push(...c.p); Q.push(...c.t) }
  for (let i = 0; i < b - a; i++) for (let k = 0; k < f.nv; k++) { const [q, r, s, t] = [i * w + k, (i + 1) * w + k, (i + 1) * w + k + 1, i * w + k + 1], id = (e: number, o: number, n: number) => idAt((Q[e][0] + Q[o][0] + Q[n][0]) / 3, (Q[e][1] + Q[o][1] + Q[n][1]) / 3, f.c.k), x0 = id(q, r, s), x1 = id(q, s, t)
    let d = i + a + k & 1; const split = f.near && x0 !== x1; if (split || !d) { const y0 = id(q, r, t), y1 = id(r, s, t); if (split && y0 === y1) d = 0; else if (f.near && !split && y0 !== y1) d = 1; if (!d) { T.push([q, r, t, y0], [r, s, t, y1]); continue } }
    T.push([q, r, s, x0], [q, s, t, x1]) }
  return { P, Q, T, a, w }
}
const mixc = (a: number, b: number, k: number, l: number) => [16, 8, 0].reduce((o, s) => o | Math.min(255, Math.round(((a >> s & 255) * (1 - k) + (b >> s & 255) * k) * l)) << s, 0)
/** The face between columns i0 and i1. Mostly cream grey, rust in places, dark water marks running down, joints darker, fresher towards the foot. */
function skin(m: Mesher, ctx: Ctx, f: Net, i0: number, i1: number) {
  const { P, Q, T, a, w } = facets(ctx, f, i0, i1); soft(m, P, T, (t, n) => { const c = Math.floor(Math.min(t[0], t[1], t[2]) / w) + a; if (c < i0 || c >= i1) return false; const [u, v, j] = Q[n], g = t[3] + f.c.k, rust = Math.max(0, Math.min(1, (drift(u / 17, v / 12, 3 + f.c.k) - 0.62) * 1.6 + rnd(g * 3.7) * 0.75 - 0.28 + (drift(u / 2.6, v / 22, 8) - 0.5) * 0.7))
    m.look({ tex: TEX.granite_rock, tri: true, col: mixc(GREY[g % 4], RUST[(g >> 2) % 4], rust, (0.84 + 0.3 * rnd(g * 1.9)) * (0.72 + 0.5 * drift(u / 1.3, v / 8, 21)) * (1 - 0.18 * j)), rough: 0.93, age: 0.3 }); return true })
}
/** Close by: open joints, dark strips along the edges where two blocks meet. guess: how wide. */
function joints(m: Mesher, ctx: Ctx, f: Net, i0: number, i1: number) {
  const { P, T, a, w } = facets(ctx, f, i0, i1), E = new Map<number, [number, P3]>(); m.look({ col: 0x3a322b, rough: 1, age: 0 })
  for (const t of T) { const [p, q, r] = [P[t[0]], P[t[1]], P[t[2]]], e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], g = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], n: P3 = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l
    for (let k = 0; k < 3; k++) { const i = Math.min(t[k], t[(k + 1) % 3]), j = Math.max(t[k], t[(k + 1) % 3]), o = E.get(i * 65536 + j); if (!o) { E.set(i * 65536 + j, [t[3], n]); continue }
      const c = Math.floor(i / w) + a; if (o[0] === t[3] || c < i0 || c >= i1 || rnd(o[0] * 1.3 + t[3] * 1.3) < 0.3) continue
      strip(m, P[i], P[j], [n[0] + o[1][0], n[1] + o[1][1], n[2] + o[1][2]], 0.012 + 0.05 * rnd((i + a * w) * 2.3), 0.012 + 0.05 * rnd((j + a * w) * 2.3)) } }
}
/** Strip along A-B lying 5 cm off a surface with the normal N, half widths ha and hb. */
function strip(m: Mesher, A: P3, B: P3, N: P3, ha: number, hb: number) {
  const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], s = [d[1] * N[2] - d[2] * N[1], d[2] * N[0] - d[0] * N[2], d[0] * N[1] - d[1] * N[0]], L = Math.hypot(s[0], s[1], s[2]) || 1, M = 0.05 / (Math.hypot(N[0], N[1], N[2]) || 1), at = (p: P3, g: number): V3 => [p[0] + N[0] * M + s[0] * g / L, p[1] + N[1] * M + s[1] * g / L, p[2] + N[2] * M + s[2] * g / L]
  m.quad(at(A, ha), at(B, hb), at(B, -hb), at(A, -ha))
}
/** Half pipes of the blast holes: panels of upright grooves 0.9 m apart from the crest downwards. guess: which panels. */
function drills(m: Mesher, ctx: Ctx, f: Net, i0: number, i1: number) {
  m.look({ tex: TEX.granite_rock, tri: true, col: 0x564c42, rough: 1, age: 0 }); let L = column(ctx, f, i0).p
  for (let i = i0; i < i1; i++) { const R = column(ctx, f, i + 1).p, panel = Math.floor(i / 6); if (rnd(panel * 3.1 + f.c.k) > 0.42 && crest(f.c, i * f.c.way.len / f.nu) > 6) for (const s of [0, 0.5]) { const from = 3 + Math.floor(rnd(panel + 7) * 4), at = (k: number): P3 => [mix(L[k][0], R[k][0], s), mix(L[k][1], R[k][1], s), mix(L[k][2], R[k][2], s)], a = uw(f.c, i * f.c.way.len / f.nu, 0), b = uw(f.c, i * f.c.way.len / f.nu, 1), N: P3 = [a[0] - b[0], 0.1, a[1] - b[1]]; for (let k = from; k < f.nv; k++) strip(m, at(k), at(k + 1), N, 0.035, 0.035) } L = R }
}
const ROWS = 7
/** One line over the top, from the crest to where it goes into the hill. */
function line(ctx: Ctx, f: Net, i: number) { const C = kept(ctx, f).tops; let r = C.get(i); if (!r) C.set(i, r = makeLine(ctx, f, i)); return r }
function makeLine(ctx: Ctx, f: Net, i: number): P3[] {
  const rows = f.near ? ROWS : 2, u = f.c.way.len * i / f.nu, l = lean(f.c, u) + 1.1, D = Math.max(l + 2, reach(ctx, f.c, u)), r: P3[] = [column(ctx, f, i).p[f.nv]]
  for (let k = 1; k <= rows; k++) { const t = k / rows, { q, y } = roof(ctx, f.c, u, l, D, t); r.push([q[0], y + (k < rows && f.near ? (rnd(i * 3.1 + k * 17 + f.c.k) - 0.4) * 1.1 * ss(1, 6, crest(f.c, u)) : 0), q[1]]) } return r
}
/** Scrubby top between columns, every second column of the face: dry grass, red earth, bare slabs. */
function back(m: Mesher, ctx: Ctx, f: Net, step: number, j0: number, j1: number) {
  const N = Math.floor(f.nu / step) + 1, P: P3[] = [], T: Tri[] = [], a = Math.max(0, j0 - 1), b = Math.min(N - 1, j1 + 1), own = new Set<Tri>(); let w = 0; for (let i = a; i <= b; i++) { const L = line(ctx, f, i * step); w = L.length; P.push(...L) }
  for (let i = a; i < b; i++) for (let k = 0; k + 1 < w; k++) { const o = (i - a) * w + k, t = drift(i / 2.6 * step / 2, k / 1.6, 77 + f.c.k), g = t > 0.7 ? 3 : t > 0.56 ? 2 : t < 0.34 ? 1 : 0, put = (...n: Tri) => { T.push(n); if (i >= j0 && i < j1) own.add(n) }
    if (k || step === 1) { put(o, o + w, o + w + 1, g); put(o, o + w + 1, o + 1, g); continue } let l = o; for (let e = 1; e <= step; e++) { const r = e === step ? o + w : P.push(column(ctx, f, i * step + e).p[f.nv]) - 1; put(l, r, e > step / 2 ? o + w + 1 : o + 1, g); if (e === Math.floor(step / 2) + 1) put(l, o + w + 1, o + 1, g); l = r } }
  soft(m, P, T, (t, n) => { if (!own.has(t)) return false; const v = 0.88 + 0.24 * rnd(n * 1.7 + 5), g = t[3], col = mixc([0x8d8a55, 0x757c49, 0x9a6e50, 0xa39482][g], 0, 0, v); m.look({ tex: g === 3 ? TEX.granite_rock : g === 2 ? TEX.soil_red : TEX.grass_dry, tri: true, col, rough: 0.95, age: 0.3 }); return true })
}
/** Both ends of the rock, closed with a fan. */
function ends(m: Mesher, ctx: Ctx, f: Net, step: number) {
  const last = Math.floor(f.nu / step) * step; for (const e of [0, 1]) { const i = e ? last : 0, r = line(ctx, f, i), p = column(ctx, f, i).p, u = f.c.way.len * i / f.nu, q = uw(f.c, u, 4), P: P3[] = [[q[0], foot(ctx, q) - 1.5, q[1]]], T: Tri[] = []
    for (const row of [p, r]) { const o = P.length, flip = row === p ? e : 1 - e; P.push(...row); for (let k = 0; k + 1 < row.length; k++) T.push(flip ? [o + k, 0, o + k + 1, 0] : [0, o + k, o + k + 1, 0]) } soft(m, P, T, () => { m.look({ tex: TEX.granite_rock, tri: true, col: GREY[1], rough: 0.93 }); return true }) }
}
const STEP = 2, W = net(WEST, true), E = net(EAST, true), FW = net(WEST, false), FE = net(EAST, false)
const parts = (n: number, k: number, f: (m: Mesher, ctx: Ctx, a: number, b: number) => void): Piece[] => Array.from({ length: k }, (_, i) => (m, ctx) => f(m, ctx, Math.round(n * i / k), Math.round(n * (i + 1) / k)))
export const farRock: Piece = (m, ctx) => { for (const f of [FW, FE]) { skin(m, ctx, f, 0, f.nu); back(m, ctx, f, 1, 0, f.nu); ends(m, ctx, f, 1) } }
export const rock: Piece[] = [W, E].flatMap(f => { const last = Math.floor(f.nu / STEP); return [...parts(last * STEP, 24, (m, ctx, a, b) => skin(m, ctx, f, a, b)), ...parts(last, 9, (m, ctx, a, b) => back(m, ctx, f, STEP, a, b)), (m, ctx) => ends(m, ctx, f, STEP)] as Piece[] })
export const cracks: Piece[] = [W, E].flatMap(f => { const last = Math.floor(f.nu / STEP) * STEP; return [...parts(last, 14, (m, ctx, a, b) => joints(m, ctx, f, a, b)), ...parts(last, 3, (m, ctx, a, b) => drills(m, ctx, f, a, b))] })
/** Points on the top for bushes: [x, y, z]; used by clear.mjs. */
export const onTop = (ctx: Ctx, c: Cut, u: number, t: number) => { const l = lean(c, u) + 1.1, D = Math.max(l + 2, reach(ctx, c, u)); const { q, y } = roof(ctx, c, u, l, D, t); return [q[0], y, q[1]] as P3 }
/** Outline of the top on the ground, foot line and back line. */
export const outline = (ctx: Ctx, c: Cut, step = 12): { front: P[]; back: P[] } => { const n = Math.round(c.way.len / step), at = (i: number) => c.way.len * i / n; return { front: Array.from({ length: n + 1 }, (_, i) => uw(c, at(i), 0)), back: Array.from({ length: n + 1 }, (_, i) => uw(c, at(i), reach(ctx, c, at(i)))) } }
