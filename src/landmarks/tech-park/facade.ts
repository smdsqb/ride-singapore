import { PANE } from '../../core/glass'
import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { front, H0, L, on, RING, rnd, W, Y } from './frame'
/**
 * The glass above the foot. Heights h over the road were read off two frontal views and agree with the photo of 2023 to 0.3 m:
 * twelve sill lines 4.03 m apart, 2.3 m of clear glass over each, a slab panel of 1.7 m between; smooth boxes in black frames, 0.95 m deep
 * (five widths of their uprights in the photo agree to 0.1 m), before a wall whose panes are laid in running bond with a dark upright slot every third joint. Terraces two storeys high cut the corners.
 */
export const S0 = 11.9, FH = 4.03, VIS = 2.3, FOOT = 10.3, TOP = 62.8, REC = -0.2
const BLACK = 0x1e2228, FRAME = 0x2b2c2d, BEIGE = 0x84827a, LINE = 0x5f6467, LINE_B = 0x2c4a68, sill = (k: number) => S0 + k * FH
export interface Box { x0: number; x1: number; h0: number; h1: number; /** black upright at the left or right end */ l?: boolean; r?: boolean; /** bands below and above */ bot?: boolean; top?: boolean; /** the band runs past the corner by a metre */ ol?: number; or?: number; /** height of the bands */ t?: number; /** colour of the joints */ line?: number; /** how far the frame stands before the glass */ f?: number }
interface Skin { vis: number; sp: number; mir: number; bay: number; lit: number; seed: number }
let near = true
export const detail = (b: boolean) => { near = b }
type Hole = readonly [x0: number, x1: number, h0: number, h1: number]
/** How much of a storey is lit at full office hours: 1 all, 0.55 some rooms, 0 none. The glass thins this out towards the night with its own number per storey, so that at 20 h about two
 * storeys in five are lit from end to end and three are dark, near the count by eye on two night photos of glass towers in this quarter (HCLTech and the blue Sattva tower, 41 storeys:
 * 17 lit, 13 in part or dim, 11 dark). guess: which storeys. Three times in four the faces of a building agree, because an open floor shines out on every side. */
const evening = (seed: number, k: number) => { const r = rnd(rnd(k * 3.7 + seed * 1.9) < 0.25 ? k * 5.9 + seed * 2.3 : k * 8.3 + 77); return r < 0.55 ? 1 : r < 0.85 ? 0.55 : 0 }
/** The panes are not alike: by day some groups look black, some teal (aerial pictures 07 and 26). guess: which ones. */
const tone = (c: number, r: number) => { const [f, t] = r < 0.42 ? [0.78, 0] : r < 0.74 ? [1, 0] : r < 0.92 ? [1.04, 0.14] : [1.06, 0.28], k = (v: number, w: number) => Math.max(0, Math.min(255, Math.round((v + (w - v) * t) * f))); return k(c >> 16 & 255, 0x22) << 16 | k(c >> 8 & 255, 0x5e) << 8 | k(c & 255, 0x68) }
/** Panes of one storey between x0 and x1: groups of five with a pale interior, a dark one between, as the photos show; `ph` shifts the joints. */
function storey(m: Mesher, x0: number, x1: number, a: number, b: number, k: number, z: number, s: Skin, ph: number) {
  const v = (h: number) => (h - S0) / FH + 1, u = (x: number) => x / s.bay + ph + 200, q = (xa: number, xb: number, ha: number, hb: number) => { if (hb > ha + 0.03 && xb > xa + 0.02) m.quad([xa, Y(ha), z], [xb, Y(ha), z], [xb, Y(hb), z], [xa, Y(hb), z], u(xa), v(ha), u(xb), v(hb)) }
  const c0 = Math.max(a, sill(k)), c1 = Math.min(b, sill(k) + VIS)
  m.glass(s.sp, Math.min(0.95, s.mir + 0.06), 0, s.seed, { spandrel: 0, rooms: ROOMS.dark, joints: 1 }); q(x0, x1, Math.max(a, sill(k) + VIS), Math.min(b, sill(k + 1))); if (c1 < c0 + 0.03) return
  const M = 6 * s.bay, i0 = Math.floor(x0 / M), i1 = Math.floor((x1 - 0.01) / M)
  for (let i = i0; i <= i1; i++) q(Math.max(x0, (i + 5) * M - 4 * M - s.bay), Math.min(x1, (i + 1) * M), c0, c1)
  const lit = evening(s.seed, k), open = lit === 1 ? 1 : lit ? 0.4 : 0.1
  for (const on of [0, 1]) for (let i = i0; i <= i1; i++) if ((rnd(i * 3.1 + k * 7.7 + s.seed) < open ? 1 : 0) === on) { const r = rnd(i * 1.7 + k * 4.3 + s.seed * 0.9); if (on) m.glass(tone(s.vis, r), s.mir, lit, s.seed, { spandrel: 0.02, joints: 1 }); else m.glass(tone(s.vis, r * 0.8), s.mir, 0, s.seed + 9, { spandrel: 0.02, joints: 1, rooms: ROOMS.dark }); q(Math.max(x0, i * M), Math.min(x1, (i + 1) * M - s.bay), c0, c1) }
}
/** Glass between two heights over all storeys it touches. */
function panes(m: Mesher, x0: number, x1: number, a: number, b: number, z: number, s: Skin, bond: boolean) {
  if (!near) { m.glass(s.vis, s.mir, s.lit * 0.6, s.seed, { spandrel: 0.43, joints: 1 }); m.quad([x0, Y(a), z], [x1, Y(a), z], [x1, Y(b), z], [x0, Y(b), z], x0 / s.bay, (a - S0) / FH + 1, x1 / s.bay, (b - S0) / FH + 1); return }
  for (let k = Math.floor((a - S0) / FH); sill(k) < b - 0.03; k++) storey(m, x0, x1, a, b, k, z, s, bond && k & 1 ? 0.5 : 0)
}
/** The same uprights with a depth of `d`, front and both cheeks. */
const caps = (m: Mesher, x0: number, x1: number, a: number, b: number, z: number, step: number, d: number, off = 0, w = 0.06) => { for (let i = Math.ceil((x0 - off) / step + 0.02); i * step + off < x1 - 0.05; i++) m.box(i * step + off, Y(a), z + d / 2, w, b - a, d, 'nbt') }
const bars = (m: Mesher, x0: number, x1: number, a: number, b: number, z: number, step: number, off = 0, w = 0.055) => { for (let i = Math.ceil((x0 - off) / step + 0.02); i * step + off < x1 - 0.05; i++) { const x = i * step + off; m.quad([x - w / 2, Y(a), z], [x + w / 2, Y(a), z], [x + w / 2, Y(b), z], [x - w / 2, Y(b), z]) } }
const level = (m: Mesher, x0: number, x1: number, h: number, z: number, w = 0.05) => m.quad([x0, Y(h) - w / 2, z], [x1, Y(h) - w / 2, z], [x1, Y(h) + w / 2, z], [x0, Y(h) + w / 2, z])
/** Smooth glass in a black frame. */
export function box(m: Mesher, b: Box, s: Skin) {
  const { x0, x1, h0, h1 } = b, ol = b.ol ?? 0, or = b.or ?? 0; panes(m, x0, x1, h0, h1, 0, s, false)
  if (near) { m.look({ col: b.line ?? LINE, rough: 0.6, age: 0.1 }); if (s === sw) caps(m, x0, x1, h0, h1, 0, s.bay, 0.09); else bars(m, x0, x1, h0, h1, 0.03, s.bay); for (let k = Math.ceil((h0 - S0) / FH); sill(k) < h1; k++) { level(m, x0, x1, sill(k), 0.028); if (sill(k) + VIS < h1) level(m, x0, x1, sill(k) + VIS, 0.028) } }
  const f = b.f ?? 0.95, d = f - REC, zc = (f + REC) / 2, band = (y: number, h: number, skip: string) => m.box((x0 - ol + x1 + or) / 2, Y(y), zc, x1 - x0 + ol + or, h, d, near ? skip : 'nb')
  m.look({ col: BLACK, rough: 0.55, age: 0.15 }); const t = b.t ?? 0.7, xa = x0 - ol, xb = x1 + or; if (b.bot) band(h0 - 0.12, t, 'nt'); if (b.top) band(h1 + 0.08 - t, t, 'nt')
  // from above the ledges are pale: bare dusty sheet on top (aerial pictures 07 and 26), with a thin pale lip that shows from the road
  if (b.bot || b.top) { m.look({ col: 0x8a8984, rough: 0.7, age: 0.4 }); for (const y of [...(b.bot ? [Y(h0 - 0.12) + t] : []), ...(b.top ? [Y(h1 + 0.08)] : [])]) { m.quad([xa, y, f], [xb, y, f], [xb, y, REC], [xa, y, REC]); if (near) m.quad([xa, y - 0.07, f + 0.004], [xb, y - 0.07, f + 0.004], [xb, y, f + 0.004], [xa, y, f + 0.004]) } }
  m.look({ col: FRAME, rough: 0.55, age: 0.15 }); const ha = b.bot ? h0 - 0.12 + t : h0, hb = b.top ? h1 + 0.08 - t : h1 /* between the black bands, not inside them */; if (b.l) m.box(x0 + 0.46, Y(ha), zc, 0.95, hb - ha, d, 'nbt'); if (b.r) m.box(x1 - 0.46, Y(ha), zc, 0.95, hb - ha, d, 'nbt')
}
/** The wall behind: rows shifted by half a pane against each other, a dark upright slot with pale edges at every `n`th joint. */
export function bond(m: Mesher, x0: number, x1: number, a: number, b: number, s: Skin, n = 3, slots = true, z = REC, line = LINE, edge = true) {
  panes(m, x0, x1, a, b, z, s, true); if (!near) return
  m.look({ col: line, rough: 0.6, age: 0.1 }); const P = n * s.bay
  for (let k = Math.floor((a - S0) / FH); sill(k) < b - 0.03; k++) {
    const ya = Math.max(a, sill(k)), yb = Math.min(b, sill(k + 1)), odd = k & 1; bars(m, x0, x1, ya, yb, z + 0.03, s.bay, odd ? s.bay / 2 : 0, 0.045); if (sill(k) > a) level(m, x0, x1, sill(k), z + 0.03, 0.07); if (!slots) continue
    const off = odd ? P / 2 : 0; if (edge) { m.look({ col: BEIGE, rough: 0.6, age: 0.1 }); for (const e of [-0.17, 0.17]) s === sw ? caps(m, x0, x1, ya, yb, z, P, 0.17, off + e, 0.07) : bars(m, x0, x1, ya, yb, z + 0.09, P, off + e, 0.08) } m.look({ col: 0x20262e, rough: 0.7, age: 0 }); bars(m, x0, x1, ya, yb, z + 0.08, P, off, 0.26); m.look({ col: line, rough: 0.6, age: 0.1 })
  }
}
/** Recess two storeys high round a corner: dark louvred wall `d` behind the glass line, soffit, floor with a pale edge. x runs along the wall; `ca`, `cb` cut the ends back where the recess goes on round the corner. */
export function terrace(m: Mesher, x0: number, x1: number, h0: number, h1: number, d: number, ca: number, cb: number) {
  const a = x0 + ca, b = x1 - cb; m.look({ col: 0x4a484a, rough: 0.8, age: 0.3 }).quad([a, Y(h0), -d], [b, Y(h0), -d], [b, Y(h1), -d], [a, Y(h1), -d]); if (!ca) m.quad([a, Y(h0), 0], [a, Y(h0), -d], [a, Y(h1), -d], [a, Y(h1), 0]); if (!cb) m.quad([b, Y(h0), -d], [b, Y(h0), 0], [b, Y(h1), 0], [b, Y(h1), -d])
  if (near) m.look({ tex: PATTERN.bars, pitch: 0.3, fill: 0.5, col: 0x5f5d60, rough: 0.7 }, BUCKET.CUT).quad([a, Y(h0), -d + 0.12], [b, Y(h0), -d + 0.12], [b, Y(h1), -d + 0.12], [a, Y(h1), -d + 0.12])
  m.look({ col: 0x2f2d31, rough: 0.8 }).quad([a, Y(h1), -d], [b, Y(h1), -d], [x1, Y(h1), 0], [x0, Y(h1), 0]); m.look({ tex: TEX.footpath_tile, col: 0x86837e, rough: 0.8 }).quad([x0, Y(h0), 0], [x1, Y(h0), 0], [b, Y(h0), -d], [a, Y(h0), -d])
  if (near) { m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.22, col: 0x3a3d40, rough: 0.5 }, BUCKET.CUT).quad([x0, Y(h0) + 0.24, 0.32], [x1, Y(h0) + 0.24, 0.32], [x1, Y(h0) + 1.25, 0.32], [x0, Y(h0) + 1.25, 0.32]); m.look({ col: 0x4a4d50, rough: 0.45, metal: 0.4 }).box((x0 + x1) / 2, Y(h0) + 1.24, 0.32, x1 - x0, 0.06, 0.09, 'ew') }
  m.look({ col: 0x8f8b8c, rough: 0.7 }).box((x0 + x1) / 2, Y(h0) - 0.32, 0.1, x1 - x0 + (ca || cb ? 0.6 : 0), 0.55, 0.9, near ? 'nb' : 'nbt')
}
const column = (m: Mesher, x: number, z: number, h0: number, h1: number) => m.look({ tex: TEX.concrete, col: 0x7f7a7c, rough: 0.75 }).box(x, Y(h0), z, 1.2, h1 - h0, 1.2, 'bt')
/** Open top-hung pane: the dark gap, dark cheeks and the pane swung out. About sixty stood open in July 2023. */
export function vent(m: Mesher, x: number, h: number, w: number, z: number) {
  const b = Y(h), t = b + 1.9, o = z + 0.62, d = z + 0.05, X1 = x + w; m.look({ col: 0x10161d, rough: 0.8, age: 0 }).quad([x, b, d], [X1, b, d], [X1, t, d], [x, t, d]).quad([X1, b + 0.12, o], [x, b + 0.12, o], [x, t, d], [X1, t, d]).quad([X1, b + 0.12, o], [X1, b, d], [X1, t, d], [X1, t, d]).quad([x, b, d], [x, b + 0.12, o], [x, t, d], [x, t, d])
  m.glass(0x24495c, 0.6, 0, 3, { spandrel: 0, rooms: ROOMS.dark, joints: 0 }).quad([x, b + 0.12, o + 0.01], [X1, b + 0.12, o + 0.01], [X1, t, d + 0.03], [x, t, d + 0.03])
  m.look({ col: 0xb8b6ae, rough: 0.6, age: 0.1 }).quad([x, b + 0.08, o + 0.012], [X1, b + 0.08, o + 0.012], [X1, b + 0.16, o + 0.012], [x, b + 0.16, o + 0.012])
}
/** Dark navy to petrol: the family's glass (docs/research/glass.md), slab panels a shade darker, as in the aerial pictures and the photo of August 2023. */
const [PET, MIR] = PANE.petrol, SLAB = 0x173445, sw: Skin = { vis: PET, sp: SLAB, mir: MIR, bay: 1.62, lit: 0.8, seed: 31 }, se: Skin = { ...sw, bay: 1.3, seed: 41 }, nw: Skin = { ...sw, bay: 1.3, seed: 51 }, ne: Skin = { ...sw, seed: 61 }
const x = (u: number) => L - u, TU = 21.5, TN = 163.2, SH0 = 20.8, SH1 = 28.7, /** depth of the corner recesses; guess: seen dark and shallow, 2 to 4 m */ TD = 3
export const TERR = [[24.4, 30], [40.6, 45.9]] as const
/** Road front, left (north-west) to right (south-east), counted and measured. */
const FRONT: Box[] = [
  { x0: x(55.3), x1: L, h0: 45.9, h1: TOP, l: true, bot: true, top: true, or: 0.5 }, { x0: x(146.9), x1: x(68.9), h0: 45.8, h1: TOP, l: true, r: true, bot: true, top: true },
  { x0: x(84.6), x1: L, h0: 30, h1: 40.4, l: true, bot: true, top: true, or: 0.5 }, { x0: 0, x1: x(94.3), h0: 30, h1: 40.4, r: true, bot: true, top: true, ol: 0.5 },
  { x0: 0, x1: x(33.8), h0: FOOT, h1: 24.3, r: true, top: true, ol: 0.5 }]
const south = (m: Mesher, f: () => void) => on(m, RING[0], RING[3], f), north = (m: Mesher, f: () => void) => on(m, RING[2], RING[1], f), rear = (m: Mesher, f: () => void) => on(m, RING[3], RING[2], f)
export const boxesA = (m: Mesher) => front(m, () => { for (const b of FRONT.slice(0, 2)) box(m, b, sw) })
export const boxesB = (m: Mesher) => front(m, () => { for (const b of FRONT.slice(2)) box(m, b, sw) })
export const bondA = (m: Mesher) => front(m, () => { bond(m, x(TN), x(TU), 24.3, 30.5, sw); bond(m, x(TN), x(TU), 40.4, 46.3, sw) })
export const bondB = (m: Mesher) => front(m, () => {
  bond(m, x(94.8), x(84.1), 30, 40.4, sw); bond(m, x(69.4), x(54.8), 46.3, TOP - 0.1, sw); bond(m, 0, x(146.4), 45.9, TOP - 0.6, sw); bond(m, x(34.3), L, FOOT, 24.3, sw)
  // expansion joint through the whole front, and the pale edge along the top of the recessed parts
  m.look({ col: 0x8f8c82, rough: 0.6 }); if (near) m.box(x(85.2), Y(FOOT), 0.02, 0.22, TOP - FOOT, 0.1, 'nbt'); m.look({ col: 0x3a4046, rough: 0.6 }); for (const [a, b] of [[69.4, 54.8], [L, 146.4]]) m.box((x(a) + x(b)) / 2, Y(TOP) - 0.75, REC, x(b) - x(a), 0.25, 0.3, 'nb')
})
export const terraces = (m: Mesher) => {
  front(m, () => { for (const [a, b] of TERR) { terrace(m, x(TU), L, a, b, TD, 0, TD); terrace(m, 0, x(TN), a, b, TD, TD, 0); for (const u of [0.9, 15.3, 170.4, L - 0.9]) column(m, x(u), -0.85, a, b) } })
  south(m, () => { for (const [a, b] of TERR) { terrace(m, 0, SH0, a, b, TD, TD, 0); column(m, 11.9, -0.85, a, b); m.box(SH0 - 0.2, Y(a), -0.1, 0.45, b - a, 0.5, 'nbt') } })
  north(m, () => { for (const [a, b] of TERR) { terrace(m, W - SH0, W, a, b, TD, 0, TD); column(m, W - 11.9, -0.85, a, b); m.box(W - SH0 + 0.2, Y(a), -0.1, 0.45, b - a, 0.5, 'nbt') } })
}
/** Louvred shaft in the middle of both ends: close upright fins, dark. */
function shaft(m: Mesher, x0: number, x1: number, col: number, dark: number) {
  m.look({ col: dark, rough: 0.8, age: 0.2 }); const z = -0.45, y0 = Y(-1); m.quad([x0, y0, z], [x1, y0, z], [x1, Y(TOP + 0.3), z], [x0, Y(TOP + 0.3), z])
  if (near) m.look({ tex: PATTERN.bars, pitch: 0.36, fill: 0.55, col, rough: 0.65 }, BUCKET.CUT).quad([x0, y0, z + 0.3], [x1, y0, z + 0.3], [x1, Y(TOP), z + 0.3], [x0, Y(TOP), z + 0.3])
  m.look({ col: 0x4a484e, rough: 0.6 }); for (const q of [x0, x1]) m.box(q, y0, -0.2, 0.3, Y(TOP + 0.3) - y0, 0.6, 'nb'); m.look({ col: BLACK, rough: 0.55 }).box((x0 + x1) / 2, Y(TOP) - 0.24, 0, x1 - x0, 0.32, 1, 'n')
}
export const endSE = (m: Mesher) => {
  south(m, () => {
    const e = { t: 0.34, f: 0.5, line: LINE_B, bot: true, top: true }; box(m, { ...e, x0: 0, x1: SH0, h0: 45.9, h1: TOP, ol: 0.5 }, se); box(m, { ...e, x0: 0, x1: SH0, h0: 30, h1: 40.4, ol: 0.5 }, se); box(m, { ...e, x0: 0, x1: SH0, h0: FOOT, h1: 24.3, bot: false, top: false }, se)
    box(m, { ...e, x0: SH1, x1: W, h0: 45.9, h1: TOP, or: 0.6 }, { ...se, bay: 1.276, seed: 44 }); bond(m, SH1, W, FOOT, 46.2, { ...se, bay: 1.483, seed: 45 }, 3, true, REC, LINE_B, false); shaft(m, SH0, SH1, 0x726c6c, 0x484448)
  })
}
export const endNW = (m: Mesher) => {
  north(m, () => {
    // bands as thin as on the other end; the north-west end was seen only at a slant
    const a = W - SH1, b = W - SH0, e = { t: 0.34, f: 0.5, bot: true, top: true }; bond(m, b, W, 45.9, TOP - 0.6, nw, 4, true, 0); box(m, { ...e, x0: b, x1: W, h0: 30, h1: 40.4, or: 0.5 }, nw); box(m, { ...e, x0: b, x1: W, h0: FOOT, h1: 24.3, bot: false, or: 0.5 }, nw)
    box(m, { ...e, x0: 0, x1: a, h0: 40.4, h1: TOP, ol: 0.5 }, { ...nw, seed: 54 }); bond(m, 0, a, 24.3, 40.6, { ...nw, seed: 55 }, 4); box(m, { ...e, x0: 0, x1: a, h0: FOOT, h1: 24.3, bot: false, ol: 0.5 }, { ...nw, seed: 56 }); shaft(m, a, b, 0x4a4d56, 0x222429)
  })
}
export const ends = (m: Mesher) => { endSE(m); endNW(m) }
/** Rear, metres from the east corner: one plane of glass with thin pale ledges, no black frames (aerial pictures 06 and 16 of docs/research/apple-views.md, looked at only): one runs from the south-east edge over three fifths
 *  of the length, one over two fifths, two short ones at the other end. guess: their heights, taken from the bands of the front. */
export const back = (m: Mesher) => rear(m, () => {
  const n = near; near = false; bond(m, 0, L, FOOT, TOP - 0.1, { ...ne, lit: 0.8 }); near = n; m.look({ col: 0xb9bcbb, rough: 0.6, age: 0.2 }); for (const [a, b, h] of [[0, 108, 45.9], [0, 72, 30], [140, L, 40.4], [150, L, 24.3]]) m.box((a + b) / 2, Y(h) - 0.12, 0.05, b - a, 0.24, 0.5, 'n')
  m.look({ tex: TEX.plaster_clean, col: 0x6f6a62, rough: 0.8 }).quad([0, Y(-2), -0.4], [L, Y(-2), -0.4], [L, Y(FOOT), -0.4], [0, Y(FOOT), -0.4])
})
/** Panes seen standing open in July 2023, spread like that; their exact places are a guess. */
export const vents = (m: Mesher) => {
  front(m, () => { for (let i = 0; i < 74; i++) { const k = [0, 1, 2, 3, 3, 5, 6, 7, 7, 9, 10][Math.floor(rnd(i * 5.3) * 11)], u = 6 + rnd(i * 2.7 + 4) * 170, r = k === 3 || k === 7; if (r && (u < TU + 2 || u > TN - 4) || k < 3 && u < 36 || k > 8 && (u > 52 && u < 71 || u > 144)) continue; const j = Math.round(x(u) / 1.62) * 1.62; vent(m, j + (r ? 0.96 : 0.16), sill(k) + 0.1, 1.3, r ? REC : 0) } })
  south(m, () => { for (const [i, k] of [[9, 10], [14, 10], [9, 9], [9, 5], [14, 5], [4, 6], [31, 10], [36, 9], [33, 6], [36, 11], [31, 3]]) vent(m, (i > 15 ? SH1 + (i - 22) * 1.276 : i * 1.3) + 0.05, sill(k) + 0.1, 1.2, k < 8 && i > 15 ? REC : 0) })
}
export { front, south, north, H0 }
