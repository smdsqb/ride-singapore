import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/** Everything in this folder is modelled in world metres and world heights; index.ts moves it to the origin AT. Numbers: docs/research/landmarks/inorbit-east.md. */
export type P = readonly [number, number]
export const AT: [number, number] = [505, 415]
let near = true
/** far() draws the same pieces with their small parts left out. */
export const detail = (b: boolean) => { near = b }
export const fine = () => near
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Point s metres from A towards B and `out` metres in front of the wall AB (front = right of travel). */
export const along = (A: P, B: P, s: number, out = 0): P => { const L = dist(A, B), x = (B[0] - A[0]) / L, z = (B[1] - A[1]) / L; return [A[0] + x * s - z * out, A[1] + z * s + x * out] }
/** Draws on the wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(dist(A, B)); m.pop() }
/** Upright quad facing out of the wall. */
export const q = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1)
/** Box on a wall: x0..x1, y0..y1, z0..z1 (out). Its back is left out. */
export const slab = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'n') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
/** A ring pushed in by d metres. For rings that run south-west, south-east, north-east, north-west. */
export const inset = (r: readonly P[], d: number): P[] => r.map((p, i) => {
  const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], n = (s: P, t: P): P => { const L = dist(s, t); return [(t[1] - s[1]) / L, -(t[0] - s[0]) / L] }, u = n(a, p), v = n(p, b), k = d / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]
})
/** Parapet with an inner face, coping and roof floor. */
export function parapet(m: Mesher, ring: readonly P[], floor: number, top: number, t: number, wall: number, deck: number, coping = wall) {
  const i = inset(ring, t); m.look({ tex: 18, col: wall, rough: 0.85, age: 0.6 }).wall([...i].reverse(), floor, top, true)
  m.look({ col: coping, rough: 0.7, age: 0.5 }); for (let k = 0; k < ring.length; k++) { const n = (k + 1) % ring.length; m.quad([ring[k][0], top, ring[k][1]], [ring[n][0], top, ring[n][1]], [i[n][0], top, i[n][1]], [i[k][0], top, i[k][1]]) }
  m.look({ tex: 20, col: deck, rough: 0.9, age: 0.75 }).cap(i, floor)
}
export const ground = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
/** Lowest ground under a ring, less a foot: walls start there. */
export const under = (ctx: Ctx, r: readonly P[]) => { let y = 1e9; r.forEach((p, i) => { const b = r[(i + 1) % r.length]; for (let k = 0; k < 4; k++) y = Math.min(y, ground(ctx, along(p, b, dist(p, b) * k / 4))) }); return y - 0.5 }
/** Wall that follows the ground in steps: thickness t, h over the ground (or level top `level`), foot run below. Both faces. */
export function fence(m: Mesher, ctx: Ctx, A: P, B: P, h: number, t = 0.2, o: { step?: number; level?: number; col: number; tex?: number; cop?: number; age?: number }) {
  const L = dist(A, B), n = Math.max(1, Math.round(L / (o.step ?? 6)))
  on(m, A, B, () => { for (let i = 0; i < n; i++) {
    const x0 = L * i / n, x1 = L * (i + 1) / n, g = Math.max(ground(ctx, along(A, B, x0)), ground(ctx, along(A, B, x1))), lo = Math.min(ground(ctx, along(A, B, x0)), ground(ctx, along(A, B, x1))) - 0.4, y = o.level ?? g + h
    m.look({ tex: o.tex ?? 18, col: o.col, rough: 0.9, age: o.age ?? 0.6 }).box((x0 + x1) / 2, lo, 0, x1 - x0, y - lo, t, 'b'); if (o.cop !== undefined && near) m.look({ col: o.cop, rough: 0.8 }).box((x0 + x1) / 2, y, 0, x1 - x0, 0.08, t + 0.1, 'b')
  } })
}
/** Surface of a wall: colour, texture, dirt. */
export interface Skin { col: number; tex?: number; age?: number }
export const paint = (m: Mesher, s: Skin) => m.look({ tex: s.tex ?? 18, col: s.col, rough: 0.88, age: s.age ?? 0.5 })
export interface Holes { /** depth of the reveal */ d?: number; /** colour of the window frames; none: bare */ frame?: number; /** panes across */ panes?: number; /** concrete ledge over the window, metres out */ ledge?: number; ledgeCol?: number; /** true: no window there */ skip?: (c: number, r: number) => boolean; tint?: number; mirror?: number; lit?: number; rooms?: number; seed?: number; bars?: boolean }
/** Wall x0..x1, y0..y1 at z = 0 with a window in every crossing of `cols` and `rows`, all with real reveals, glass and frames behind the wall line. */
export function punched(m: Mesher, x0: number, x1: number, y0: number, y1: number, cols: readonly P[], rows: readonly P[], s: Skin, o: Holes = {}) {
  const d = o.d ?? 0.18, tint = o.tint ?? 0x46525a, open = (c: number, r: number) => !o.skip?.(c, r), pane = () => m.glass(tint, o.mirror ?? 0.42, o.lit ?? 0.4, o.seed ?? 3, { spandrel: 0, joints: 0, rooms: o.rooms ?? ROOMS.flat })
  const glass = (z: number) => { pane(); rows.forEach(([a, b], r) => cols.forEach(([l, w], c) => { if (open(c, r)) q(m, l, w, a, b, z, c + 5, r + 0.1, c + 5.9, r + 0.9) })) }
  paint(m, s); if (!near) { q(m, x0, x1, y0, y1, 0); glass(0.03); return }
  let y = y0; rows.forEach(([a, b], r) => {
    if (a > y) q(m, x0, x1, y, a, 0, x0, y, x1, a); let x = x0
    cols.forEach(([l, w], c) => { if (!open(c, r)) return; if (l > x) q(m, x, l, a, b, 0, x, a, l, b); x = w; m.quad([l, a, 0], [l, a, -d], [l, b, -d], [l, b, 0]); m.quad([w, a, -d], [w, a, 0], [w, b, 0], [w, b, -d]); m.quad([l, a, 0], [w, a, 0], [w, a, -d], [l, a, -d]); m.quad([l, b, -d], [w, b, -d], [w, b, 0], [l, b, 0]) })
    if (x < x1) q(m, x, x1, a, b, 0, x, a, x1, b); y = b
  }); if (y < y1) q(m, x0, x1, y, y1, 0, x0, y, x1, y1)
  glass(-d)
  if (o.frame !== undefined) { m.look({ col: o.frame, rough: 0.5, age: 0.3 }); const n = o.panes ?? 2, f = 0.055, z = -d + 0.035; rows.forEach(([a, b], r) => cols.forEach(([l, w], c) => { if (!open(c, r)) return; q(m, l, w, b - f, b, z); q(m, l, w, a, a + f, z); for (let k = 0; k <= n; k++) { const x = l + f / 2 + (w - l - f) * k / n; q(m, x - f / 2, x + f / 2, a + f, b - f, z) } })) }
  if (o.bars) { m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.14, col: 0x2b2e30, rough: 0.6 }, BUCKET.CUT); rows.forEach(([a, b], r) => cols.forEach(([l, w], c) => { if (open(c, r)) q(m, l, w, a, b, -0.03) })) }
  if (o.ledge) { paint(m, { col: o.ledgeCol ?? s.col, age: 0.8 }); rows.forEach(([, b], r) => cols.forEach(([l, w], c) => { if (open(c, r)) slab(m, l - 0.12, w + 0.12, b + 0.06, b + 0.14, 0, o.ledge!, 'n') })) }
}
/** Evenly spread openings: n of width w between x0 and x1. */
export const spread = (x0: number, x1: number, n: number, w: number): P[] => Array.from({ length: n }, (_, i) => { const c = x0 + (x1 - x0) * (i + 0.5) / n; return [c - w / 2, c + w / 2] as P })
/** Rows of windows: sill and head over each floor. */
export const floors = (ys: readonly number[], sill: number, head: number): P[] => ys.map(y => [y + sill, y + head] as P)
/** Curtain wall between x0 and x1 over the floor lines ys: glass with rooms, a band at each floor, upright profiles. */
export function curtain(m: Mesher, x0: number, x1: number, ys: readonly number[], pitch: number, g: readonly [number, number], o: { z?: number; seed?: number; lit?: number; rooms?: number; band?: number; bandH?: number; bandOut?: number; mull?: number; mullW?: number; mullOut?: number } = {}) {
  const z = o.z ?? 0, n = Math.max(1, Math.round((x1 - x0) / pitch)), p = (x1 - x0) / n; m.glass(g[0], g[1], o.lit ?? 0.45, o.seed ?? 7, { spandrel: 0.12, joints: 1, rooms: o.rooms ?? ROOMS.office })
  if (near) for (let k = 0; k + 1 < ys.length; k++) q(m, x0, x1, ys[k], ys[k + 1], z, 10, k + 1, 10 + n, k + 2); else q(m, x0, x1, ys[0], ys[ys.length - 1], z, 10, 1, 10 + n, ys.length)
  if (o.band !== undefined) { const h = o.bandH ?? 0.5, b = o.bandOut ?? 0.12; m.look({ tex: 23, col: o.band, rough: 0.55, age: 0.35 }); for (let k = 0; k < ys.length; k++) { const a = k === ys.length - 1 ? ys[k] - h : ys[k]; if (near) slab(m, x0, x1, a, a + h, z, z + b, 'nwe'); else q(m, x0, x1, a, a + h, z + b) } }
  if (o.mull !== undefined && near) { const w = (o.mullW ?? 0.07) / 2; m.look({ col: o.mull, rough: 0.5, metal: 0.3, age: 0.25 }); for (let i = 0; i <= n; i++) slab(m, x0 + i * p - w, x0 + i * p + w, ys[0], ys[ys.length - 1], z, z + (o.mullOut ?? 0.1), 'nbt') }
}
/** Rail of thin upright bars with a hand rail. */
export function rail(m: Mesher, x0: number, x1: number, y: number, h: number, z: number, col = 0xb9bcbd) { if (!near) return; m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.16, col, rough: 0.5 }, BUCKET.CUT); q(m, x0, x1, y, y + h, z); m.look({ col, rough: 0.45, metal: 0.4 }); slab(m, x0, x1, y + h - 0.05, y + h, z - 0.03, z + 0.03, '') }
/** Rail of clear glass. */
export function glassRail(m: Mesher, x0: number, x1: number, y: number, h: number, z: number) { if (!near) return; m.glass(0xa9c2c2, 0.3, 0, 2, { spandrel: 0, joints: 1, rooms: ROOMS.empty }); const n = Math.max(1, Math.round((x1 - x0) / 1.3)); q(m, x0, x1, y, y + h, z, 0, 0, n, 0.9); m.look({ col: 0xc3c7c8, rough: 0.35, metal: 0.6 }); slab(m, x0, x1, y + h, y + h + 0.05, z - 0.03, z + 0.03, '') }
/** Outdoor unit of a split air conditioner on a wall, with its bracket and pipe. */
export function ac(m: Mesher, x: number, y: number, z = 0) { m.look({ col: 0xd9dad6, rough: 0.6, age: 0.6 }); slab(m, x - 0.42, x + 0.42, y, y + 0.58, z + 0.08, z + 0.4, ''); m.look({ tex: PATTERN.slats, pitch: 0.05, fill: 0.5, col: 0x54595b }, BUCKET.CUT); q(m, x - 0.34, x + 0.14, y + 0.06, y + 0.52, z + 0.41); m.look({ col: 0x6c6f70, rough: 0.7 }); slab(m, x - 0.4, x + 0.4, y - 0.05, y, z, z + 0.38, 'n') }
/** Plastic water tank; Indian roofs have them in black and white. */
export function tank(m: Mesher, x: number, y: number, z: number, r = 0.62, h = 1.3, col = 0xe6e8e6) { m.look({ col, rough: 0.55, age: 0.4 }).lathe(x, y, z, near ? [[r, 0], [r, h * 0.3], [r * 0.96, h * 0.33], [r, h * 0.36], [r, h * 0.8], [r * 0.45, h * 0.97], [r * 0.42, h * 1.06], [0, h * 1.06]] : [[r, 0], [r, h], [0, h]], near ? 10 : 6) }
/** Stair head on a flat roof: walls, door towards `turn`, overhanging slab. */
export function head(m: Mesher, x: number, y: number, z: number, w: number, d: number, h: number, turn: number, s: Skin, over = 0.4) {
  m.push().move(x, 0, z).turn(turn); paint(m, s).box(0, y, 0, w, h, d, near ? 'bt' : 'b'); if (near) { m.look({ tex: 20, col: 0xc9c5bb, rough: 0.9, age: 0.6 }).box(0, y + h, 0, w + over * 2, 0.18, d + over * 2, ''); m.look({ col: 0x4b3a2e, rough: 0.6 }); slab(m, -0.45, 0.45, y, y + 2.05, d / 2, d / 2 + 0.04, 'n'); m.look({ col: 0x20262a, rough: 0.3 }); slab(m, w / 2 - 1, w / 2 - 0.4, y + 1.2, y + 1.9, d / 2, d / 2 + 0.03, 'n') } m.pop()
}
/** Loose green: a row of leafy lumps, for planters and roof gardens. Same shapes every time. */
export function green(m: Mesher, x0: number, x1: number, y: number, z: number, h: number, col = 0x4c6b2f, seed = 1, dir: 'x' | 'z' = 'x') {
  const L = Math.abs(x1 - x0), n = near ? Math.max(1, Math.round(L / Math.max(0.62, h * 1.1))) : Math.max(1, Math.round(L / 5)); for (let i = 0; i < n; i++) { const t = x0 + (x1 - x0) * (i + 0.5) / n, k = 0.75 + rnd(i * 3.1 + seed) * 0.5, r = Math.max(Math.min(h * 0.6, 1.3) * k, near ? L / n * 0.6 : 0); m.look({ tex: 14, col: i % 3 === 1 ? col + 0x0a0e04 : col, rough: 0.95, age: 0.1, tri: true })
    m.lathe(dir === 'x' ? t : z, y, dir === 'x' ? z : t, [[r * 0.5, 0], [r, h * k * 0.4], [r * 0.7, h * k * 0.8], [0, h * k]], near ? 6 : 4) }
}
/** Four faces of a ring as [A, B]: south, east, north, west. */
export const faces = (r: readonly P[]) => r.map((p, i) => [p, r[(i + 1) % r.length]] as const)
