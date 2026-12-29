import { BUCKET, type Mesher, PATTERN, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { type P, dist, fine, on, rnd } from '../kc-around/frame'
import { BRIDGE, FRONT, LOW, N_LOW, N_TALL, type Q, RED, SOUTH, SOUTH2, STOREY, TALL, Y_FRONT, Y_RED, Y_SOUTH, stand } from './levels'
const CONC = { tex: TEX.concrete, col: 0x9d988e, rough: 0.92, age: 0.75 }, DARK = { tex: TEX.concrete, col: 0x827d75, rough: 0.95, age: 0.8 }
/** Point of a four-cornered slab: u from corner 0 to 1, v from there to 3 and 2. */
export const pt = (q: Q, u: number, v: number): P => { const f = (i: 0 | 1) => (q[0][i] * (1 - u) + q[1][i] * u) * (1 - v) + (q[3][i] * (1 - u) + q[2][i] * u) * v; return [f(0), f(1)] }
/** Level four-cornered sheet, face up. */
export function sheet(m: Mesher, a: P, b: P, c: P, d: P, y: number) { const up = (b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]) > 0, V = (p: P): V3 => [p[0], y, p[1]]; if (up) m.quad(V(a), V(b), V(c), V(d)); else m.quad(V(d), V(c), V(b), V(a)) }
type Hole = readonly [number, number, number, number]
const RUST = [0x8f3a2c, 0x7d3426, 0xa04534, 0x6e3a28, 0x9a5038], GREYS = [0xa39e94, 0x95918a, 0xb2ada3, 0x8a857d]
/** Deck of formwork panels: every panel its own shade and height, some missing, shafts left open. mix: share of red. */
function deck(m: Mesher, q: Q, y: number, mix: (u: number, v: number) => number, holes: readonly Hole[], seed: number, size = 2.7) {
  const near = fine(), W = dist(q[0], q[1]), D = dist(q[1], q[2]), S = near ? size : 11, nu = Math.max(2, Math.round(W / S)), nv = Math.max(2, Math.round(D / (S * (near ? 0.75 : 1))))
  for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const u = (i + 0.5) / nu, v = (k + 0.5) / nv; if (holes.some(h => u > h[0] && u < h[1] && v > h[2] && v < h[3])) continue
    const r = rnd(i * 17.3 + k * 5.1 + seed), red = rnd(i * 3.7 + k * 11 + seed * 3) < mix(u, v); if (near && r < 0.035) continue
    m.look(red ? { tex: TEX.plywood, col: RUST[Math.floor(r * 5)], rough: 0.82, age: 0.85 } : { tex: TEX.concrete, col: GREYS[Math.floor(r * 4)], rough: 0.93, age: 0.7 }); const e = near ? 0.004 : 0; sheet(m, pt(q, (i + e) / nu, (k + e) / nv), pt(q, (i + 1 - e) / nu, (k + e) / nv), pt(q, (i + 1 - e) / nu, (k + 1 - e) / nv), pt(q, (i + e) / nu, (k + 1 - e) / nv), y + (near ? r * 0.12 : 0)) }
}
/** Edge of a slab all round, `t` thick, and its underside. */
function plate(m: Mesher, q: Q, y: number, t: number) { m.prism(q, y - t, y, false); m.cap(q, y - t, false) }
/** Walls of a shaft from `lo` to `hi`. */
function shaft(m: Mesher, q: Q, h: Hole, lo: number, hi: number) { m.look(DARK); const c = [pt(q, h[0], h[2]), pt(q, h[1], h[2]), pt(q, h[1], h[3]), pt(q, h[0], h[3])]; for (let i = 0; i < 4; i++) on(m, c[i], c[(i + 1) % 4], L => m.box(L / 2, lo, 0, L + 0.25, hi - lo, 0.25, 'b')) }
function columns(m: Mesher, q: Q, nu: number, nv: number, lo: number, hi: number, w = 0.7, edge = false) { for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) { if (edge && i > 0 && i < nu && k > 0 && k < nv) continue; const p = pt(q, 0.02 + 0.96 * i / nu, 0.02 + 0.96 * k / nv); m.box(p[0], lo, p[1], w, hi - lo, w, 'tb') } }
/** Starter bars over the columns, and short concrete stubs under some of them. */
function starters(m: Mesher, q: Q, nu: number, nv: number, y: number, seed: number, from = 0) { for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) { const v = k / nv; if (v < from) continue; const p = pt(q, 0.02 + 0.96 * i / nu, 0.02 + 0.96 * v), r = rnd(i * 7 + k * 3 + seed), h = r < 0.4 ? 0 : r < 0.75 ? 1 : 2.9; if (h) m.look(CONC).box(p[0], y, p[1], 0.6, h, 0.6, 'b')
  m.look({ tex: PATTERN.bars, col: 0x6e4630, pitch: 0.16, fill: 0.16, rough: 0.8 }, BUCKET.CUT); for (const a of [0, 90]) { m.push().move(p[0], y + h, p[1]).turn(a + 20); m.quad([-0.25, 0, 0], [0.25, 0, 0], [0.25, 1.5, 0], [-0.25, 1.5, 0]); m.pop() } } }
/** Upright props in rows along the edges. */
function props(m: Mesher, q: Q, lo: number, hi: number, step: number) { m.look({ col: 0xa3542f, rough: 0.7, metal: 0.3, age: 0.8 }); const M = pt(q, 0.5, 0.5); for (let e = 0; e < 4; e++) { const a = q[e], b = q[(e + 1) % 4], n = Math.round(dist(a, b) / step); for (const d of [0.03, 0.12]) for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, X = x + (M[0] - x) * d, Z = z + (M[1] - z) * d; m.bar([X, lo, Z], [X, hi, Z], 0.045, 0.045, 3) } } }
/** +1 when outside lies towards +z of a side drawn from corner to corner. */
const signed = (q: Q) => { let a = 0; for (let i = 0, j = 3; i < 4; j = i++) a += q[j][0] * q[i][1] - q[i][0] * q[j][1]; return a > 0 ? -1 : 1 }
/** Joists that stick out under a deck of formwork, with a guard rail over it. */
function joists(m: Mesher, q: Q, y: number, step: number) { const s = signed(q); for (let e = 0; e < 4; e++) on(m, q[e], q[(e + 1) % 4], L => { const n = Math.round(L / step); m.look({ tex: TEX.plywood, col: 0x7d5a36, rough: 0.85, age: 0.7 }); for (let i = 0; i < n; i++) m.box((i + 0.5) * L / n, y - 0.42, s * (0.2 + rnd(i + e) * 0.3), 0.12, 0.16, 1.1, s > 0 ? 'n' : 's')
  m.look({ col: 0xb59a3c, rough: 0.6, age: 0.6 }); m.bar([0, y + 1.05, 0], [L, y + 1.05, 0], 0.025, 0.025, 3); for (let i = 0; i <= n / 3; i++) m.bar([i * 3 * L / n, y, 0], [i * 3 * L / n, y + 1.1, 0], 0.025, 0.025, 3) }) }
const net = (m: Mesher, a: P, b: P, f0: number, f1: number, y0: number, y1: number, out: number, col = 0x2e7f93) => on(m, a, b, L => { m.look({ tex: PATTERN.net, col, pitch: 0.05, fill: 0.66, rough: 0.9 }, BUCKET.CUT).quad([L * f0, y0, out], [L * f1, y0, out], [L * f1, y1, out], [L * f0, y1, out]) })
const NU = 6, NV = 7
export function tallFrame(m: Mesher, ctx: Ctx) {
  const g = stand(ctx, TALL), top = g + N_TALL * STOREY, q = TALL, lo = g - 4, s = signed(q); m.look(CONC); columns(m, q, NU, NV, lo, top - 0.3, 0.85, !fine())
  for (let k = 1; k <= N_TALL; k++) { const y = g + k * STOREY; m.look(CONC); plate(m, q, y, 0.3); if (k < N_TALL) m.cap(q, y); if (fine()) { m.look(DARK); for (let e = 0; e < 4; e++) on(m, q[e], q[(e + 1) % 4], L => m.box(L / 2, y - 0.95, -s * 0.7, L - 1.2, 0.65, 0.45, 't')) } }
  if (!fine()) { m.look({ col: 0x3b3934, rough: 0.95 }); m.prism([pt(q, 0.12, 0.12), pt(q, 0.88, 0.12), pt(q, 0.88, 0.88), pt(q, 0.12, 0.88)], lo, top - 0.3, false) }
}
/** Top deck: rough grey with stubs and starter bars, red panels on the quarter towards the main road and the flyover. */
export function tallTop(m: Mesher, ctx: Ctx) {
  const g = stand(ctx, TALL), top = g + N_TALL * STOREY, h: Hole[] = [[0.3, 0.44, 0.42, 0.56], [0.72, 0.84, 0.7, 0.8]]; deck(m, TALL, top + 0.03, (u, v) => u > 0.52 && v > 0.42 && v < 0.97 ? 0.97 : 0.05, h, 5, 2.9)
  if (!fine()) return; for (const k of h) shaft(m, TALL, k, g, top + 1.4); starters(m, TALL, NU, NV, top + 0.05, 3); joists(m, TALL, top, 1.9)
}
export function tallNets(m: Mesher, ctx: Ctx) {
  const g = stand(ctx, TALL), top = g + N_TALL * STOREY, q = TALL, s = signed(q), o = s * 0.9; net(m, q[0], q[1], 0, 0.05, g, top + 1.5, o); net(m, q[0], q[1], 0.9, 1, g, top - 2, o); net(m, q[1], q[2], 0, 0.08, g, top - 3, o); net(m, q[3], q[0], 0.86, 1, g, top + 1.5, o); net(m, q[0], q[1], 0.05, 0.9, top - 1.1, top + 0.6, o)
  if (!fine()) return; props(m, q, g + STOREY * (N_TALL - 1), top - 0.4, 2.6)
  m.look({ tex: TEX.plaster_old, col: 0x9d958b, rough: 0.95, age: 0.6 }); for (const [e, a, b, k] of [[1, 0.2, 0.34, 1], [1, 0.5, 0.64, 0], [0, 0.4, 0.55, 0], [2, 0.1, 0.4, 0], [2, 0.5, 0.8, 1], [3, 0.2, 0.5, 0]] as const) on(m, q[e], q[(e + 1) % 4], L => m.box(L * (a + b) / 2, g + k * STOREY, -s * 1.3, L * (b - a), 2.6, 0.2, 'b'))
}
/** Lower part before the tall frame: grey, columns standing up, hardly any red. */
export function lowFrame(m: Mesher, ctx: Ctx) {
  const g = stand(ctx, LOW), q = LOW, top = g + N_LOW * STOREY - 1.5; m.look(CONC); columns(m, q, 5, 4, g - 4, top - 0.3, 0.8, !fine()); for (let k = 1; k <= N_LOW; k++) { const y = g + k * STOREY - 1.5; m.look(CONC); plate(m, q, y, 0.3); if (k < N_LOW) m.cap(q, y) }
  const h: Hole[] = [[0.4, 0.55, 0.35, 0.6]]; deck(m, q, top + 0.03, (_, v) => v > 0.75 ? 0.35 : 0.08, h, 9); if (!fine()) { m.look({ col: 0x3f3c37, rough: 0.95 }).prism([pt(q, 0.1, 0.1), pt(q, 0.9, 0.1), pt(q, 0.9, 0.9), pt(q, 0.1, 0.9)], g - 3, top - 0.3, false); return }
  shaft(m, q, h[0], g, top + 3.2); starters(m, q, 5, 4, top + 0.05, 14); joists(m, q, top, 2.2); props(m, q, g, g + STOREY - 1.8, 2.4)
}
/** A low slab on props with red-brown formwork, open joist bays, shafts with concrete walls. */
function lowSlab(m: Mesher, ctx: Ctx, q: Q, h: number, holes: readonly Hole[], red: number, seed: number, nu: number, nv: number) {
  const g = stand(ctx, q), top = g + h; m.look(CONC); plate(m, q, top, 0.32); columns(m, q, nu, nv, g - 3, top - 0.3, 0.65, !fine()); deck(m, q, top + 0.03, () => red, holes, seed)
  if (!fine()) { m.look({ col: 0x37302a, rough: 0.95 }).prism([pt(q, 0.06, 0.06), pt(q, 0.94, 0.06), pt(q, 0.94, 0.94), pt(q, 0.06, 0.94)], g - 2, top - 0.3, false); return }
  for (const k of holes) { const c = [pt(q, k[0], k[2]), pt(q, k[1], k[2]), pt(q, k[1], k[3]), pt(q, k[0], k[3])] as const; m.look({ col: 0x26221e, rough: 0.95 }); sheet(m, ...c, top - 0.9); if (k[1] - k[0] > 0.12) shaft(m, q, k, g, top + 0.9); else { m.look({ tex: PATTERN.mesh, col: 0x8a7a63, pitch: 0.7, fill: 0.22, rough: 0.8 }, BUCKET.CUT); sheet(m, ...c, top + 0.05) } }
  props(m, q, g, top - 0.35, 2.1); joists(m, q, top, 1.7)
}
const BAYS: Hole[] = [0, 1, 2, 3, 4, 5].map(i => [0.06 + i * 0.155, 0.15 + i * 0.155, 0.78, 0.92] as Hole)
export const redSlab = (m: Mesher, ctx: Ctx) => { lowSlab(m, ctx, RED, Y_RED, [...BAYS, [0.22, 0.62, 0.5, 0.68]], 0.93, 31, 6, 4); const q = RED, g = stand(ctx, q); if (fine()) net(m, q[1], q[2], 0.1, 0.9, g + 0.6, g + Y_RED - 1, signed(q) * 1.4) }
export const frontSlab = (m: Mesher, ctx: Ctx) => { lowSlab(m, ctx, FRONT, Y_FRONT, [[0.4, 0.66, 0.44, 0.62], [0.68, 0.8, 0.5, 0.6], [0.2, 0.33, 0.28, 0.4]], 0.9, 47, 6, 5) }
export const bridge = (m: Mesher, ctx: Ctx) => lowSlab(m, ctx, BRIDGE, 4, [], 0.8, 53, 2, 1)
/** Slab at Galaxy's side: red deck, and a finished grey slab a step lower beside it, rebar in rows. */
export const southSlab = (m: Mesher, ctx: Ctx) => { lowSlab(m, ctx, SOUTH, Y_SOUTH, [[0.3, 0.38, 0.3, 0.42], [0.6, 0.68, 0.55, 0.66], [0.72, 0.9, 0.25, 0.4]], 0.96, 61, 7, 4); if (fine()) starters(m, SOUTH, 7, 4, stand(ctx, SOUTH) + Y_SOUTH, 71, 0.5) }
export function southGrey(m: Mesher, ctx: Ctx) {
  lowSlab(m, ctx, SOUTH2, Y_SOUTH - 0.9, [[0.4, 0.55, 0.1, 0.2]], 0.03, 67, 4, 4); if (!fine()) return; const g = stand(ctx, SOUTH2) + Y_SOUTH - 0.85
  m.look({ tex: PATTERN.bars, col: 0x7a4a32, pitch: 0.3, fill: 0.14, rough: 0.8 }, BUCKET.CUT); for (const v of [0.05, 0.35, 0.6, 0.85]) on(m, pt(SOUTH2, 0.05, v), pt(SOUTH2, 0.95, v), L => m.quad([0, g, 0], [L, g, 0], [L, g + 1.2, 0], [0, g + 1.2, 0]))
}
