import type { Mesher } from '../../core/mesh'
import { ROOMS, type Look } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { letters } from '../../build/letters'
import { foot, inset, on, rnd, type P } from './frame'
/** One curtain wall: vision pane, slab row, pane width. */
export interface Skin { /** colour of a ledge standing out at every slab */ rib?: number; /** upright bars flat on the glass: walls no road looks at */ thin?: boolean; vis: number; mir: number; /** colour of the row over the slab */ sp: number; bay: number; seed: number; /** share of lit rooms in the lit runs */ lit?: number; /** share of runs that stay dark */ dim?: number; /** the slab row is a painted sheet that stands proud by this much */ sheet?: number; joints?: number; /** thin line at top and bottom of every slab row */ line?: number; /** upright bars: colour, width, metres apart */ mul?: number; mw?: number; every?: number; rooms?: number }
/** `n` storeys from floor level y0 with pitch p; panes are vh high, the rest is the slab row. In far() one pane a face. */
export function storeys(m: Mesher, near: boolean, x0: number, x1: number, y0: number, p: number, n: number, vh: number, s: Skin, z = 0, k0 = 0) {
  const W = x1 - x0, bays = Math.max(1, Math.round(W / s.bay)), bay = W / bays, u0 = Math.floor(rnd(s.seed) * 40), o = { spandrel: Math.min(0.5, 1 - vh / p), joints: s.joints ?? 1, rooms: s.rooms ?? ROOMS.office }
  const pane = (a: number, b: number, ya: number, yb: number, va: number, vb: number, d = 0) => m.quad([a, ya, z + d], [b, ya, z + d], [b, yb, z + d], [a, yb, z + d], u0 + (a - x0) / bay, va, u0 + (b - x0) / bay, vb)
  const sheet = () => { m.look({ col: s.sp, rough: 0.5, age: 0.3 }); for (let k = 0; k < n; k++) { const y = y0 + k * p + vh; if (near) m.box((x0 + x1) / 2, y, z + s.sheet! / 2, W, p - vh + (k === n - 1 ? 0.02 : 0), s.sheet!, 'n'); else pane(x0, x1, y, y0 + (k + 1) * p, 0, 1, s.sheet) } }
  if (!near) { m.glass(s.vis, s.mir, (s.lit ?? 0.75) * (1 - (s.dim ?? 0.5)), s.seed, o); pane(x0, x1, y0, y0 + n * p, k0, k0 + n); if (s.sheet) sheet(); return }
  for (const dim of [false, true]) { m.glass(s.vis, s.mir, dim ? 0 : s.lit ?? 0.75, s.seed, dim ? { ...o, rooms: ROOMS.dark } : o)
    for (let k = 0; k < n; k++) for (let i = 0; i < bays;) { let j = i + Math.ceil((10 + 18 * rnd(i * 1.7 + k * 5.3 + s.seed)) / bay); if (bays - j < 7 / bay) j = bays; if (rnd(i * 2.9 + k * 11.1 + s.seed) < (s.dim ?? 0.5) === dim) pane(x0 + i * bay, x0 + j * bay, y0 + k * p, y0 + k * p + vh, k0 + k, k0 + k + vh / p); i = j } }
  if (s.sheet) sheet(); else { m.glass(s.sp, Math.min(0.95, s.mir + 0.05), 0, s.seed + 1, { spandrel: 0, rooms: ROOMS.dark, joints: s.joints ?? 1 }); for (let k = 0; k < n; k++) pane(x0, x1, y0 + k * p + vh, y0 + (k + 1) * p, k, k + 1) }
  if (s.line) { m.look({ col: s.line, rough: 0.6, age: 0 }); for (let k = 0; k < n; k++) for (const [y, h] of [[y0 + k * p - 0.03, 0.06], [y0 + k * p + vh - 0.03, 0.06]]) m.quad([x0, y, z + 0.03], [x1, y, z + 0.03], [x1, y + h, z + 0.03], [x0, y + h, z + 0.03]) }
  if (s.mul) { m.look({ col: s.mul, rough: 0.55, age: 0.1 }); const c = Math.max(1, Math.round(W / (s.every ?? s.bay))), w = (s.mw ?? 0.06) / 2; for (let i = 0; i <= c; i++) { const x = x0 + W * i / c; s.thin ? m.quad([x - w, y0, z + 0.05], [x + w, y0, z + 0.05], [x + w, y0 + n * p, z + 0.05], [x - w, y0 + n * p, z + 0.05]) : m.box(x, y0, z + 0.07, w * 2, n * p, 0.14, 'ntb') } }
  if (s.rib) { m.look({ col: s.rib, rough: 0.5, metal: 0.2, age: 0.2 }); for (let k = 0; k < n; k++) m.box((x0 + x1) / 2, y0 + k * p + vh - 0.06, z + 0.1, W, 0.12, 0.2, 'nwe') } // ledge at every slab
}
/** Rows of plain glass between heights: crown, parapet, smooth strips. */
export function rows(m: Mesher, near: boolean, x0: number, x1: number, ys: number[], col: number, mir: number, bay: number, seed: number, z = 0, joints = 1) {
  if (!near) ys = [ys[0], ys[ys.length - 1]]; m.glass(col, mir, 0, seed, { spandrel: 0, rooms: ROOMS.dark, joints }); const b = Math.max(1, Math.round((x1 - x0) / bay))
  for (let i = 0; i + 1 < ys.length; i++) m.quad([x0, ys[i], z], [x1, ys[i], z], [x1, ys[i + 1], z], [x0, ys[i + 1], z], 0, i, b, i + 1)
}
/** Ground storey: lobby glass set back under a white ledge, granite foot, round columns, all as on the front half. g: lowest ground under the wall. */
/** turn: 1 where the wall turns away at that end, -1 where it runs into another one, 0 if the next wall has no such foot; the panes of both sides then meet in the corner. */
export function lobby(m: Mesher, near: boolean, L: number, g: number, y1: number, seed: number, cols = true, turn: readonly [number, number] = [0, 0]) {
  if (y1 - g < 0.6) return; const z = near ? -1.15 : -0.5, lo = Math.min(g + 0.6, y1 - 0.4), a = -z * turn[0], b = L + z * turn[1]
  m.glass(0x4a5a63, 0.45, 0.8, seed, { rooms: ROOMS.lobby, spandrel: 0.15, joints: 2 }).quad([a, lo, z], [b, lo, z], [b, y1, z], [a, y1, z], 0, 0, Math.max(1, Math.round(L / 1.5)), Math.max(1, Math.round((y1 - lo) / 4.2)))
  m.look({ tex: TEX.granite_clad, col: 0x8b8a86, rough: 0.4 }).quad([a, g - 3, z + 0.05], [b, g - 3, z + 0.05], [b, lo, z + 0.05], [a, lo, z + 0.05]); if (!near) return
  m.look({ col: 0xd6d6d0, rough: 0.55, age: 0.35 }).box(L / 2, y1 - 0.42, -0.45, L + 0.6, 0.42, 1.6, 'n')
  if (cols) { m.look({ tex: TEX.concrete, col: 0x98999a, rough: 0.7 }); const n = Math.max(1, Math.round((L - 1.2) / 8.4)); for (let i = 0; i <= n; i++) { const x = 0.6 + (L - 1.2) * i / n; m.bar([x, g - 3, -0.45], [x, y1 - 0.4, -0.45], 0.35, 0.35, 6) } }
}
/** Two pairs of glass doors in a steel frame with a mat before them, middle at x in a wall at depth z; call it inside on(m, A, B). guess: that they stand here; no photo shows an entrance of this half. */
export function doors(m: Mesher, ctx: Ctx, A: P, B: P, x: number, z = -1.15) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], G = (x: number, z: number) => foot(ctx, [A[0] + u[0] * x - u[1] * z, A[1] + u[1] * x + u[0] * z]), f = z + 0.16, W = 2.5, y = Math.min(G(x - W, f), G(x + W, f)), H = Math.max(G(x - W, f), G(x + W, f)) - y + 2.45; m.glass(0x55666e, 0.35, 0.8, 7, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }).quad([x - W, y - 0.1, f], [x + W, y - 0.1, f], [x + W, y + H, f], [x - W, y + H, f], 0, 0, 3, 1)
  m.look({ col: 0x9ea4a7, rough: 0.35, metal: 0.6, age: 0.2 }).box(x, y + H, z + 0.12, W * 2 + 0.16, 0.24, 0.3, 'n'); for (const q of [-W, 0, W]) m.box(x + q, y - 0.1, f, 0.12, H + 0.1, 0.12, 'tbn'); for (const q of [-W / 2, W / 2]) { m.box(x + q, y + 0.02, f + 0.02, 0.07, H, 0.05, 'tbn'); for (const e of [-0.12, 0.12]) m.bar([x + q + e, y + H - 1.8, f + 0.07], [x + q + e, y + H - 1.1, f + 0.07], 0.018, 0.018, 4) } m.box(x, y - 0.06, f + 0.02, W * 2, 0.16, 0.05, 'nb')
  m.look({ col: 0x34363a, rough: 0.95, age: 0.4 }); for (const q of [-2.2, 0]) { const V = (a: number, b: number): [number, number, number] => [x + a, G(x + a, f + b) + 0.02, f + b]; m.quad(V(q, 2), V(q + 2.2, 2), V(q + 2.2, 0.1), V(q, 0.1)) }
}
/** Granite foot that follows the slope along a wall, or `inset` metres behind it under the glass of a lobby (`turn` as there). Call it inside on(m, A, B). */
export function plinth(m: Mesher, ctx: Ctx, A: P, B: P, h = 0.5, step = 7, inset = 0, turn: readonly [number, number] = [0, 0]) {
  { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.ceil(L / step), g = (t: number) => foot(ctx, [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); m.look({ tex: TEX.granite_clad, col: 0x8b8a86, rough: 0.4 })
    for (let i = 0; i < n; i++) { const y = Math.min(g(i / n), g((i + 1) / n)), a = i ? L * i / n : inset * turn[0], b = i < n - 1 ? L * (i + 1) / n : L - inset * turn[1]; m.box((a + b) / 2, y - 1.5, 0.06 - inset, b - a, h + 1.5 + Math.abs(g(i / n) - g((i + 1) / n)), 0.12, 'nb' + (i ? 'w' : '') + (i < n - 1 ? 'e' : '')) } }
}
/** Roof deck sunk behind the parapet, white coping. */
export function deck(m: Mesher, near: boolean, p: readonly P[], y: number, d = 1.1, col = 0x9c988f) {
  m.look({ tex: TEX.concrete, col, rough: 0.9 }).cap(p, y - d); if (!near) return
  m.look({ col: 0xb9bdbf, rough: 0.5 }); p.forEach((A, i) => on(m, A, p[(i + 1) % p.length], L => m.box(L / 2, y - 0.04, -0.12, L, 0.1, 0.26, 'b').quad([L, y - d, -0.2], [0, y - d, -0.2], [0, y, -0.2], [L, y, -0.2])))
}
/** Plant room of ribbed metal with louvres; cooling towers and a tank beside it. Middle at x along a wall, `off` behind it. */
export function plant(m: Mesher, near: boolean, x: number, off: number, w: number, d: number, y: number, h: number, seed = 0, more = true) {
  m.push().move(x, 0, -off - d / 2); m.look({ tex: TEX.corrugated, col: 0xc6c6c1, rough: 0.6, age: 0.4 }).box(0, y, 0, w, h, d)
  if (near) { m.look({ col: 0x6f7a80, rough: 0.6 }); for (let i = -w / 2 + 2; i < w / 2 - 3; i += 5.2) for (const s of [1, -1]) { const z = s * (d / 2 + 0.04), a = i + (s > 0 ? 0 : 2.8), b = i + (s > 0 ? 2.8 : 0); m.quad([a, y + 0.6, z], [b, y + 0.6, z], [b, y + 2, z], [a, y + 2, z]) }
    if (more) { m.look({ col: 0xc9cdd0, rough: 0.5, metal: 0.4 }); for (let i = 0; i < Math.floor(w / 5); i++) { const X = -w / 2 + 2.6 + i * 4.8; m.box(X, y + h, 0, 2.8, 1.6, 2.8); m.lathe(X, y + h + 1.6, 0, [[1.05, 0], [1.05, 0.45], [0.9, 0.45]], 10) } }
    m.look({ col: 0x20242a, rough: 0.6 }).box(w / 2 + 2.2 + rnd(seed), y, d * 0.2, 2, 2.1, 2) }
  m.pop()
}
/** Open top-hung sash. */
export function vent(m: Mesher, x: number, y: number, w: number, h: number, z: number, col = 0x6d86a6) {
  m.look({ col: 0x131c28, rough: 0.7, age: 0 }).quad([x, y, z + 0.04], [x + w, y, z + 0.04], [x + w, y + h, z + 0.04], [x, y + h, z + 0.04]); const o = z + 0.4 * h, b = y + 0.08 * h, t = y + h, Z = z + 0.07
  m.glass(col, 0.7, 0, 3, { spandrel: 0, rooms: ROOMS.dark, joints: 0 }).quad([x, b, o], [x + w, b, o], [x + w, t, Z], [x, t, Z]); m.look({ col: 0x39434f, rough: 0.6 }).quad([x + w, b, o - 0.03], [x, b, o - 0.03], [x, t, Z - 0.02], [x + w, t, Z - 0.02])
  m.look({ col: 0xb9c0c4, rough: 0.5, age: 0.2 }); for (const q of [x, x + w]) m.bar([q, b, o], [q, t, Z], 0.03, 0.03, 4); m.bar([x, b, o], [x + w, b, o], 0.03, 0.03, 4)
}
/** Opening in a panel wall: [start, width, kind]. 0 dark slot windows, one a storey; 1 grey ribbed strip; 2 glass over the whole height; 3 wide windows with white slab rows. */
export type Opening = readonly [number, number, (0 | 1 | 2 | 3)?]
/** Flat cladding from x0 to x1 with upright strips of windows let in: the long sides of the campus blocks (street view, April 2026). z: how far the panels stand out. */
/**
 * White light from the foot of the wall, fading over the lower storeys (the lighting maker's page: facades of the campus are washed from below with white light). By day it does not show.
 * guess: that the light panel walls have it, and how far up it reaches. back is the depth of the panel's own two edges.
 */
export function washed(m: Mesher, a: number, b: number, y0: number, top: number, z: number, p: number, look: () => Look, back: number) {
  const L = look(), n = Math.min(9, Math.floor((top - y0) / p)); let y = y0; for (let k = 0; k <= n; k++) { const e = k === n ? top : y0 + (k + 1) * p; m.look({ ...L, glow: k === n ? 0 : 0.42 * (1 - k / n) ** 1.7 }).quad([a, y, z], [b, y, z], [b, e, z], [a, e, z]); y = e }
  m.look(L).quad([a, y0, back], [a, y0, z], [a, top, z], [a, top, back]).quad([b, y0, z], [b, y0, back], [b, top, back], [b, top, z])
}
export function panels(m: Mesher, near: boolean, x0: number, x1: number, y0: number, p: number, n: number, top: number, open: readonly Opening[], seed: number, cols: readonly number[] = [0xd3cab7, 0xb9bab6], z = 0) {
  const s: Skin = { vis: 0x131a23, mir: 0.42, sp: 0x3a4047, bay: 1.05, seed, lit: 0.6, dim: 0.6 }, F = z + 0.24, skin = (c: number) => m.look({ tex: TEX.acp_panel, col: cols[c % cols.length], rough: 0.6, age: 0.3 }); let x = x0, i = 0
  const panel = (a: number, b: number) => { if (b - a < 0.05) return; skin(i++); if (near) washed(m, a, b, y0, top, F, p, () => ({ tex: TEX.acp_panel, col: cols[(i - 1) % cols.length], rough: 0.6, age: 0.3 }), z - 0.04); else m.quad([a, y0, F], [b, y0, F], [b, top, F], [a, top, F]) }
  for (const [a, w, kind = 0] of open) { panel(x, a); x = a + w
    if (kind === 1) { m.look({ tex: TEX.corrugated, col: 0x7d8184, rough: 0.6, metal: 0.2 }).quad([a, y0, z], [x, y0, z], [x, top, z], [a, top, z]); continue }
    if (kind === 2 || !near) { storeys(m, false, a, x, y0, p, n, p * 0.76, { ...s, vis: kind ? PANE.petrol[0] : 0x2a3038, sp: kind ? 0x2b5061 : cols[0], mir: 0.5 }, z); if (near) rows(m, near, a, x, [y0 + n * p, top], 0x2b5061, 0.5, 1.05, seed, z); continue }
    storeys(m, false, a, x, y0, p, n, p * (kind ? 0.7 : 0.62), { ...s, seed: seed + Math.round(a), bay: kind ? 1.5 : 1.05, sp: kind ? 0xc9d3d6 : cols[0], sheet: 0.12 }, z); skin(0).quad([a, y0 + n * p, z + 0.12], [x, y0 + n * p, z + 0.12], [x, top, z + 0.12], [a, top, z + 0.12]) } panel(x, x1)
  if (near) { m.look({ col: 0x85837b, rough: 0.8, age: 0 }); for (let k = 1; k <= n; k++) m.quad([x0, y0 + k * p - 0.02, F + 0.015], [x1, y0 + k * p - 0.02, F + 0.015], [x1, y0 + k * p + 0.02, F + 0.015], [x0, y0 + k * p + 0.02, F + 0.015]) }
  if (z) { m.look({ tex: TEX.acp_panel, col: cols[0], rough: 0.6, age: 0.3 }); for (const [q, e] of [[x0, -1], [x1, 1]]) { const B = z > 0 && near ? z - 0.04 : F, A: [number, number, number][] = [[q, y0, 0], [q, y0, B], [q, top, B], [q, top, 0]]; e < 0 ? m.quad(A[0], A[1], A[2], A[3]) : m.quad(A[1], A[0], A[3], A[2]) } m.quad([x0, top, F], [x1, top, F], [x1, top, -0.3], [x0, top, -0.3]) }
}
/** `n` strips of the given widths, evenly spread from a to b. */
export const spread = (a: number, b: number, w: readonly number[]): [number, number][] => { const g = (b - a - w.reduce((q, r) => q + r, 0)) / (w.length + 1); let x = a; return w.map(q => { x += g; const r: [number, number] = [x, q]; x += q; return r }) }
/** Full-height dark slot, d deep, with its two side walls. */
export function slot(m: Mesher, near: boolean, a: number, b: number, y0: number, y1: number, d: number, back = 0x0c1118, side = 0x1b222b) {
  m.look({ col: back, rough: 0.7, age: 0 }); if (!near) { m.quad([a, y0, 0.02], [b, y0, 0.02], [b, y1, 0.02], [a, y1, 0.02]); return } m.quad([a, y0, -d], [b, y0, -d], [b, y1, -d], [a, y1, -d]); m.look({ col: side, rough: 0.7, age: 0 }).quad([a, y0, 0], [a, y0, -d], [a, y1, -d], [a, y1, 0]).quad([b, y0, -d], [b, y0, 0], [b, y1, 0], [b, y1, -d])
}
/** "SATTVA" with its four coloured bars above, plain capitals, lit. Middle at x, standing on y. */
export function sattva(m: Mesher, near: boolean, x: number, y: number, z: number, h: number, col = 0xffffff) {
  m.look({ col, rough: 0.4, glow: 1, age: 0 }); if (near) letters(m, 'SATTVA', x, y, z, h, 0.16, 0.2); else m.box(x, y + h * 0.2, z, h * 4.8, h * 0.65, 0.1, 'n')
  bars(m, x - h * 0.8, y + h * 1.23, z, h * 0.4, h * 0.9)
}
/** Four plain coloured bars side by side, each `w` wide with its gap. */
export function bars(m: Mesher, x: number, y: number, z: number, w: number, h: number) { [0xd4392e, 0xe98a22, 0x46a84a, 0x2b6fc2].forEach((c, i) => m.look({ col: c, rough: 0.4, glow: 0.8, age: 0 }).box(x + (i + 0.5) * w, y, z + 0.08, w * 0.72, h, 0.16, 'n')) }
export { inset }
