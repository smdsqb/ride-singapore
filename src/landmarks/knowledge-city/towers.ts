import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { letters, textWidth, words, wordsWidth } from '../../build/letters'
import { PANE } from '../../core/glass'
import { AMEN, FH, J0, JPM, JR, O0, OR, JPM_S, OCT, inset, on, trap, type P, type Piece } from './frame'
import { serif } from './serif'
import { entrance, uprights } from './doors'
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Entrances in the ground floors, metres along each side. guess: all of them. */
export const OCT_DOORS: Record<number, readonly number[]> = { 0: [7.5, 37], 1: [22, 101, 176], 7: [14], 4: [16], 5: [30, 74] }, JPM_DOORS: Record<number, readonly number[]> = { 0: [14.2], 3: [22, 58], 7: [51.5, 95] }
/** Glass of one face: colour of the vision pane and of the panel over the slab, metres from joint to joint. */
export interface Skin { /** pale uprights before the panes, metres from one to the next */ fin?: number; vis: number; mir: number; sp: number; bay: number; seed: number; transom?: boolean; joints?: number; line?: number; /** colour of the joints between the panes, where the photos show them; mw metres wide */ mul?: number; mw?: number; /** nothing below this height */ clip?: number; /** slab panel is a painted sheet, not glass */ solid?: boolean; /** colour of the row of panes under the ceiling, lit through on the photos */ head?: number; }
const SP = 0.757
/** far() draws each face as one pane and leaves the slab panels to the shader */
let FULL = true
export const detail = (on: boolean) => { FULL = on }
/** `n` storeys of curtain wall on the current face. From below: a slab panel of 0.95 m, then 2.95 m to see through, and so on, as on the photo of 2023. */
/** How much of a storey is lit at full office hours: 1 all, 0.55 some rooms, 0 none. The glass thins this out towards the night with its own number per storey, so that at 20 h about two
 * storeys in five are lit from end to end and three are dark, near the count by eye on two night photos of glass towers in this quarter (HCLTech and the blue Sattva tower, 41 storeys:
 * 17 lit, 13 in part or dim, 11 dark). guess: which storeys. Three times in four the faces of a building agree, because an open floor shines out on every side. */
const evening = (seed: number, f: number) => { const b = Math.floor(seed / 10), r = rnd(rnd(f * 3.7 + seed * 1.9) < 0.25 ? f * 5.9 + seed * 2.3 : f * 8.3 + b * 4.7); return r < 0.55 ? 1 : r < 0.85 ? 0.55 : 0 }
/** The real panes are not alike: by day some runs of bays look black, some teal (aerial pictures 02, 07, 26). Factor and share of teal by run; guess: which ones. */
const tone = (c: number, r: number) => { const [f, t] = r < 0.42 ? [0.8, 0] : r < 0.74 ? [1, 0] : r < 0.92 ? [1.05, 0.14] : [1.08, 0.3], k = (v: number, w: number) => Math.max(0, Math.min(255, Math.round((v + (w - v) * t) * f))); return k(c >> 16 & 255, 0x22) << 16 | k(c >> 8 & 255, 0x5e) << 8 | k(c & 255, 0x68) }
/** Share of the runs of bays that have a room behind them and not a wall or blinds. */
const open = (lit: number) => lit === 1 ? 1 : lit ? 0.4 : 0.1
export function curtain(m: Mesher, x0: number, x1: number, y0: number, n: number, s: Skin, z = 0, k0 = 0, left?: (y: number) => number, from?: (x: number) => number) {
  const j = s.joints ?? 1, fl = Math.round((y0 - J0) / FH), vis = (lit: number, r = 0.5) => m.glass(tone(s.vis, r), s.mir, lit, s.seed, { spandrel: 0.22, joints: j }), sp = () => s.solid ? m.look({ col: s.sp, rough: 0.62, age: 0.2 }) : m.glass(s.sp, Math.min(0.95, s.mir + 0.05), 0, s.seed, { spandrel: 0, rooms: ROOMS.dark, joints: j })
  const L = left ?? (() => x0), Y0 = y0 + (1 - SP) * FH, lo = Math.max(y0, s.clip ?? 0), strip = (a: number, b: number, d = 0) => { const ya = Math.max(lo, Y0 + a * FH), yb = Y0 + b * FH; if (yb > ya + 0.05) trap(m, L(ya), L(yb), x1, ya, yb, z + d, s.bay, k0 + 1 + (ya - Y0) / FH, k0 + 1 + b) }
  if (!FULL) { const N = left ? 3 : 1, y9 = y0 + n * FH; y0 = lo; n = (y9 - lo) / FH; vis(0.62); for (let i = 0; i < N; i++) { const p = n * i / N, q = n * (i + 1) / N; trap(m, L(y0 + p * FH), L(y0 + q * FH), x1, y0 + p * FH, y0 + q * FH, z, s.bay, k0 + p, k0 + q) } return }
  // Runs of bays: some look into offices, the others stay dark. By day only the first show their ceiling lamps; by night whole storeys are lit or dark.
  if (left) for (let k = 0; k < n; k++) { vis(evening(s.seed, fl + k)); strip(k, k + SP) } else for (const dim of [false, true]) {
    for (let k = 0; k < n; k++) { const ya = Math.max(lo, Y0 + k * FH), yb = Y0 + (k + SP) * FH; if (yb < ya + 0.05) continue; const lit = evening(s.seed, fl + k); let a = x0; while (a < x1 - 0.01) { let b = a + s.bay * (3 + Math.floor(9 * rnd(a * 1.7 + k * 5.3 + s.seed))); if (x1 - b < s.bay * 2.5) b = x1; if (rnd(a * 2.9 + k * 11.1 + s.seed) >= open(lit) === dim) { const r = rnd(a * 0.77 + k * 3.31 + s.seed * 1.7); if (dim) m.glass(tone(s.vis, r * 0.8), s.mir, 0, s.seed, { spandrel: 0.22, joints: j, rooms: ROOMS.dark }); else vis(lit, r); trap(m, a, a, b, ya, yb, z, s.bay, k0 + 1 + (ya - Y0) / FH, k0 + 1 + k + SP) } a = b } }
  }
  sp(); for (let k = -1; k < n - 1; k++) strip(k + SP, k + 1)
  if (s.head) { m.glass(s.head, 0.1, 0.5, s.seed + 3, { spandrel: 0, rooms: ROOMS.dark, joints: 1 }); for (let k = 0; k < n; k++) { const ya = Y0 + (k + 0.5) * FH, yb = Y0 + (k + SP) * FH; let a = 0; while (a < x1) { const w = s.bay * (2 + Math.floor(5 * rnd(a * 3.1 + k * 7.7))), b = Math.min(x1, a + w); if (rnd(a + k * 13.7) < (k < 9 ? 0.72 : 0.15)) trap(m, a, a, b, ya, yb, z + 0.03, s.bay, k0 + k + 0.52, k0 + k + SP); a = b } } }
  const bar = (y: number, h: number) => y > lo && m.quad([L(y), y, z + 0.05], [x1, y, z + 0.05], [x1, y + h, z + 0.05], [L(y), y + h, z + 0.05])
  if (s.line) { m.look({ col: s.line, rough: 0.65, age: 0 }); for (let k = 0; k < n; k++) { bar(Y0 + k * FH - 0.04, 0.06); bar(Y0 + (k + SP) * FH - 0.05, 0.1); if (s.transom) bar(Y0 + (k + SP) * FH - 1.15, 0.05) } }
  if (s.fin) { m.look({ tex: PATTERN.bars, pitch: s.fin, fill: 0.14, col: 0xaab4b8, rough: 0.5, metal: 0.3 }, BUCKET.CUT); for (let k = 0; k < n; k++) { const a = Math.max(lo, Y0 + k * FH), b = Y0 + (k + SP) * FH; if (b > a + 0.1) m.quad([x0, a, z + 0.09], [x1, a, z + 0.09], [x1, b, z + 0.09], [x0, b, z + 0.09]) } }
  if (s.mul) { m.look({ col: s.mul, rough: 0.65, age: 0 }); const w = s.mw ?? 0.08, c = Math.round((x1 - x0) / s.bay); for (let i = 0; i <= c; i++) { const x = x0 + (x1 - x0) * i / c, y = from ? Math.max(lo, from(x)) : lo; if (y < y0 + n * FH) m.quad([x - w / 2, y, z + 0.045], [x + w / 2, y, z + 0.045], [x + w / 2, y0 + n * FH, z + 0.045], [x - w / 2, y0 + n * FH, z + 0.045]) } }
}
/** Flat rows of glass between two heights (crown, parapet). */
export const rows = (m: Mesher, x0: number, x1: number, ys: number[], s: Skin, z = 0, left?: (y: number) => number) => { if (!FULL) ys = [ys[0], ys[ys.length - 1]]; m.glass(s.vis, s.mir, 0.1, s.seed + 5, { spandrel: 0, rooms: ROOMS.dark, joints: s.joints ?? 1 }); for (let i = 0; i + 1 < ys.length; i++) trap(m, left ? left(ys[i]) : x0, left ? left(ys[i + 1]) : x0, x1, ys[i], ys[i + 1], z, s.bay, i, i + 1) }
/** Open top-hung sash: a dark gap, the pane swung out by a third of its height, pale edges that catch the light. */
function vent(m: Mesher, x: number, y: number, w: number, h: number, z: number) {
  m.look({ col: 0x1b293b, rough: 0.7, age: 0 }).quad([x, y, z + 0.06], [x + w, y, z + 0.06], [x + w, y + h, z + 0.06], [x, y + h, z + 0.06])
  const o = z + 0.36 * h, b = y + h - 0.93 * h, t = y + h, Z = z + 0.09; m.look({ col: 0x566272, rough: 0.7, age: 0.15 }).quad([x, b, o], [x + w, b, o], [x + w, t, Z], [x, t, Z])
  m.look({ col: 0x6d7985, rough: 0.65, age: 0.2 }).quad([x + w, b, o - 0.03], [x, b, o - 0.03], [x, t, Z - 0.02], [x + w, t, Z - 0.02])
  m.look({ col: 0xc3c4c0, rough: 0.6, age: 0.2 }); for (const q of [x - 0.03, x + w + 0.03]) m.bar([q, b - 0.03, o], [q, t, Z], 0.035, 0.035, 4); m.bar([x, b - 0.03, o], [x + w, b - 0.03, o], 0.035, 0.035, 4)
}
/** Ledge round a face: white band `d` deep. */
const ledge = (m: Mesher, x0: number, x1: number, y: number, h: number, d: number) => m.box((x0 + x1) / 2, y, d / 2 - 0.6, x1 - x0, h, d + 1.2, 'n')
/** One glass for the family, docs/research/glass.md: petrol, between the navy that street photos show and the green-black of the aerial pictures. Faces differ by a tenth in lightness; the slab panels are a shade darker. */
const [PET, MIR] = PANE.petrol, SLAB = 0x173445, crown = 0x1f4459
const jSE: Skin = { vis: PET, mir: MIR, sp: SLAB, bay: 0.985, seed: 11, transom: true, mul: 0x263c47, mw: 0.09, line: 0x263c47 }, jNE: Skin = { vis: 0x1e4055, mir: 0.48, sp: 0x1a384a, bay: 1.04, seed: 12, mul: 0x71868e, mw: 0.04, line: 0x3f5661 }, jUp: Skin = { vis: 0x2c5266, mir: 0.5, sp: 0x26485a, bay: 1.04, seed: 13, mul: 0x9fb0b7, mw: 0.04, line: 0x4a606b }, jNW: Skin = { vis: PET, mir: MIR, sp: SLAB, bay: 1, seed: 14, line: 0x6f7f86, fin: 1 }
const oNE: Skin = { vis: 0x1a394c, mir: 0.48, sp: 0x1c3a4c, bay: 1.03, seed: 21, mul: 0x7d8d95, mw: 0.03, line: 0x2a3d47 }, oSE: Skin = { vis: 0x101c28, mir: 0.05, sp: 0x33353a, bay: 0.95, seed: 22, solid: true, head: 0x0f4c52, mul: 0x4c4b47, mw: 0.04 }, oNW: Skin = { vis: PET, mir: 0.52, sp: SLAB, bay: 1, seed: 23 }, oIn: Skin = { vis: PET, mir: MIR, sp: SLAB, bay: 1, seed: 24 }
/** JPMorgan's crown from below: pale row, darker band 2.65 m high that carries the sign, two pale rows. */
const top = (m: Mesher, x0: number, x1: number, s: Skin, z = 0, left?: (y: number) => number) => {
  rows(m, x0, x1, [95.8, 96.85], s, z, left); rows(m, x0, x1, [96.85, 99.5], { ...s, vis: 0x183647 }, z, left); rows(m, x0, x1, [99.5, 100.55, JR], s, z, left); if (!FULL || !s.mul) return
  const L = left ?? (() => x0); m.look({ col: s.mul, rough: 0.65, age: 0 }); for (const y of [96.82, 98.2, 99.47, 100.5]) m.quad([L(y), y, z + 0.05], [x1, y, z + 0.05], [x1, y + 0.06, z + 0.05], [L(y), y + 0.06, z + 0.05])
  const w = s.mw ?? 0.08, c = Math.round((x1 - x0) / s.bay); for (let i = 0; i <= c; i++) { const x = x0 + (x1 - x0) * i / c; if (x > L(97.5)) m.quad([x - w / 2, 95.8, z + 0.045], [x + w / 2, 95.8, z + 0.045], [x + w / 2, JR, z + 0.045], [x - w / 2, JR, z + 0.045]) }
}
/** Slash on JPMorgan's road end: from 3 m right of the E corner at the roof down to the N side at y 59. */
const slash = (y: number) => 3 + (JR - y) / (JR - 59) * 19.6
const lobby = (m: Mesher, L: number, y0: number, y1: number, z: number, seed: number) => m.glass(0x4a5a63, 0.45, 0.8, seed, { rooms: ROOMS.lobby, spandrel: 0.15, joints: 2 }).quad([0, y0, z], [L, y0, z], [L, y1, z], [0, y1, z], 0, 0, Math.round(L / 1.5), Math.max(1, Math.round((y1 - y0) / 4.2)))
const foot = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])

/** Panel wall with dark glass strips cut into it, metres along the wall: [from, to, top of the strip]. Above the strip the wall goes on. */
export function panels(m: Mesher, x0: number, x1: number, y0: number, top: number, cuts: readonly (readonly [number, number, number])[], col: number, light: number) {
  const Z = 0.4, look = (glow = 0) => m.look({ tex: TEX.acp_panel, col, rough: 0.55, age: 0.25, glow }), wall = (a: number, b: number) => { if (b - a < 0.05) return; look(); if (!FULL) return void m.quad([a, y0, Z], [b, y0, Z], [b, top, Z], [a, top, Z])
    // light from the foot of the wall, fading upwards; shows at night only. guess: that this wall has it (the lighting maker names the campus, not the wall)
    for (let k = 0; k <= 9; k++) { const p = y0 + k * FH, q = k === 9 ? top : p + FH; look(k === 9 ? 0 : light * (1 - k / 9) ** 1.7); m.quad([a, p, Z], [b, p, Z], [b, q, Z], [a, q, Z]) } }
  let x = x0; for (const [a, b, t] of cuts) { wall(x, a); m.glass(0x142530, 0.45, 0.5, 16, { spandrel: 0.2, joints: 1 }).quad([a, y0, 0.05], [b, y0, 0.05], [b, t, 0.05], [a, t, 0.05], 0, 0, Math.max(1, Math.round((b - a) / 1.2)), (t - y0) / FH); look(); if (top > t + 0.05) m.quad([a, t, Z], [b, t, Z], [b, top, Z], [a, top, Z]); if (FULL) m.quad([a, y0, Z], [a, y0, 0], [a, t, 0], [a, t, Z]).quad([b, y0, 0], [b, y0, Z], [b, t, Z], [b, t, 0]).quad([a, t, 0], [b, t, 0], [b, t, Z], [a, t, Z]); x = b } wall(x, x1)
  if (!FULL) return; look(); m.quad([x0, y0, 0], [x0, y0, Z], [x0, top, Z], [x0, top, 0]).quad([x1, y0, Z], [x1, y0, 0], [x1, top, 0], [x1, top, Z]).quad([x0, top, Z], [x1, top, Z], [x1, top, -0.7], [x0, top, -0.7])
  m.look({ col: 0x8f8d88, rough: 0.8, age: 0 }); for (let k = 1; y0 + k * FH < top - 1; k++) { let q = x0; const y = y0 + k * FH; for (const [a, b, t] of [...cuts, [x1, x1, 0] as const]) { if (t && y > t) continue; if (a - q > 0.1) m.quad([q, y - 0.02, Z + 0.012], [a, y - 0.02, Z + 0.012], [a, y + 0.02, Z + 0.012], [q, y + 0.02, Z + 0.012]); q = b } }
}
/** Upright row of pale strokes in the glass, one a storey, as the aerial pictures show them; from the road they looked beige-gold. */
export const dashes = (m: Mesher, x: number, y0: number, n: number) => { m.look({ col: 0xd0c6b0, rough: 0.4, metal: 0.2, age: 0.1 }); for (let k = 0; k < n; k++) m.box(x, y0 + k * FH + 0.45, 0.08, 0.7, FH - 1.3, 0.12, 'nbt') }
/** South-east side, metres from the south corner (street view, April 2026; the aerial pictures give the same places within 1.5 m, and that the strips end 6 m below the roof edge): warm grey panel wall cut by dark strips. */
const W0 = 42.4, W1 = 82, SE_TOP = 95.6, CUTS: readonly (readonly [number, number, number])[] = [[43, 44, SE_TOP], [46.4, 49.4, SE_TOP], [54.9, 58.8, SE_TOP], [65.4, 69.7, SE_TOP], [75.5, 79, SE_TOP], [80, 80.25, SE_TOP]], GOLD = [29.4, 37.4, 88, 96.4]
const jS: Skin = { ...jSE, vis: 0x1e4054, sp: 0x19384a, seed: 15 }
function lane5(m: Mesher, L: number) {
  curtain(m, 0, W0, J0, 15, jS); top(m, 0, W0, { ...jS, vis: jS.sp }); curtain(m, W1, L, J0, 15, jSE); top(m, W1, L, { ...jSE, vis: jSE.sp }); panels(m, W0, W1, J0, JR + 0.25, CUTS, 0xb7b3ac, 0.42)
  if (!FULL) return
  for (const g of GOLD) dashes(m, g, J0, 15)
  m.look({ col: 0xc4c6c4, rough: 0.6, age: 0.2 }); for (let i = 0; i < 4; i++) m.box(67.55, 62.4 + i * 1.05, 0.2, 4.2, 0.28, 0.3, 'n') // pale break like a ladder in one of the strips (01, 02)
  for (const y of [88, 72, 56]) { m.look({ col: 0x0d131b, rough: 0.8, age: 0 }).quad([3.2, y - 2.6, 0.07], [7.4, y - 2.6, 0.07], [7.4, y, 0.07], [3.2, y, 0.07]); m.look({ col: 0xc9cbc8, rough: 0.6, age: 0.2 }).box(5.3, y - 2.7, 0.1, 4.4, 0.14, 0.2, 'n') } m.look({ col: 0x14272f, rough: 0.7, age: 0 }).quad([23.6, 44, 0.08], [24.5, 44, 0.08], [24.5, JR, 0.08], [23.6, JR, 0.08])
}
/** Storeys of glass between two heights, slab panels in their places; for the pieces of wall between the terraces. */
function patch(m: Mesher, x0: number, x1: number, a: number, b: number, s: Skin) {
  for (let k = Math.floor((a - J0) / FH); J0 + k * FH < b; k++) { const y = J0 + k * FH, mid = y + (1 - SP) * FH; for (const [p, q, v] of [[Math.max(a, y), Math.min(b, mid), 0], [Math.max(a, mid), Math.min(b, y + FH), 1]] as const) { if (q - p < 0.03) continue; v ? m.glass(s.vis, s.mir, 0.4, s.seed + k, { spandrel: 0, joints: 1 }) : m.glass(s.sp, s.mir, 0, s.seed, { spandrel: 0, rooms: ROOMS.dark, joints: 1 }); m.quad([x0, p, 0], [x1, p, 0], [x1, q, 0], [x0, q, 0], x0, (p - J0) / FH, x1, (q - J0) / FH) } }
}
/** South-west end, metres from the west corner: three open terraces, one above the other, with sunlit beige inside. guess: how deep they are, and the planting. */
const HOLES: readonly (readonly [number, number])[] = [[54, 59], [70, 75.5], [86, 92.5]]
function end4(m: Mesher, L: number) {
  const x0 = L - 12.6, x1 = L - 5, c = (x0 + x1) / 2, D = -3.6; if (!FULL) { curtain(m, 0, L, J0, 15, jS); top(m, 0, L, { ...jS, vis: jS.sp }); for (const [y0, y1] of HOLES) m.look({ col: 0x6d5f50, rough: 0.85, age: 0 }).quad([x0, y0, 0.07], [x1, y0, 0.07], [x1, y1, 0.07], [x0, y1, 0.07]); return }
  curtain(m, 0, x0, J0, 15, jS); curtain(m, x1, L, J0, 15, jS); top(m, 0, L, { ...jS, vis: jS.sp }); let y = J0; for (const [a, b] of [...HOLES, [95.8, 95.8]]) { patch(m, x0, x1, y, a, jS); y = b }
  for (const [y0, y1] of HOLES) {
    m.look({ tex: TEX.ceramic_tile, col: 0xcfb498, rough: 0.7, age: 0.2 }).quad([x0, y0, 0], [x1, y0, 0], [x1, y0, D], [x0, y0, D]); m.look({ tex: TEX.plaster_clean, col: 0xc7ab8d, rough: 0.8, age: 0.2 }).quad([x0, y0, 0], [x0, y0, D], [x0, y1, D], [x0, y1, 0]).quad([x1, y0, D], [x1, y0, 0], [x1, y1, 0], [x1, y1, D]); m.look({ col: 0x55585a, rough: 0.8 }).quad([x0, y1, D], [x1, y1, D], [x1, y1, 0], [x0, y1, 0])
    m.glass(0x2a3a42, 0.35, 0.6, 77, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }).quad([x0, y0, D], [x1, y0, D], [x1, y1, D], [x0, y1, D], 0, 0, 5, 1); m.look({ col: 0xd9dbd8, rough: 0.5, age: 0.2 }).box(c, y0 - 0.32, 0.17, 7.8, 0.3, 0.3, 'n').box(c, y1 + 0.02, 0.17, 7.8, 0.22, 0.3, 'n')
    m.look({ col: 0x9da9b0, rough: 0.4, metal: 0.4 }).box(c, y0 + 1.05, 0.05, 7.5, 0.06, 0.06); for (let x = x0 + 0.4; x < x1; x += 1.7) m.box(x, y0, 0.05, 0.05, 1.05, 0.05, 'tb'); m.look({ tex: TEX.lawn, tri: true, col: 0x4c6636 }).box(c + 1.4, y0, -0.5, 3.4, 0.8, 0.6, 'b')
  }
}
/** Where the glass set back by d behind side i of an outline of length L begins and ends, so that two panes meet at the corner instead of crossing there. */
const ends = (p: readonly P[], i: number, d: number, L: number): [number, number] => { const q = inset(p, d), n = p.length, A = p[i], B = p[(i + 1) % n], x = (B[0] - A[0]) / L, z = (B[1] - A[1]) / L, at = (t: P) => (t[0] - A[0]) * x + (t[1] - A[1]) * z; return [at(q[i]), at(q[(i + 1) % n])] }
const jpmSide = (i: number): Piece => (m, ctx, near) => {
  const A = JPM[i], n = 15; on(m, A, JPM[(i + 1) % 8], L => {
    const s = i === 0 ? jNE : { ...jNW, seed: 14 + (i > 2 ? 2 : 0) }, B = JPM[(i + 1) % 8], g = Math.min(foot(ctx, A), foot(ctx, B)) - 1
    if (i === 7) { /* jpmLane */ } else if (i === 6) end4(m, L); else if (i === 4) { // blank grey end wall of the court side
      m.look({ tex: TEX.acp_panel, col: 0xa9a6a0, rough: 0.6, age: 0.3 }).quad([0, J0, 0], [L, J0, 0], [L, JR, 0], [0, JR, 0]); if (near) { m.look({ col: 0x85837e, rough: 0.8, age: 0 }); for (let k = 1; k <= 16; k++) m.quad([0, J0 + k * FH - 0.02, 0.012], [L, J0 + k * FH - 0.02, 0.012], [L, J0 + k * FH + 0.02, 0.012], [0, J0 + k * FH + 0.02, 0.012]) }
    } else { curtain(m, 0, L, J0, n, s); top(m, 0, L, { ...s, vis: i === 0 ? s.sp : crown }) }
    if (!near) return void m.glass(0x26323c, 0.5, 0.7, 5, { joints: 2, rooms: ROOMS.lobby }).quad([0, g, -0.6], [L, g, -0.6], [L, J0, -0.6], [0, J0, -0.6], 0, 0, L / 1.5, 3)
    // ground floor: darker glass set back under a white ledge, a second white band over the entrance storey, columns in front
    const g0 = Math.max(g + 1, 24), [E0, E1] = ends(JPM, i, 1.2, L); m.push().move(E0, 0, 0); lobby(m, E1 - E0, g0, 33.4, -1.2, 40 + i); m.pop(); m.glass(0x33424f, 0.55, 0.5, 60 + i, { spandrel: 0.2 }).quad([E0, 33.4, -1.2], [E1, 33.4, -1.2], [E1, J0, -1.2], [E0, J0, -1.2], 0, 0, Math.round((E1 - E0) / 1.5), 1)
    m.look({ tex: TEX.granite_clad, col: 0x8b8a86, rough: 0.4 }).quad([E0, g - 4, -1.15], [E1, g - 4, -1.15], [E1, g0 + 0.35, -1.15], [E0, g0 + 0.35, -1.15])
    m.look({ col: 0xd6d6d0, rough: 0.55, age: 0.35 }); ledge(m, -0.5, L + 0.5, J0 - 0.42, 0.42, 0.5); ledge(m, -0.1, L + 0.1, 33.25, 0.4, 0.1)
    m.look({ tex: TEX.concrete, col: 0x9a9a96, rough: 0.7 }); for (let x = 0.6; x < L; x += (L - 1.2) / Math.max(1, Math.round((L - 1.2) / 8.4)) - 1e-4) if (i !== 7 || x < 20 || x > 30) m.bar([x, g - 4, -0.45], [x, J0 - 0.4, -0.45], 0.35, 0.35, 8)
    { const D = JPM_DOORS[i] ?? [], y = (x: number) => foot(ctx, [A[0] + (B[0] - A[0]) * x / L, A[1] + (B[1] - A[1]) * x / L]); uprights(m, E0, E1, g0, 33.3, -1.2, 1.5, [g0 + 3.35, 30.4], i === 7 ? [...D, 21, 23, 25, 27, 29] : D); for (const x of D) entrance(m, x, y(x), -1.2, 2.4) }
    if (i === 7) { // way down to the basements, white panels beside it, cafe sign over it
      const G = (x: number) => foot(ctx, [A[0] + (B[0] - A[0]) * x / L, A[1] + (B[1] - A[1]) * x / L]), y = G(25), h = y + 4.5; m.look({ col: 0x090b0e, rough: 0.95, age: 0 }).quad([20.4, y - 1, -1.05], [29.7, y - 1, -1.05], [29.7, h, -1.05], [20.4, h, -1.05]); m.look({ tex: TEX.acp_panel, col: 0xe7e8e4, rough: 0.5, age: 0.3 }).box(25.05, h, -0.6, 10.3, 1.5, 1, '').box(20, y - 1, -0.6, 0.8, h - y + 1, 1).box(30.1, y - 1, -0.6, 0.8, h - y + 1, 1); for (const x of [36, 46, 57, 68, 79]) { const q = G(x); m.box(x, q - 0.5, -0.9, 4.2, 33.2 - q + 0.5, 0.35, 'n') }
      m.look({ col: 0xdf7a22, rough: 0.5, glow: 0.7, age: 0.05 }).box(25, h + 0.3, -0.02, 5, 0.9, 0.12, 'n'); m.look({ col: 0xffffff, rough: 0.5, glow: 0.8, age: 0 }); letters(m, 'CAFE', 25, h + 0.48, 0.05, 0.55, 0.04, 0.2) }
  })
}
const jpmSlash: Piece = (m, _, near) => {
  on(m, JPM[0], JPM[1], L => {
    // The upper right part stands half a metre proud of the slash and is paler, with grey slab bands.
    const z = 0.45; curtain(m, 0, L + z, 56.8, 10, { ...jUp, clip: 58.8 }, z, 0, slash, x => JR - (x - 3) / 19.6 * (JR - 59) + 0.6); top(m, 0, L + z, { ...jUp, vis: 0x34586b }, z, slash)
    const a = slash(JR), b = slash(59); m.look({ col: 0x7d705f, rough: 0.7, age: 0.2 }).quad([b, 58.8, 0], [b, 58.8, z + 0.05], [a, JR, z + 0.05], [a, JR, 0]); m.look({ col: 0x18212b, rough: 0.7, age: 0 })
    m.quad([b - 0.6, 58.8, 0.09], [b, 58.8, 0.09], [a, JR, 0.09], [a - 0.6, JR, 0.09])
    m.box((b + L) / 2 + 0.2, 58.45, z / 2 + 0.05, L - b + 0.6, 0.4, z + 0.3, 'n'); m.quad([a, JR, 0], [a, JR, z], [L + z, JR, z], [L + z, JR, 0])
    m.look({ col: 0xffffff, rough: 0.4, glow: 1, age: 0 }); serif(m, 'JPMorgan Chase & Co.', 17.6, 97.55, z + 0.08, 1.6, 0.14, 20, true)
    // one top-hung sash a storey, two bays wide above the ledge, three below. Frame 154 of 2020 shows three of them open, the photo of 2023 none: drawn shut, only the joint round them shows
    if (near) { m.look({ col: 0x1b2a3c, rough: 0.6, age: 0 }); for (let k = 0; k < 15; k++) { const y = J0 + 1.85 + k * FH, up = y > 59, x = L - (up ? 6.9 : 8), w = up ? 2.08 : 3.12, Z = (up ? z : 0) + 0.05; for (const [a, b, c, d] of [[x, y, w, 0.04], [x, y + 1.96, w, 0.04], [x, y, 0.04, 2], [x + w - 0.04, y, 0.04, 2]]) m.quad([a, b, Z], [a + c, b, Z], [a + c, b + d, Z], [a, b + d, Z]) } }
    m.look({ col: 0x8d8475, rough: 0.6, age: 0.2 }).box(L + z - 0.02, 58.8, z - 0.04, 0.14, JR - 58.8, 0.14, 'b').box(L, J0, -0.03, 0.12, 58.5 - J0, 0.12, 'b')
  })
}
const jpmTop: Piece = m => {
  on(m, JPM[1], JPM[2], L => { const z = 0.45; curtain(m, -z, L, 56.8, 10, { ...jNW, clip: 58.8 }, z); top(m, -z, L, { ...jNW, vis: crown }, z); m.look({ col: 0x9aa3aa, rough: 0.5, age: 0.2 }).box(L / 2 - 0.1, 58.45, z / 2 + 0.05, L + 0.5, 0.4, z + 0.3, 'n').quad([L, 58.8, z], [L, 58.8, 0], [L, JR, 0], [L, JR, z]).quad([-z, JR, z], [L, JR, z], [L, JR, 0], [-z, JR, 0]) })
  on(m, JPM_S, JPM[0], L => { m.look({ col: 0xffffff, rough: 0.4, glow: 1, age: 0 }); serif(m, 'JPMorgan Chase & Co.', L - 11, 97.55, 0.08, 1.6, 0.14, 19.3, true) })
}
/** The upper storeys on the lane, a piece of their own because of their many parts. */
const jpmLane: Piece = m => on(m, JPM_S, JPM[0], L => lane5(m, L))
export const jpm: readonly Piece[] = [jpmLane, ...JPM.map((_, i) => jpmSide(i)), jpmSlash, jpmTop]
/** Tenant boards on the grey spine, top to bottom, as read in April 2026 (dossier, chapter 3). Plain letters, no logos. guess: height of each board, all 1.4 to 1.8 m, and that the stack begins where it did in 2020. */
interface Board { bg: number; h: number; draw(m: Mesher, x: number, y: number, z: number, h: number): void }
const ink = (m: Mesher, col: number, glow = 0.35) => m.look({ col, rough: 0.6, glow, age: 0 })
/** Lines of text one over the other, each [words, colour, height], none wider than `w`. */
const say = (lines: [string, number, number][], w = 6.2) => (m: Mesher, x: number, y: number, z: number, h: number) => {
  const q = lines.map(([t, , lh]) => Math.min(lh, lh * w / wordsWidth(t, lh))), gap = (h - q.reduce((a, b) => a + b, 0)) / (lines.length + 1); let v = y + h
  lines.forEach(([t, col], i) => { v -= gap + q[i]; ink(m, col); words(m, t, x, v, z + 0.04, q[i], { mid: true }) /* 20 m and more above the road: fronts only */ })
}
const roman = (t: string, col: number, lh: number, dx = 0) => (m: Mesher, x: number, y: number, z: number, h: number) => { ink(m, col); serif(m, t, x + dx, y + (h - lh) / 2, z, lh, 0.04, 0, true) }
const PLATE = 0xf2f1ec, NAVY = 0x27457f
const BOARDS: Board[] = [{ bg: PLATE, h: 1.7, draw: say([['AMD', 0x232326, 0.95]]) }, { bg: PLATE, h: 1.8, draw: say([['Lloyds', 0x1d3a2c, 0.62], ['Technology Centre', 0x1d3a2c, 0.44]]) }, { bg: PLATE, h: 1.6, draw: say([['Silicon Labs', 0x2b2b30, 0.74]]) },
  { bg: NAVY, h: 1.6, draw: say([['MathWorks', 0xf6f6f2, 0.78]]) }, { bg: PLATE, h: 1.6, draw: say([['Blue Yonder', 0x1f7fc4, 0.76]]) }, { bg: PLATE, h: 1.5, draw: say([['pwc', 0x35302e, 0.8]]) },
  { bg: 0x2a4478, h: 1.4, draw: roman('The Executive Centre', 0xf4f2ea, 0.5) }, { bg: PLATE, h: 1.7, draw: say([['OTIS', 0x2a2558, 1.05]]) }, { bg: 0x2b4fa3, h: 1.5, draw: say([['CHUBB', 0xf8f8f4, 0.82]]) }, { bg: PLATE, h: 1.7, draw: say([['TJX', 0xc3242b, 1]]) }]
/** Right edge of the grey spine on the front: two sequences of photos taken from opposite sides give 22 and 25 m; the 26 counted columns to its right fix it. */
const SR = 23.2
const ON = 16
const octSide = (i: number): Piece => (m, ctx, near) => {
  const n = ON, par = [O0 + n * FH, OR], A = OCT[i]; on(m, A, OCT[(i + 1) % 8], L => {
    const B = OCT[(i + 1) % 8], g = Math.min(foot(ctx, A), foot(ctx, B)) - 1, s = [oNE, oNW, oIn, oIn, oIn, oIn, oIn, oSE][i]
    if (i === 0) { curtain(m, 0, 14.5, O0, n, { ...oNE, bay: 14.5 / 14 }); rows(m, 0, 14.5, par, oNE); curtain(m, SR, L, O0, n, { ...oNE, seed: 26 }); rows(m, SR, L, par, oNE) }
    else if (i === 7) { curtain(m, 0, L, O0, n - 2, s); curtain(m, 0, L, O0 + (n - 2) * FH, 2, { ...oNE, vis: 0x1f465b, sp: crown, seed: 27 }); rows(m, 0, L, par, { ...oNE, vis: crown }) }
    else if (i === 2) { // south-west end, metres from the west corner (pictures 01 and 02): white wall with a strip of small windows and two dark strips of different height between two parts of glass
      const a = 5.5, b = 40; for (const [p, q] of [[0, a], [b, L]]) { curtain(m, p, q, O0, n, s); rows(m, p, q, par, { ...s, vis: s.sp }) } panels(m, a, b, O0, OR + 0.2, [[19.2, 23.1, 91.6], [28.3, 33.3, 93.6]], 0xe4e5e2, 0.3); m.look({ tex: TEX.acp_panel, col: 0xe4e5e2, rough: 0.55, age: 0.25 }).box((a + b) / 2, OR + 0.2, -0.15, b - a, 0.95, 1.1, 'b') // stands about a metre over the glass (26)
      if (near) { for (let k = 0; k < 14; k++) { m.look({ tex: TEX.shutter, col: 0x7d8488, rough: 0.6 }).quad([10.8, O0 + k * FH + 1.15, 0.42], [14.8, O0 + k * FH + 1.15, 0.42], [14.8, O0 + k * FH + 3.05, 0.42], [10.8, O0 + k * FH + 3.05, 0.42]); m.look({ col: 0xb3b6b6, rough: 0.6, age: 0.2 }).box(12.8, O0 + k * FH + 1, 0.47, 4.3, 0.14, 0.14, 'n') } dashes(m, 44.9, O0, 14) } }
    else if (i !== 1) { curtain(m, 0, L, O0, n, s); rows(m, 0, L, par, { ...s, vis: s.sp }) } // the north-west wall: west.ts
    if (!near) { m.glass(0x26323c, 0.5, 0.7, 5, { joints: 2, rooms: ROOMS.lobby }).quad([0, g, -0.6], [L, g, -0.6], [L, O0, -0.6], [0, O0, -0.6], 0, 0, L / 1.5, 3); return }
    const g0 = Math.max(g + 1, 21), d = -1.1, [E0, E1] = ends(OCT, i, 1.1, L), spans: [number, number][] = i === 0 ? [[E0, 14.6], [SR, E1]] : [[E0, E1]]
    for (const [a, b] of spans) {
      const k = Math.round((b - a) / 1.03), q = (y0: number, y1: number, z: number, v: number) => m.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], 0, 0, k, v)
      m.glass(0x3b4c5c, 0.6, 0.5, 70 + i, { spandrel: 0.22 }); q(33.95, O0 - 0.2, d, 1); m.glass(0x42525c, 0.45, 0.8, 50 + i, { rooms: i === 0 || i === 1 ? ROOMS.lobby : ROOMS.shop, spandrel: 0.15, joints: 2 })
      m.quad([a, g0, d], [b, g0, d], [b, 33.8, d], [a, 33.8, d], 0, 0, Math.round((b - a) / 1.5), Math.max(1, Math.round((33.8 - g0) / 4)))
      m.look({ tex: TEX.granite_clad, col: 0x77756f, rough: 0.4 }).quad([a, g - 4, d + 0.04], [b, g - 4, d + 0.04], [b, g0 + 0.3, d + 0.04], [a, g0 + 0.3, d + 0.04])
      m.look({ col: 0xdcdbd4, rough: 0.5, age: 0.35 }).box((a + b) / 2, O0 - 0.42, -0.35, b - a + (i === 0 ? 0 : 1), 0.42, 1.7, 'n'); m.box((a + b) / 2, 33.75, -0.75, b - a, 0.32, 0.8, 'n')
    }
    { const D = OCT_DOORS[i] ?? [], y = (x: number) => foot(ctx, [A[0] + (B[0] - A[0]) * x / L, A[1] + (B[1] - A[1]) * x / L]); for (const [a, b] of spans) uprights(m, a, b, g0, 33.75, d, 1.5, [g0 + 3.35, 30.6], D); for (const x of D) entrance(m, x, y(x), d, i === 7 ? 1.6 : 2.4) }
    m.look({ tex: TEX.concrete, col: 0x98999a, rough: 0.7 }); if (i > 1) for (let x = 0.6; x < L; x += (L - 1.2) / Math.max(1, Math.round((L - 1.2) / 8.4)) - 1e-4) m.bar([x, g - 4, -0.4], [x, O0 - 0.4, -0.4], 0.35, 0.35, 8)
  })
}
/** Lower edges of the boards. */
const SPM = (15.36 + SR) / 2, BY: readonly number[] = BOARDS.reduce<number[]>((o, b) => { o.push((o.length ? o[o.length - 1] : 67.2) - (b.h + 0.18)); return o }, [])
const boards = (from: number, to: number): Piece => (m, _, near) => { if (near) on(m, OCT[0], OCT[1], () => { for (let i = from; i < to; i++) { const b = BOARDS[i], y = BY[i]; m.look({ col: b.bg, rough: 0.6, glow: 0.35, age: 0.15 }).box(SPM, y, 0.2, 7, b.h, 0.24, 'n'); b.draw(m, SPM, y, 0.33, b.h) } }) }
const spine: Piece = (m, ctx, near) => {
  const n = ON; on(m, OCT[0], OCT[1], L => {
    const g = Math.min(foot(ctx, OCT[0]), foot(ctx, OCT[1])) - 4
    // white fin with a dark gap and one bracket a storey, then the grey metal spine; both run down to the ground
    m.look({ col: 0x20262c, rough: 0.6, age: 0 }).quad([14.4, g, 0.02], [14.75, g, 0.02], [14.75, OR, 0.02], [14.4, OR, 0.02])
    m.look({ col: 0xe9e2cf, rough: 0.65, age: 0.3 }).box(15.05, g, 0, 0.62, OR + 0.4 - g, 0.95); const M = SPM, W = SR - 15.36
    m.look({ tex: TEX.acp_panel, col: 0x7a7571, rough: 0.68, age: 0.3 }).box(M, g, -0.42, W, OR + 0.4 - g, 1.0)
    if (near) {
// upright panels, seven across and two a storey, with pale open joints; a white edge on the right (frame 159)
      m.look({ col: 0xa7a29c, rough: 0.7, age: 0 }); for (let y = O0 - 4 * FH; y < OR; y += FH / 2) m.quad([15.36, y, 0.09], [SR, y, 0.09], [SR, y + 0.022, 0.09], [15.36, y + 0.022, 0.09]); for (let k = 1; k < 7; k++) { const x = 15.36 + k * W / 7; m.quad([x, g + 4, 0.09], [x + 0.022, g + 4, 0.09], [x + 0.022, OR, 0.09], [x, OR, 0.09]) }
      m.look({ col: 0xe6e4dc, rough: 0.6, age: 0.2 }).box(SR + 0.02, g + 4, 0.02, 0.07, OR - g - 4, 0.2)
      m.look({ col: 0xe4e0d4, rough: 0.6 }); for (let k = 0; k <= n; k++) m.box(14.62, O0 + k * FH - 0.6, 0.2, 0.3, 0.22, 0.4)
      for (let k = 0; k < 15; k++) vent(m, SR + 0.05, 42.5 + k * FH, 0.92, 1.15, 0)
    } else { m.look({ col: 0xd9dcdc, rough: 0.5, glow: 0.3 }).box(19.3, 49.3, 0.2, 7, 17.9, 0.2, 'n') }
    void L
  })
}
const squares: Piece = (m, _, near) => { if (near) on(m, OCT[0], OCT[1], () => {
      // two square boards over the stack (April 2026): the campus at the very top, the owner with four rising bars five storeys lower
      const x = SPM - 1.9, z = 0.33; m.look({ col: PLATE, rough: 0.6, glow: 0.3, age: 0.15 }).box(x, 83, 0.2, 3, 3, 0.24, 'n').box(x, 97.6, 0.2, 3, 3, 0.24, 'n')
      say([['KNOWLEDGE', 0x3a3d42, 0.5], ['CITY', 0x3a3d42, 0.5]], 2.6)(m, x, 97.9, z, 2.4); say([['SATTVA', 0x3a3d42, 0.55]], 2.5)(m, x, 83.2, z, 1)
      const c = [0x2b6fc2, 0x46a84a, 0xe98a22, 0xd4392e]; c.forEach((col, i) => { ink(m, col); m.box(x - 0.66 + i * 0.44, 84.35, z, 0.32, 0.4 + i * 0.3, 0.04, 'n') })
}) }
const octTop: Piece = (m, _, near) => {
  on(m, OCT[7], OCT[0], L => {
    const cx = L - 5.4, y = 97.1, h = 1.5; m.look({ col: 0xffffff, rough: 0.4, glow: 1, age: 0 }); if (near) letters(m, 'SATTVA', cx, y, 0.12, h, 0.16, 0.2); else m.box(cx, y + 0.3, 0.1, 7.2, 1, 0.1, 'n')
    const c = [0x2b6fc2, 0x46a84a, 0xe98a22, 0xd4392e]; c.forEach((col, i) => m.look({ col, rough: 0.4, glow: 0.8, age: 0 }).box(cx - 0.95 + i * 0.6, y + h + 0.35, 0.2, 0.46, 0.6 + i * 0.52, 0.16, 'n'))
  })
}
export const octave: readonly Piece[] = [...OCT.map((_, i) => octSide(i)), spine, boards(0, 2), boards(2, 5), boards(5, 7), boards(7, 10), squares, octTop]
/** Window-cleaning arms, folded over the parapet. */
export const plants: Piece = (m, _, near) => { if (!near) return
  for (const [A, B, x, y] of [[OCT[1], OCT[2], 30, OR], [JPM_S, JPM[0], 96, JR]] as const) on(m, A, B, () => { m.look({ col: 0xd8d4c4, rough: 0.5 }).box(x, y - 3.4, -4.5, 2.2, 4.3, 2.2); m.bar([x, y + 0.9, -4.5], [x, y + 3, -4.5], 0.25, 0.25, 8); m.look({ col: 0xc9a23a, rough: 0.5 }).bar([x, y + 2.8, -4.5], [x + 5.5, y + 3.6, -1.5], 0.16, 0.12, 6) })
}
/** Shop signs over the ground floor along the lane and the court; names and rough places (+-30 m) from the dossier, boards plain. */
const SHOPS: [readonly P[], number, number, string, number, number][] = [[OCT, 5, 104, 'WHISKY SAMBA', 0x2a2320, 0xf0c05a], [OCT, 5, 84, 'TOSCANO', 0x6e1f1f, 0xffffff], [OCT, 5, 64, 'CREAM CENTRE', 0xf1ead8, 0xa8322a], [OCT, 5, 40, 'THE QUORUM', 0x1b1d20, 0xe9e2cf], [OCT, 5, 18, 'DISTRICT150', 0x23404a, 0xffffff], [JPM, 3, 70, 'THIRD WAVE COFFEE', 0x20352c, 0xf3efe4], [JPM, 3, 46, 'ATM', 0x1c4d8c, 0xffffff], [AMEN, 0, 8, 'UNDERDOGGS', 0x161616, 0xf0c419], [AMEN, 0, 30, 'HARD ROCK CAFE', 0x1a1412, 0xf2b632], [AMEN, 1, 48, 'MONASTERY', 0x2c1f2e, 0xf0e0c0]]
const signs = (from: number, to: number): Piece => (m, ctx) => {
  for (const [p, i, x, t, bg, fg] of SHOPS.slice(from, to)) { const A = p[i], B = p[(i + 1) % p.length]; on(m, A, B, L => { const u = Math.min(x, L - 5), k = u / L, g = ctx.ground.base(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k), h = 0.55, w = Math.max(4, textWidth(t, h) + 1); m.look({ col: bg, rough: 0.5, glow: 0.12, age: 0.1 }).box(u, g + 3.5, 0.15, w, 1.0, 0.25, 'n'); m.look({ col: fg, glow: 0.9, rough: 0.5, age: 0 }); letters(m, t, u, g + 3.72, 0.28, h, 0.05, 0.17); m.look({ col: bg, rough: 0.8 }).quad([u - w / 2, g + 3.35, 1.5], [u + w / 2, g + 3.35, 1.5], [u + w / 2, g + 3.5, 0.1], [u - w / 2, g + 3.5, 0.1]) }) }
}
export const shops: readonly Piece[] = [signs(0, 4), signs(4, 7), signs(7, 10)]
