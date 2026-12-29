import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { along, dist, ground, mix, type P, shift } from './frame'
/** White metal bands and set-back strip windows: the wall of iLabs Centre and of the low white building. */
export const WHITE = 0xe6e8e8, FRAME = 0x9aa5a8
let near = true
export const detail = (b: boolean) => { near = b }
export const isNear = () => near
export const white = (m: Mesher, age = 0.35, col = WHITE) => m.look({ col, tex: near ? TEX.acp_panel : 0, rough: 0.5, age, bump: 0.6 })
export const plain = (m: Mesher, col: number, rough = 0.8, age = 0.4) => m.look({ col, rough, age })
export const thin = (p: readonly P[]) => near || p.length < 4 ? p : p.filter((_, i) => i === 0 || i === p.length - 1 || i % 2 === 0)
export interface Rib {
  /** upper edge of the glass of row k, height of the glass, first row to try */ T: (k: number) => number; vis: number
  /** highest row, upper edge of the band over it */ top: number; y1: number
  /** the wall stands on a roof at this height */ y0?: number; /** lowest row allowed; the band ends below it at `foot` instead of running into the ground */ low?: number; foot?: number
  seed?: number; lit?: number; tint?: number; bay?: number; /** real mullions every so many bays */ every?: number; age?: number; col?: number; rooms?: number
}
/** Rows of a stretch between a and b that clear the ground. */
export const lowest = (o: Rib, g: number) => { let k = o.low ?? o.top; if (o.low === undefined) while (o.T(k - 1) - o.vis > g + 0.35 && k > -4) k--; return k }
const level = (ctx: Ctx, a: P, b: P, o: Rib) => o.y0 ?? Math.max(ground(ctx, a), ground(ctx, b), ground(ctx, mix(a, b, 0.5)))
export function ribbon(m: Mesher, ctx: Ctx, path0: readonly P[], o: Rib) {
  const path = thin(path0), r = near ? 0.18 : 0.03, inn = shift(path, -r), bay = o.bay ?? 1.5
  const K = path.slice(1).map((b, i) => lowest(o, level(ctx, path[i], b, o)))
  const q = (a: P, b: P, y0: number, y1: number, u0: number, u1: number, v0: number, v1: number) => m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], u0, v0, u1, v1)
  white(m, o.age, o.col); let s = 0
  for (let i = 0; i + 1 < path.length; i++) {
    const a = path[i], b = path[i + 1], A = inn[i], B = inn[i + 1], L = dist(a, b), k0 = K[i], foot = o.foot ?? o.y0 ?? Math.min(ground(ctx, a), ground(ctx, b)) - 0.5
    for (let k = k0 - 1; k <= o.top; k++) { const lo = k < k0 ? foot : o.T(k), hi = k === o.top ? o.y1 : o.T(k + 1) - o.vis; if (hi > lo + 0.02) q(a, b, lo, hi, s, s + L, lo, hi) }
    if (near) for (let k = k0; k <= o.top; k++) { const t = o.T(k), f = t - o.vis; m.quad([a[0], f, a[1]], [b[0], f, b[1]], [B[0], f, B[1]], [A[0], f, A[1]]); m.quad([A[0], t, A[1]], [B[0], t, B[1]], [b[0], t, b[1]], [a[0], t, a[1]]) }
    s += L
  }
  s = 0
  for (let i = 0; i + 1 < path.length; i++) { const L = dist(path[i], path[i + 1]); for (let k = K[i]; k <= o.top; k++) { m.glass(o.tint ?? PANE.ribbon[0], PANE.ribbon[1], o.lit ?? 0.5, (o.seed ?? 7) + k * 13, { rooms: o.rooms ?? ROOMS.office, spandrel: 0, joints: 1 }); q(inn[i], inn[i + 1], o.T(k) - o.vis, o.T(k), s / bay, (s + L) / bay, k, k + 1) } s += L }
  if (near && o.every) { // aluminium mullions: front and both cheeks
    m.look({ col: FRAME, rough: 0.4, metal: 0.5, age: 0.2 }); const w = 0.035, d = 0.09
    let e = 0, i = 0; for (const { p, n, s: at } of along(inn, bay * o.every, bay * o.every)) {
      while (i + 2 < inn.length && at > e + dist(inn[i], inn[i + 1])) { e += dist(inn[i], inn[i + 1]); i++ }
      const tx = n[1], tz = -n[0], c = (u: number, v: number): P => [p[0] + tx * u + n[0] * v, p[1] + tz * u + n[1] * v]
      for (let k = K[Math.min(i, K.length - 1)]; k <= o.top; k++) { const y0 = o.T(k) - o.vis, y1 = o.T(k); q(c(-w, d), c(w, d), y0, y1, 0, 0.07, 0, 1.7); q(c(-w, 0), c(-w, d), y0, y1, 0, 0.09, 0, 1.7); q(c(w, d), c(w, 0), y0, y1, 0, 0.09, 0, 1.7) }
    }
  }
}
/** Flat roof with the inner face of its parapet and a coping; `path` is the closed outline. `skip` leaves out edges that lie against a higher wall. */
export function roof(m: Mesher, ring: readonly P[], y: number, top: number, col: number, skip: readonly number[] = [], tex: number = TEX.concrete) {
  const r = near ? ring : ring.filter((p, i) => { const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], c = Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / (dist(a, b) || 1); return c > 0.9 })
  m.look({ col, tex: near ? tex : 0, rough: 0.9, age: 0.7 }).cap(r, y); if (!near) return
  const inn = shift(ring, -0.2, true); white(m, 0.6)
  ring.forEach((a, i) => { if (skip.includes(i)) return; const j = (i + 1) % ring.length, b = ring[j], A = inn[i], B = inn[j]; m.quad([a[0], top, a[1]], [b[0], top, b[1]], [B[0], top, B[1]], [A[0], top, A[1]]); m.quad([B[0], y, B[1]], [A[0], y, A[1]], [A[0], top, A[1]], [B[0], top, B[1]]) })
}
