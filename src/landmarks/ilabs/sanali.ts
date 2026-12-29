import type { Mesher, V3 } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words, wordsWidth } from '../../build/letters'
import { dist, FOOT, FOOT_TOP, ground, mix, normal, on, type P, SAN, shift, TERRACE, TERRACE_Y } from './frame'
import { isNear, plain } from './ribbon'
/**
 * Sanali Spazio: four walls of stone-coloured panels cut on the slant, dark blue glass between them, glass boxes round the west and the east corner, a stepped glass
 * point at the south corner, all on a blue glass foot. Edges of the slabs are measured on the south-east and south-west side (two aerials and a third camera), read off a
 * street photo on the north-west side and guessed from a night photo on the north-east side: docs/research/landmarks/ilabs.md, section 4.
 */
const { S, E, N, W, roof: ROOF, pitch: FH, base: Y0 } = SAN, STONE = 0xa9a59d, BLUE = PANE.petrol[0], DEEP = 0.85
type Edge = readonly (readonly [y: number, x: number])[]
interface Slot { x0: number; x1: number; y: number }
const at = (e: Edge, y: number) => { if (y <= e[0][0]) return e[0][1]; for (let i = 0; i + 1 < e.length; i++) if (y <= e[i + 1][0]) return e[i][1] + (e[i + 1][1] - e[i][1]) * (y - e[i][0]) / (e[i + 1][0] - e[i][0] || 1); return e[e.length - 1][1] }
const stone = (m: Mesher) => m.look({ col: STONE, tex: isNear() ? TEX.acp_panel : 0, rough: 0.55, age: 0.45, bump: 0.8 })
const SLOT = 0.95
/** One slab between a left and a right edge (x by height), with slot windows set 0.4 m into it. */
function slab(m: Mesher, L: Edge, R: Edge, slots: readonly Slot[]) {
  const lo = Math.max(L[0][0], R[0][0]), hi = Math.min(L[L.length - 1][0], R[R.length - 1][0]), near = isNear(), use = near ? slots : [], Y = [...new Set([lo, hi, ROOF, ...L.map(e => e[0]), ...R.map(e => e[0]), ...use.flatMap(s => [s.y, s.y + SLOT])])].filter(y => y >= lo && y <= hi).sort((a, b) => a - b)
  stone(m); const q = (a: V3, b: V3, c: V3, d: V3) => m.quad(a, b, c, d, a[0], a[1], b[0], d[1])
  for (let i = 0; i + 1 < Y.length; i++) {
    const a = Y[i], b = Y[i + 1], l0 = at(L, a), l1 = at(L, b), r0 = at(R, a), r1 = at(R, b), on = use.filter(s => a >= s.y - 1e-6 && b <= s.y + SLOT + 1e-6).sort((s, t) => s.x0 - t.x0); let x0 = l0, x1 = l1
    for (const s of on) { q([x0, a, 0], [s.x0, a, 0], [s.x0, b, 0], [x1, b, 0]); x0 = x1 = s.x1 } q([x0, a, 0], [r0, a, 0], [r1, b, 0], [x1, b, 0])
    m.quad([l0, a, -DEEP], [l0, a, 0], [l1, b, 0], [l1, b, -DEEP]); m.quad([r0, a, 0], [r0, a, -DEEP], [r1, b, -DEEP], [r1, b, 0])
    if (a >= ROOF - 0.01) { m.quad([r0, a, -DEEP], [l0, a, -DEEP], [l1, b, -DEEP], [r1, b, -DEEP]) }
  }
  m.quad([at(L, lo), lo, -DEEP], [at(R, lo), lo, -DEEP], [at(R, lo), lo, 0], [at(L, lo), lo, 0]); m.quad([at(L, hi), hi, 0], [at(R, hi), hi, 0], [at(R, hi), hi, -DEEP], [at(L, hi), hi, -DEEP]); if (!near) { plain(m, 0x23303a, 0.4); for (const s of slots) m.quad([s.x0, s.y, 0.02], [s.x1, s.y, 0.02], [s.x1, s.y + SLOT, 0.02], [s.x0, s.y + SLOT, 0.02]); return }
  for (const s of use) { const t = s.y + SLOT, d = -0.4; m.quad([s.x0, s.y, 0], [s.x1, s.y, 0], [s.x1, s.y, d], [s.x0, s.y, d]); m.quad([s.x0, t, d], [s.x1, t, d], [s.x1, t, 0], [s.x0, t, 0]); m.quad([s.x0, s.y, 0], [s.x0, s.y, d], [s.x0, t, d], [s.x0, t, 0]); m.quad([s.x1, s.y, d], [s.x1, s.y, 0], [s.x1, t, 0], [s.x1, t, d]) }
  for (const s of use) m.glass(BLUE, 0.6, 0.45, Math.round(s.y * 3 + s.x0), { spandrel: 0, joints: 1 }).quad([s.x0, s.y, -0.4], [s.x1, s.y, -0.4], [s.x1, s.y + SLOT, -0.4], [s.x0, s.y + SLOT, -0.4], 0, 0, Math.round((s.x1 - s.x0) / 1.4), 1)
}
/** The glass behind the slabs: a pane 0.85 m in, two pale bars a storey. */
function strip(m: Mesher, w: number, seed: number, top: number) {
  const n = Math.round((top - Y0) / FH), z = -DEEP + 0.02; m.glass(BLUE, PANE.petrol[1], 0.42, seed, { rooms: ROOMS.office, spandrel: 0.18, joints: 1 }).quad([0, Y0, z], [w, Y0, z], [w, Y0 + n * FH, z], [0, Y0 + n * FH, z], 0, 0, Math.round(w / 1.5), n)
  if (!isNear()) return; m.look({ col: 0xb9c4c8, rough: 0.4, metal: 0.4, age: 0.2 }); for (let k = 0; k < n; k++) for (const u of [0.02, 0.86]) { const y = Y0 + (k + u) * FH, d = z + 0.12; m.quad([0, y, d], [w, y, d], [w, y + 0.11, d], [0, y + 0.11, d]); m.quad([0, y + 0.11, d], [w, y + 0.11, d], [w, y + 0.11, z], [0, y + 0.11, z]) }
}
const row = (x0: number, x1: number, y: number, n: number): Slot[] => Array.from({ length: n }, (_, i) => ({ x0, x1, y: y - i * FH }))
const wSE = dist(S, E), wNE = dist(E, N), wNW = dist(N, W), wSW = dist(W, S)
export const southEast = (m: Mesher) => on(m, S, E, w => { strip(m, w, 3, ROOF); slab(m, [[34.3, 5.7], [50, 0.02], [76.2, 0.02]], [[34.3, 11.5], [76.2, 3.65]], []); slab(m, [[37.4, 18.1], [71.4, 11.6], [80.1, w - 0.4]], [[37.4, w], [80.1, w]], [...row(22.4, w - 1.1, 74.4, 3), ...row(19.5, 22.4, 61.9, 6)]) })
export const southWest = (m: Mesher) => on(m, W, S, w => { strip(m, w, 5, ROOF); slab(m, [[34.3, w - 11.5], [76.2, w - 5.8]], [[34.3, w - 3.9], [50, w - 0.02], [76.2, w - 0.02]], []); slab(m, [[37.2, 0], [79.6, 0]], [[37.2, w - 17], [67.9, w - 14.2], [79.6, w - 25]], [...row(1.3, 6.4, 74.4, 2), ...row(7.8, 14, 62.2, 7)]) })
export const northWest = (m: Mesher) => on(m, N, W, w => { strip(m, w, 7, ROOF); slab(m, [[36, 0], [78.4, 0]], [[36, w * 0.315], [78.4, w * 0.21]], row(1.6, 7.2, 56.1, 4)); slab(m, [[34.4, w * 0.39], [79.9, w * 0.58]], [[34.4, w], [79.9, w]], row(w * 0.775, w * 0.965, 74.4, 2)) })
/** Slab edges and the six slots read off the owner's view 30 (about 1 m); the box and the lit sign off one night photo from the terrace of Inorbit. */
export const northEast = (m: Mesher) => on(m, E, N, w => { strip(m, w, 9, ROOF); slab(m, [[37.4, 0], [80.1, 0]], [[37.4, 12.3], [80.1, 12.9]], row(1.2, 8, 74.4, 1)); slab(m, [[34.4, 39.6], [48, 39.4], [78.4, 34.8]], [[34.4, w], [78.4, w]], row(42.4, 45.8, 54.6, 6)) })
/** Glass box round a corner: d0 along the wall before it, d1 along the wall after it. */
function box(m: Mesher, A: P, C: P, B: P, d0: number, d1: number, y0: number, y1: number, seed: number) {
  const a = mix(C, A, d0 / dist(C, A)), b = mix(C, B, d1 / dist(C, B)), base = [a, C, b] as P[], o = shift(base, 1.15), loop: P[] = [a, o[0], o[1], o[2], b], n = 8, y = y0 + 0.5, h = (y1 - 0.4 - y) / n; let u = 0
  for (let i = 0; i + 1 < loop.length; i++) { const p = loop[i], q = loop[i + 1], c = Math.max(1, Math.round(dist(p, q) / 2.15)); m.glass(0x22394a, 0.55, 0.5, seed, { rooms: ROOMS.office, spandrel: 0.22, joints: 1 }).quad([p[0], y, p[1]], [q[0], y, q[1]], [q[0], y1 - 0.4, q[1]], [p[0], y1 - 0.4, p[1]], u, 0, u + c, n); u += c }
  m.look({ col: 0xc9ccca, rough: 0.5, age: 0.4 }).wall(loop, y0, y).wall(loop, y1 - 0.4, y1); m.cap([a, o[0], o[1], o[2], b, C], y1).cap([a, o[0], o[1], o[2], b, C], y0, false); if (!isNear()) return
  m.look({ col: 0xaeb8bc, rough: 0.35, metal: 0.6, age: 0.2 }); for (const [p, q] of [[o[0], o[1]], [o[1], o[2]]]) on(m, p, q, w => { const c = Math.max(1, Math.round(w / 2.15)); for (let i = 0; i <= c; i++) { const x = w * i / c; m.quad([x - 0.05, y, 0.1], [x + 0.05, y, 0.1], [x + 0.05, y1 - 0.4, 0.1], [x - 0.05, y1 - 0.4, 0.1]); m.quad([x - 0.05, y, 0], [x - 0.05, y, 0.1], [x - 0.05, y1 - 0.4, 0.1], [x - 0.05, y1 - 0.4, 0]); m.quad([x + 0.05, y, 0.1], [x + 0.05, y, 0], [x + 0.05, y1 - 0.4, 0], [x + 0.05, y1 - 0.4, 0.1]) } for (let k = 1; k < n; k++) m.quad([0, y + k * h - 0.03, 0.05], [w, y + k * h - 0.03, 0.05], [w, y + k * h + 0.03, 0.05], [0, y + k * h + 0.03, 0.05]) })
}
export function boxes(m: Mesher) { box(m, S, E, N, wSE - 23.6, 12, 37.6, 65.3, 21); box(m, N, W, S, wNW - 25.4, 6.6, 38.7, 66.9, 27) }
/** Glass point at the south corner in four steps, each with a pale ledge. */
export function point(m: Mesher) {
  const w0 = wSW, tier = (w: number, y0: number, y1: number, t: number) => { const a = mix(S, W, w * 0.75 / w0), b = mix(S, E, w / wSE), o = shift([a, S, b], 0.45), top = t ? shift([mix(S, W, t * 0.75 / w0), S, mix(S, E, t / wSE)], 0.3) : null, g = (p: P, y: number): V3 => [p[0], y, p[1]]
    m.glass(BLUE, 0.55, 0.5, 33, { spandrel: 0.1, joints: 1 }); for (const i of [0, 1]) { const p = o[i], q = o[i + 1]; if (top) m.quad(g(p, y0), g(q, y0), g(top[i + 1], y1), g(top[i], y1), 0, 0, 2, 1); else { const A = shift([a, S, b], 0.05)[1]; const n = normal(p, q), c = [m.v(p[0], y0, p[1], n[0], 0, n[1], 0, 0), m.v(q[0], y0, q[1], n[0], 0, n[1], 2, 0), m.v(A[0], y1, A[1], n[0], 0, n[1], 1, 2)]; m.tri(c[0], c[1], c[2]) } }
    if (isNear()) { const l = shift([a, S, b], 0.75); m.look({ col: 0xbfc4c4, rough: 0.5, age: 0.4 }); m.wall(l, y0 - 0.12, y0 + 0.12); m.cap([l[0], l[1], l[2], b, S, a], y0 + 0.12); m.cap([l[0], l[1], l[2], b, S, a], y0 - 0.12, false) } }
  tier(2.4, 43.4, 50.4, 0); tier(3.4, 39.4, 43.3, 2.7); tier(4.6, 35.5, 39.3, 3.6); tier(5.6, FOOT_TOP, 35.4, 4.8)
}
/** Set-back storey between foot and slabs. */
export function neck(m: Mesher) { const r = shift([S, E, N, W], -1.5, true); m.glass(BLUE, 0.6, 0.6, 43, { rooms: ROOMS.lobby, spandrel: 0.2, joints: 1 }); let u = 0; r.forEach((p, i) => { const q = r[(i + 1) % 4], c = Math.round(dist(p, q) / 1.5); m.quad([p[0], FOOT_TOP, p[1]], [q[0], FOOT_TOP, q[1]], [q[0], Y0, q[1]], [p[0], Y0, p[1]], u, 0, u + c, 1); u += c }); plain(m, 0x8e8d88, 0.8, 0.5); m.cap([S, E, N, W], Y0, false) }
/** Glass foot: panels 2.3 to 3.6 m wide between white fins, a stone portal in the middle of the side to Inorbit Mall Road. */
export function foot(m: Mesher, c: Ctx) {
  const Q = FOOT, low = (a: P, b: P) => Math.min(ground(c, a), ground(c, b), ground(c, mix(a, b, 0.5))) - 0.4
  for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], g = low(a, b); on(m, a, b, w => {
    const n = i === 1 ? 10 : Math.round(w / 3.4), rows = Math.max(2, Math.round((FOOT_TOP - 0.7 - g) / 4.3)); m.glass(0x274a60, 0.42, 0.55, 51 + i, { rooms: ROOMS.office, spandrel: 0.15, joints: 1 }).quad([0, g, 0], [w, g, 0], [w, FOOT_TOP - 0.7, 0], [0, FOOT_TOP - 0.7, 0], 0, 0, n * 2, rows)
    plain(m, 0xbcbbb4, 0.7, 0.55); m.quad([0, FOOT_TOP - 0.7, 0.12], [w, FOOT_TOP - 0.7, 0.12], [w, FOOT_TOP + 0.35, 0.12], [0, FOOT_TOP + 0.35, 0.12]); if (!isNear()) return
    m.quad([0, FOOT_TOP - 0.7, 0], [w, FOOT_TOP - 0.7, 0], [w, FOOT_TOP - 0.7, 0.12], [0, FOOT_TOP - 0.7, 0.12]); m.look({ col: 0xe1e3e1, rough: 0.5, age: 0.3 }); for (let k = 0; k <= n; k++) m.box(Math.min(w - 0.07, Math.max(0.07, w * k / n)), g, 0.15, 0.14, FOOT_TOP - 0.7 - g, 0.32, 'nb')
    if (i === 0) portal(m, w, Math.max(ground(c, mix(a, b, 0.42)), ground(c, mix(a, b, 0.58)))) }) }
  m.look({ col: 0xa39a8d, tex: isNear() ? TEX.footpath_tile : 0, rough: 0.9, age: 0.6 }).cap(Q, FOOT_TOP); if (!isNear()) return
  plain(m, 0xbcbbb4, 0.7, 0.6); const inn = shift(Q, -0.22, true); Q.forEach((a, i) => { const j = (i + 1) % 4, b = Q[j], A = inn[i], B = inn[j]; m.quad([a[0], FOOT_TOP + 0.35, a[1]], [b[0], FOOT_TOP + 0.35, b[1]], [B[0], FOOT_TOP + 0.35, B[1]], [A[0], FOOT_TOP + 0.35, A[1]]); m.quad([B[0], FOOT_TOP, B[1]], [A[0], FOOT_TOP, A[1]], [A[0], FOOT_TOP + 0.35, A[1]], [B[0], FOOT_TOP + 0.35, B[1]]) })
  for (const [k, xs] of [[1, [0, 1, 2, 3].map(i => 4.5 + i * 1.35)], [2, [0, 1, 2, 3, 4, 15, 16, 17, 18, 19].map(i => 8 + i * 1.35)]] as const) on(m, Q[k], Q[(k + 1) % 4], () => { for (const x of xs) { m.look({ col: 0xd9dbd8, rough: 0.6, age: 0.5 }).box(x, FOOT_TOP, -1.1, 1.15, 1.5, 0.9); plain(m, 0x3c4143).quad([x - 0.45, FOOT_TOP + 0.35, -0.64], [x + 0.45, FOOT_TOP + 0.35, -0.64], [x + 0.45, FOOT_TOP + 1.25, -0.64], [x - 0.45, FOOT_TOP + 1.25, -0.64]) } })
}
function portal(m: Mesher, w: number, g: number) {
  const x = w * 0.5, W2 = 3.3; m.look({ col: 0xc9b9a6, tex: TEX.granite_clad, rough: 0.35, age: 0.35 }); for (const s of [-1, 1]) m.box(x + s * (W2 - 0.7), g - 0.6, 0.45, 1.4, FOOT_TOP + 0.6 - g, 0.9, 'nb'); m.box(x, g + 4.4, 0.45, W2 * 2 - 2.8, FOOT_TOP - 4.4 - g, 0.9, 'n')
  m.glass(0x5b7a86, 0.3, 0.95, 61, { rooms: ROOMS.lobby, spandrel: 0.1, joints: 2 }).quad([x - 1.9, g, 0.12], [x + 1.9, g, 0.12], [x + 1.9, g + 4.4, 0.12], [x - 1.9, g + 4.4, 0.12], 0, 0, 3, 1); plain(m, 0xdfe0dc, 0.5).box(x, g + 3.1, 1.6, 6.4, 0.25, 3, ''); m.look({ col: 0xfff0d6, rough: 0.5, glow: 0.9 }); for (const s of [-1.6, 0, 1.6]) m.quad([x + s - 0.2, g + 3.09, 1.4], [x + s + 0.2, g + 3.09, 1.4], [x + s + 0.2, g + 3.09, 1.8], [x + s - 0.2, g + 3.09, 1.8])
  m.look({ col: 0xb9b2a6, tex: TEX.granite_clad, rough: 0.5, age: 0.5 }); for (let i = 0; i < 3; i++) m.box(x, g - 0.35, 1.1 + i * 0.35, 6.2, 0.35 + 0.32 - i * 0.14, 2.2, 'nb')
}
export function top(m: Mesher) {
  const r = shift([S, E, N, W], -DEEP, true); m.look({ col: 0xc6c4bc, tex: isNear() ? TEX.concrete : 0, rough: 0.95, age: 0.6 }).cap(r, ROOF); plain(m, 0xdcdad3, 0.7, 0.6)
  const c: P = [447.5, 512], a = Math.atan2(E[1] - S[1], E[0] - S[0]) * 180 / Math.PI; m.push().move(c[0], ROOF, c[1]).turn(a); m.box(0, 0, 0, 13, 3.6, 8); m.box(-1, 3.6, 0, 6, 2.4, 6); if (isNear()) { m.box(9, 2.6, 1, 8, 0.25, 9, ''); m.look({ col: 0xb9bdbd, rough: 0.5, metal: 0.4 }); for (const [x, z] of [[5.4, 5], [12.6, 5], [5.4, -3], [12.6, -3]] as const) m.bar([x, 0, z], [x, 2.6, z], 0.08, 0.08, 6); for (const [x, h] of [[-3, 5], [0.5, 6]] as const) { m.bar([x, 6, -2], [x, 6 + h, -2], 0.06, 0.025, 5); m.bar([x - 0.5, 5 + h, -2], [x + 0.5, 5 + h, -2], 0.02, 0.02, 4) } for (const [x, z, col] of [[-9.5, 3, 0x2a2d30], [-9.5, 0.2, 0x2a2d30], [-9, -4.5, 0xc7cac9], [-5, 8, 0xc7cac9], [4, 8.2, 0xc7cac9]] as const) plain(m, col, 0.6, 0.5).box(x, 0, z, 2.3, 1.9, 2.1) } m.pop()
}
/** Tenants in the order in which they hung in 2026 on the dark strip of the north-west side: [name, middle height, plate, letters]. */
const TENANTS: readonly (readonly [string, number, number, number])[] = [['Flute Works', 74, 0x14161a, 0xf0f0ee], ['LITTLE ZOMBIES', 72.7, 0x14161a, 0xe8e4e0], ['iKeva', 71.1, 0x2a2c30, 0xf0f0ee], ['Global HealthX', 69.3, 0x1c4fa0, 0xffffff], ['VIVEJA', 67.9, 0xeceae6, 0xb83a5a], ['tide', 66.2, 0x2a2c30, 0xf4f4f2], ['NALAM & ASSOCIATES', 64.6, 0x2a2c30, 0xdedcd6], ['cadeploy', 62.6, 0xe6e8ea, 0x2d3c5a], ['GradRight', 60.8, 0xeceef0, 0x3a5a8c], ['square yards', 59.3, 0x2a2c30, 0xf0f0ee], ['INTERIOR COMPANY', 57.8, 0x2a2c30, 0xe0ddd6], ['ACN', 56.2, 0xe9edf2, 0x1f56a5], ['stefanini', 44.3, 0xe6eaee, 0x1f3f6e], ['VELTRIS', 41.1, 0x18243c, 0xeef0f4]]
export function signs(m: Mesher) {
  const fit = (s: string, x: number, y: number, z: number, h: number, w: number) => { const k = Math.min(h, h * w / wordsWidth(s, h)); words(m, s, x, y - k / 2, z, k, { mid: true, w: 0.17 }) }, warm = () => m.look({ col: 0xf2ead8, rough: 0.5, glow: 0.95, age: 0.1 })
  on(m, N, W, () => {
    const x0 = 21.5, x1 = 25.1, x = (x0 + x1) / 2; plain(m, 0x33363a, 0.6, 0.3).box(x, 34.4, 0.08, x1 - x0, 41.4, 0.16, 'nb'); m.look({ tex: PATTERN.slats, pitch: 0.2, fill: 0.5, col: 0x23262a }, BUCKET.CUT).quad([x0, 34.4, 0.2], [x1, 34.4, 0.2], [x1, 75.8, 0.2], [x0, 75.8, 0.2])
    for (const [s, y, plate, col] of TENANTS) { m.look({ col: plate, rough: 0.5, age: 0.2, glow: plate > 0x808080 ? 0.35 : 0 }).box(x, y - 0.55, 0.3, x1 - x0 - 0.2, 1.1, 0.14, 'nb'); m.look({ col, rough: 0.5, glow: 0.75, age: 0.1 }); fit(s, x, y, 0.4, 0.62, 2.9) }
    m.look({ col: 0xf1f2f0, rough: 0.5, glow: 0.4 }).box(29, 35.6, 0.12, 5.4, 1.5, 0.2, 'nb'); m.look({ col: 0x1f7f92, rough: 0.5, glow: 0.6 }); fit('Ozonetel', 29, 36.35, 0.25, 0.85, 4.4)
    warm(); words(m, 'SANALI SPAZIO', 28, 77.2, 0.05, 1.25, { d: 0.16, mid: true })
  })
  on(m, E, N, () => { warm(); words(m, 'SANALI SPAZIO', 6.2, 77.2, 0.05, 0.95, { d: 0.14, mid: true }) })
  // big letters on the roof towards the lake
  on(m, S, E, w => { warm(); const h = 2; m.push().move(0, 0, -7); words(m, 'SANALI', w * 0.55, 78.2, 0, h, { d: 0.16, mid: true, back: true, w: 0.2 }); m.look({ col: 0x7c8284, rough: 0.5, metal: 0.4 }); for (let i = 0; i < 5; i++) { const x = w * 0.55 + (i - 2) * 2; m.bar([x, ROOF, -0.1], [x, 80.2, -0.1], 0.05, 0.05, 4) } m.pop() })
}

/** Paved terrace along the lake side of the foot; its long north-east front is an open grid of four parking storeys down to the pit (owner's view 30). guess: storey height 3 m, bays 4.4 m, rails. */
export function terrace(m: Mesher, c: Ctx) {
  const Q = TERRACE, Y = TERRACE_Y, near = isNear(), GREY = 0xa8a39a; m.look({ col: 0x9c9083, tex: near ? TEX.footpath_tile : 0, rough: 0.92, age: 0.7 }).cap(Q, Y)
  for (const i of [0, 1, 2, 3, 4]) { const a = Q[i], b = Q[i + 1], g = Math.min(ground(c, a), ground(c, b), ground(c, mix(a, b, 0.5))) - 0.5, open = i === 1 || i === 2; on(m, a, b, w => {
    plain(m, GREY, 0.85, 0.7); m.quad([0, Y - 0.6, 0], [w, Y - 0.6, 0], [w, Y + 0.9, 0], [0, Y + 0.9, 0], 0, 0, w, 1.5); if (!open) { m.quad([0, g, 0], [w, g, 0], [w, Y - 0.6, 0], [0, Y - 0.6, 0], 0, 0, w, Y - g); return }
    const n = Math.round(w / 4.4), fl: number[] = []; for (let y = Y - 3; y > g - 3; y -= 3) fl.push(y); plain(m, 0x17191a).quad([0, g, near ? -0.6 : -0.02], [w, g, near ? -0.6 : -0.02], [w, Y - 0.6, near ? -0.6 : -0.02], [0, Y - 0.6, near ? -0.6 : -0.02])
    plain(m, GREY, 0.85, 0.7); for (const y of fl) { m.quad([0, y - 0.6, 0], [w, y - 0.6, 0], [w, y + 0.75, 0], [0, y + 0.75, 0], 0, 0, w, 1.35); if (near) m.quad([0, y + 0.75, 0], [w, y + 0.75, 0], [w, y + 0.75, -0.6], [0, y + 0.75, -0.6]) }
    if (near) m.quad([0, Y - 0.6, -0.6], [w, Y - 0.6, -0.6], [w, Y - 0.6, 0], [0, Y - 0.6, 0]); for (let k = 0; k <= n; k++) { const x = Math.min(w - 0.25, Math.max(0.25, w * k / n)); if (near) m.box(x, g, -0.2, 0.42, Y - 0.6 - g, 0.7, 'nbt'); else if (k % 4 === 0) m.quad([x - 0.3, g, 0.02], [x + 0.3, g, 0.02], [x + 0.3, Y - 0.6, 0.02], [x - 0.3, Y - 0.6, 0.02]) }
  }) }
  if (!near) return; plain(m, GREY, 0.8, 0.6); const inn = shift(Q, -0.22, true); for (const i of [0, 1, 2, 3, 4]) { const a = Q[i], b = Q[i + 1], A = inn[i], B = inn[i + 1]; m.quad([a[0], Y + 0.9, a[1]], [b[0], Y + 0.9, b[1]], [B[0], Y + 0.9, B[1]], [A[0], Y + 0.9, A[1]]); m.quad([B[0], Y, B[1]], [A[0], Y, A[1]], [A[0], Y + 0.9, A[1]], [B[0], Y + 0.9, B[1]]) }
}
