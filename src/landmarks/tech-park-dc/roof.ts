import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { BAR, block, DEEP, EDGE, frame, LEN, MAIN, NOTCH, PLAN, ROOF, side, TOP2, TOWER, type Pt } from './frame'
const SLAB = { tex: TEX.concrete, col: 0xb2b0aa, rough: 0.9, age: 0.5 }, STEEL = { col: 0x8d9295, rough: 0.6, metal: 0.3, age: 0.3 }, PALE = { col: 0xc4c6c5, rough: 0.6, metal: 0.15, age: 0.3 }, WALL = { tex: TEX.plaster_stained, col: 0xc8c5be, rough: 0.85, age: 0.5 }, HOLE = { col: 0x1d2022, rough: 0.8 }
const cap = (m: Mesher, p: readonly Pt[], y: number) => m.cap(p.map(q => [q[0], -q[1]] as const), y)
const BLOCK: readonly Pt[] = [[0, 0], [LEN, 0], [LEN, BAR], [MAIN, BAR], [MAIN, DEEP], [0, DEEP]], TWR: readonly Pt[] = [[MAIN, NOTCH], [TOWER, NOTCH], [TOWER, DEEP], [MAIN, DEEP]]
export const roof = (m: Mesher, near = true) => frame(m, () => {
  m.look(SLAB); cap(m, BLOCK, near ? ROOF : EDGE); cap(m, TWR, near ? TOP2 - 1.1 : TOP2); if (!near) return
  // parapets: inner face and coping
  const rim = (p: readonly Pt[], y0: number, y1: number, skip = -1) => p.forEach((a, i) => { if (i === skip) return; const b = p[(i + 1) % p.length]; side(m, a, b, L => { m.look(WALL).quad([L, y0, -0.3], [0, y0, -0.3], [0, y1, -0.3], [L, y1, -0.3]); m.look(PALE).quad([0, y1 + 0.03, 0.34], [L, y1 + 0.03, 0.34], [L, y1 + 0.03, -0.3], [0, y1 + 0.03, -0.3]) }) })
  rim(BLOCK, ROOF, EDGE); rim(TWR, TOP2 - 1.1, TOP2, 3)
  // stair house and the two low boxes beside it, at the road edge
  m.look(WALL); block(m, 40.1, 53.5, 0.35, 9.4, ROOF, 86.6); block(m, 39.7, 53.9, 0, 9.8, 86.6, 86.8, ''); block(m, 55, 60, 2.6, 7.6, ROOF, 81.6); block(m, 60.6, 67.4, 1.6, 6.4, ROOF, 80.6); m.look(HOLE); m.box(53.52, ROOF + 0.1, -7.4, 0.05, 2.1, 1, 'nswtb')
  // outdoor units in rows on both sides of it
  for (const [s0, n, rows] of [[7, 12, 3], [70.5, 9, 3]] as const) for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) { if ((i * 7 + k * 3) % 11 === 5) continue; const s = s0 + i * 2.5, d = 2 + k * 1.75; m.look(PALE); block(m, s, s + 0.95, d, d + 0.75, ROOF + 0.25, ROOF + 1.65, 'b'); m.look(HOLE).quad([s + 0.12, ROOF + 0.5, -d + 0.01], [s + 0.83, ROOF + 0.5, -d + 0.01], [s + 0.83, ROOF + 1.4, -d + 0.01], [s + 0.12, ROOF + 1.4, -d + 0.01]) }
})
/** Steel deck over the roof on braced posts, with the coolers on it (pictures 01, 07 and 16). guess: number of posts; whether all empty slots have their coolers by now. */
const DY = 84.2, DECK: readonly Pt[] = [[1.8, 7.2], [77, 7.2], [77, 29.6], [59, 29.6], [59, 45], [1.8, 45]]
export const deck = (m: Mesher, near = true) => frame(m, () => {
  m.look({ tex: TEX.galvanised, col: 0x7b807f, rough: 0.7, metal: 0.2, age: 0.5 }); cap(m, DECK, DY); m.look({ col: 0x4a4e50, rough: 0.7 }); m.cap(DECK.map(q => [q[0], -q[1]] as const), DY - 0.6, false); m.look(STEEL); m.wall([...DECK].reverse().map(q => [q[0], -q[1]] as const), DY - 0.6, DY, true)
  if (!near) { m.look(PALE); for (const s of [47, 60.5, 73]) block(m, s - 3, s + 3, 10, 28.6, DY, DY + 2.4); return }
  // posts and cross braces along the edges that can be seen
  const post = (s: number, d: number) => m.bar([s, ROOF, -d], [s, DY - 0.5, -d], 0.13, 0.13, 6), cross = (a: Pt, b: Pt) => { m.bar([a[0], ROOF + 0.3, -a[1]], [b[0], DY - 0.8, -b[1]], 0.06, 0.06, 4); m.bar([b[0], ROOF + 0.3, -b[1]], [a[0], DY - 0.8, -a[1]], 0.06, 0.06, 4) }
  m.look(STEEL); for (let i = 0; i <= 10; i++) post(1.8 + i * 7.52, 7.4); for (const d of [15, 22.3, 29.4]) post(76.8, d); for (const [s, d] of [[2, 20], [2, 33], [2, 44.8], [16, 44.8], [30, 44.8], [44, 44.8], [58.8, 44.8], [58.8, 37]]) post(s, d)
  cross([76.8, 7.4], [76.8, 15]); cross([76.8, 22.3], [76.8, 29.4]); cross([1.8, 7.4], [9.32, 7.4]); cross([69.3, 7.4], [76.8, 7.4]); cross([2, 33], [2, 44.8])
  // slots in the deck, two columns
  for (let i = 0; i < 9; i++) for (const [a, b] of [[10, 24], [28.5, 42.5]]) { const s = 8.2 + i * 4.1; m.look(HOLE).quad([s, DY + 0.02, -a], [s + 1.15, DY + 0.02, -a], [s + 1.15, DY + 0.02, -b], [s, DY + 0.02, -b]); m.look(PALE); m.box(s - 0.08, DY, -(a + b) / 2, 0.14, 0.22, b - a, 'b'); m.box(s + 1.23, DY, -(a + b) / 2, 0.14, 0.22, b - a, 'b') }
  // handrail
  m.look({ tex: PATTERN.slats, pitch: 0.36, fill: 0.12, col: 0x9da2a3, rough: 0.5 }, BUCKET.CUT); DECK.forEach((a, i) => { const b = DECK[(i + 1) % DECK.length]; m.quad([a[0], DY, -a[1]], [b[0], DY, -b[1]], [b[0], DY + 1.1, -b[1]], [a[0], DY + 1.1, -a[1]]); m.quad([b[0], DY, -b[1]], [a[0], DY, -a[1]], [a[0], DY + 1.1, -a[1]], [b[0], DY + 1.1, -b[1]]) })
})
/** One row of coolers: V-shaped coils under a flat top full of fans; runs from depth d0 to d1 at s. */
function cooler(m: Mesher, s: number, d0: number, d1: number, y: number) {
  const w = 1.15, n = Math.round((d1 - d0) / 1.95), a = -d0, b = -d1, t = y + 2.3; m.look({ tex: TEX.shutter, col: 0xb9bcbc, rough: 0.6, metal: 0.2, age: 0.3 })
  m.quad([s - 0.35, y + 0.35, b], [s - 0.35, y + 0.35, a], [s - w, t - 0.35, a], [s - w, t - 0.35, b]).quad([s + 0.35, y + 0.35, a], [s + 0.35, y + 0.35, b], [s + w, t - 0.35, b], [s + w, t - 0.35, a])
  m.look(PALE); m.box(s, t - 0.35, (a + b) / 2, w * 2 + 0.1, 0.35, a - b, ''); m.box(s, y, (a + b) / 2, 0.8, 0.35, a - b, 'b'); m.quad([s - 0.35, y + 0.35, a], [s + 0.35, y + 0.35, a], [s + w, t - 0.35, a], [s - w, t - 0.35, a]).quad([s + 0.35, y + 0.35, b], [s - 0.35, y + 0.35, b], [s - w, t - 0.35, b], [s + w, t - 0.35, b])
  for (let i = 0; i < n; i++) for (const e of [-0.56, 0.56]) { const z = a - (i + 0.5) * (a - b) / n, x = s + e; m.look(PALE).lathe(x, t, z, [[0.5, 0], [0.5, 0.16], [0.43, 0.16]], 7); m.look(HOLE).lathe(x, t, z, [[0.43, 0.1], [0.02, 0.1]], 7) }
}
export const coolersA = (m: Mesher) => frame(m, () => { for (let i = 0; i < 4; i++) cooler(m, 44.5 + i * 4.4, 10.4, 28.4, DY) })
export const coolersB = (m: Mesher) => frame(m, () => { for (let i = 4; i < 8; i++) cooler(m, 44.5 + i * 4.4, 10.4, 28.4, DY); cooler(m, 3.6, 11.5, 27, DY); cooler(m, 3.6, 29.5, 44, DY) })
/** Bundle of flues in a steel frame: three rows of pipes, a floor of beams every 2.6 m. Seen in 06, 07, 16 and in the photo of August 2026 (six pipes side by side, eight floors on the taller one). */
function flues(m: Mesher, s: number, d: number, y0: number, y1: number, along: number) {
  const step = 0.86, w = along * step, n = Math.round((y1 - y0) / 2.6), D = 1.3, top = (i: number, k: number) => y1 + ((i * 2 + k) % 3) * 0.32
  m.look({ col: 0xcfd1d0, rough: 0.45, metal: 0.3, age: 0.25 }); for (let i = 0; i < along; i++) for (let k = -1; k <= 1; k++) if (k || i === 0 || i === along - 1) m.bar([s - w / 2 + (i + 0.5) * step, y0, -d + k * D], [s - w / 2 + (i + 0.5) * step, top(i, k), -d + k * D], 0.31, 0.31, 6)
  m.look(HOLE); for (let i = 0; i < along; i++) for (const k of [-1, 1]) m.lathe(s - w / 2 + (i + 0.5) * step, top(i, k), -d + k * D, [[0.3, 0.02], [0.02, 0.02]], 6)
  m.look(PALE); for (let j = 1; j <= n; j++) { const y = y0 + (y1 - y0) * j / n - 0.3; for (const e of [-1, 1]) { m.box(s, y, -d + e * (D + 0.45), w + 0.7, 0.26, 0.16, 'ew'); m.box(s + e * (w / 2 + 0.3), y, -d, 0.16, 0.26, 2 * D + 0.9, 'ns') } }
  for (const e of [-1, 1]) for (const f of [-1, 1]) m.box(s + e * (w / 2 + 0.3), y0, -d + f * (D + 0.45), 0.24, y1 - y0 + 0.3, 0.24, 'b')
}
/** Flue frames, silver tanks behind the deck, plant boxes and pipes. */
export const plant = (m: Mesher, near = true) => frame(m, () => {
  if (!near) { m.look(PALE); block(m, 90.9, 96.7, 44.8, 47.8, TOP2, 90.6); block(m, 62.5, 66.8, 38, 41.2, ROOF, 91.4); for (let i = 0; i < 5; i++) block(m, 33.4 + i * 6, 36.2 + i * 6, 46.2, 49, ROOF, 88.4); return }
  flues(m, 93.8, 46.3, TOP2 - 1.1, 90.2, 6); flues(m, 64.6, 39.6, ROOF, 90.8, 5)
  // small box with bent pipes at the east corner of the tower
  m.look(WALL); block(m, 90.4, 97, 49.6, 53.2, TOP2 - 1.1, TOP2 + 0.9); m.look(STEEL); for (let i = 0; i < 4; i++) { const s = 91.5 + i * 1.4; m.bar([s, TOP2 + 0.9, -51.6], [s, TOP2 + 2.1, -50.4], 0.3, 0.3, 6); m.bar([s, TOP2 + 2.1, -50.4], [s, TOP2 + 2.1, -47.6], 0.3, 0.3, 6) }
  // steel floor at the rear edge with the five tanks on it, open below (pictures 07 and 16)
  const P = 81; m.look({ tex: TEX.galvanised, col: 0x777b7c, rough: 0.7, metal: 0.2, age: 0.4 }); block(m, 31.6, 62, 45.6, 53.6, P - 0.35, P, ''); m.look({ col: 0x8a5f4c, rough: 0.85 }); for (let i = 0; i < 5; i++) block(m, 33.2 + i * 6, 36.4 + i * 6, 46, 53, P, P + 0.12)
  m.look(STEEL); for (let i = 0; i <= 12; i++) m.box(31.8 + i * 2.5, ROOF, -53.4, 0.22, P - 0.3 - ROOF, 0.22, 'bt'); for (const y of [EDGE + 0.7, P + 1.05]) m.box(46.8, y, -53.5, 30.4, 0.09, 0.09, ''); for (let i = 0; i <= 12; i++) m.box(31.8 + i * 2.5, P, -53.5, 0.07, 1.1, 0.07, 'bt')
  for (let i = 0; i < 5; i++) { const s = 34.8 + i * 6; m.look({ col: 0xc9cbca, rough: 0.35, metal: 0.45, age: 0.25 }); m.lathe(s, P + 0.9, -48, [[1.3, 0], [1.5, 0.35], [1.5, 6], [1.15, 6.75], [0.4, 7.1], [0.02, 7.15]], 12); m.look(STEEL); for (const [a, b] of [[-1.05, -1.05], [1.05, -1.05], [1.05, 1.05], [-1.05, 1.05]]) m.bar([s + a, P, -48 + b], [s + a, P + 1.4, -48 + b], 0.1, 0.1, 4); m.look({ col: 0xc9cbca, rough: 0.4, metal: 0.4 }); m.bar([s + 1.8, P, -50.6], [s + 1.8, P + 5.6, -50.6], 0.2, 0.2, 6); m.bar([s + 1.8, P + 5.6, -50.6], [s + 0.9, P + 6.2, -48.6], 0.2, 0.2, 6) }
  m.look(WALL); block(m, 14, 22.4, 46.6, 52.8, ROOF, 84.6); block(m, 3, 11, 47.6, 52.6, ROOF, 81.2); block(m, 67.6, 74.6, 31.5, 37.6, ROOF, 81.4); m.look(HOLE); m.box(18.2, ROOF, -46.58, 1.6, 2.2, 0.05, 'newtb')
  // two pipes along the inner wall of the yard, up to the roof
  m.look(STEEL); for (const d of [31.8, 33]) m.bar([77.62, 31, -d], [77.62, EDGE + 0.6, -d], 0.16, 0.16, 6)
})
