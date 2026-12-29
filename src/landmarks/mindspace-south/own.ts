// What only the southern row needs, on top of ../mindspace/kit.ts: volumes that stand on a wall, sunk strips, vent slots, railings, signs, beige ground floors.
import { detail } from '../mindspace/late'
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters, textWidth, words, wordsWidth } from '../../build/letters'
import { COL, each, face, on, ribbons, roof, shelf, spot, type P, type Ribbon, type Side } from '../mindspace/kit'
export type Look = Parameters<Mesher['look']>[0]
/** Colours judged in the CC0 photos of November 2025 (shade taken out by eye). */
export const C = { beige: 0xcfae86, beigeShade: 0xbd9f79, white: 0xc6cfdc, frame: 0xd2d8df, plaster: 0xb4b8bb, slate: 0x858a93, dark: 0x2b2f35, glass: 0x24486f, deep: 0x1d3450, rail: 0xe4e6e6 } as const
export const beige = (near: boolean): Look => ({ tex: near ? TEX.acp_panel : 0, col: C.beige, rough: 0.55, metal: 0.05, age: 0.3 })
export const white = (near: boolean): Look => ({ tex: near ? TEX.acp_panel : 0, col: C.white, rough: 0.45, metal: 0.15, age: 0.3 })
export const plaster = (near: boolean, col: number = C.plaster): Look => ({ tex: near ? TEX.plaster_stained : 0, col, rough: 0.9, age: 0.45 })
/** Rectangle on a wall from x0 to x1, front face `zf` metres out of it, back face at `zb`. Side 0 front, 1 right, 2 back, 3 left. */
export const boxOn = (s: Side, x0: number, x1: number, zf: number, zb: number): P[] => [spot(s.A, s.B, x0, zf), spot(s.A, s.B, x1, zf), spot(s.A, s.B, x1, zb), spot(s.A, s.B, x0, zb)]
/** A volume: each side drawn by its own function (none: left out), a roof behind a parapet. */
export function volume(m: Mesher, near: boolean, ring: readonly P[], hi: number, paint: Record<number, ((s: Side) => void) | undefined>, o: { drop?: number; col?: number; cope?: number } = {}) { each(m, ring, s => paint[s.i]?.(s)); roof(m, near, ring, hi, o) }
export const plain = (m: Mesher, l: Look, lo: number, hi: number) => (s: Side) => { m.look(l); face(m, 0, s.L, lo, hi) }
/** Wall x0..x1 from lo to hi with one tall sunk strip a..b between bot and top; `fill` draws the strip in the plane z = -d. */
export function sunk(m: Mesher, near: boolean, x0: number, x1: number, lo: number, hi: number, a: number, b: number, bot: number, top: number, d: number, wall: Look, fill: (z: number) => void) {
  m.look(wall); face(m, x0, a, lo, hi, 0, x0, lo); face(m, b, x1, lo, hi, 0, b, lo); face(m, a, b, top, hi, 0, a, top); face(m, a, b, lo, bot, 0, a, lo)
  if (near) { m.quad([a, bot, 0], [a, bot, -d], [a, top, -d], [a, top, 0]).quad([b, bot, -d], [b, bot, 0], [b, top, 0], [b, top, -d]); shelf(m, [a, b], [a, b], top, 0, -d, false); if (bot > lo) shelf(m, [a, b], [a, b], bot, 0, -d, true) }
  fill(near ? -d : 0)
}
/** Upright strip of dark glass, one pane a storey, with a few panes tilted open (`open`: storeys). */
export function glassStrip(m: Mesher, near: boolean, a: number, b: number, bot: number, top: number, z: number, fh: number, seed: number, open: readonly number[] = [], tint: number = C.deep, u = 1) {
  const n = Math.max(1, Math.round((top - bot) / fh)); m.glass(tint, 0.8, 0.3, seed, { rooms: ROOMS.office, spandrel: 0.1, joints: near ? 2 : 0 }); face(m, a, b, bot, top, z, 0, 0, u, n)
  if (near) for (const k of open) { const y = bot + (k + 0.15) * (top - bot) / n, h = (top - bot) / n * 0.55; tilted(m, (a + b) / 2, y, z, Math.min(1.2, b - a), h, tint) }
}
/** Top-hung window pushed out at the foot. */
export function tilted(m: Mesher, x: number, y: number, z: number, w: number, h: number, tint: number = C.deep) { m.push().move(x, y + h, z + 0.03).tilt(-24); m.look({ col: 0x2c3036, rough: 0.5, metal: 0.4 }).box(0, -h, 0, w, h, 0.05, 'n'); m.glass(tint, 0.85, 0, 3, { rooms: ROOMS.dark, joints: 0 }).quad([-w / 2 + 0.05, -h + 0.05, 0.03], [w / 2 - 0.05, -h + 0.05, 0.03], [w / 2 - 0.05, -0.05, 0.03], [-w / 2 + 0.05, -0.05, 0.03], 0, 0, 1, 1); m.pop() }
/** Column of louvred vent holes in a plaster wall, one per storey, with a white rib standing out on its right. `k`: storeys drawn. */
export function vents(m: Mesher, near: boolean, x: number, w: number, y0: number, n: number, fh: number, o: { sill?: number; h?: number; rib?: number; to?: number; from?: number } = {}) {
  const s = o.sill ?? 0.7, h = o.h ?? 2.3; if (!near) { m.look({ col: 0x555b62, rough: 0.8 }); face(m, x, x + w, y0 + s, y0 + (n - 1) * fh + s + h, 0.03); return }
  m.look({ col: 0x24272b, rough: 0.9, age: 0 }); for (let k = 0; k < n; k++) face(m, x, x + w, y0 + k * fh + s, y0 + k * fh + s + h, 0.02)
  m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.55, col: 0x9ba0a4, rough: 0.6, metal: 0.3 }, BUCKET.CUT); for (let k = 0; k < n; k++) face(m, x, x + w, y0 + k * fh + s, y0 + k * fh + s + h, 0.05)
  if (o.rib) { m.look({ col: C.frame, rough: 0.85, age: 0.4 }); m.box(x + w + 0.18, o.from ?? y0, 0.16, 0.36, (o.to ?? y0 + n * fh) - (o.from ?? y0), 0.34, 'nb') }
}
/** Wide vent opening in a plaster wall on every storey: dark hole, sill, blades (upright fins or level slats). y0 is the foot of the lowest one. */
export function ventPanels(m: Mesher, near: boolean, a: number, b: number, y0: number, n: number, fh: number, h: number, fins = false) {
  m.look({ col: near ? 0x1f2226 : 0x4b5055, rough: 0.9, age: 0 }); for (let k = 0; k < n; k++) face(m, a, b, y0 + k * fh, y0 + k * fh + h, 0.02); if (!near) return
  m.look({ tex: fins ? PATTERN.bars : PATTERN.slats, pitch: fins ? 0.55 : 0.24, fill: fins ? 0.35 : 0.45, col: 0x9ea2a5, rough: 0.7, metal: 0.2 }, BUCKET.CUT); for (let k = 0; k < n; k++) face(m, a, b, y0 + k * fh, y0 + k * fh + h, 0.07)
  m.look({ col: C.frame, rough: 0.85, age: 0.5 }); for (let k = 0; k < n; k++) { m.box((a + b) / 2, y0 + k * fh - 0.14, 0.08, b - a + 0.3, 0.14, 0.18, k > 2 ? 'nbt' : 'nb'); if (!fins) for (const t of [0.33, 0.67]) m.box(a + (b - a) * t, y0 + k * fh, 0.06, 0.09, h, 0.1, k > 2 ? 'ntbew' : 'ntb') }
}
/** String course: a thin ledge along a wall. */
export const course = (m: Mesher, x0: number, x1: number, y: number, out = 0.14, h = 0.22, col: number = C.frame) => { m.look({ col, rough: 0.85, age: 0.5 }).box((x0 + x1) / 2, y, out / 2, x1 - x0, h, out, 'n') }
/** Upright-bar railing along x at height y in the plane z. */
export function railing(m: Mesher, x0: number, x1: number, y: number, z: number, h = 1, col: number = C.rail) {
  m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.2, col, rough: 0.5, metal: 0.4 }, BUCKET.CUT); face(m, x0, x1, y + 0.08, y + h - 0.04, z); m.look({ col, rough: 0.5, metal: 0.4, age: 0.3 }).box((x0 + x1) / 2, y + h - 0.05, z, x1 - x0, 0.05, 0.05); const n = Math.max(1, Math.round((x1 - x0) / 2)); for (let i = 0; i <= n; i++) m.box(x0 + (x1 - x0) * i / n, y, z, 0.05, h, 0.05, y > 45 ? 'nbtew' : 'nbt')
}
/** Railing round a roof, only its four or more runs, no posts: cheap. */
export function roofRail(m: Mesher, ring: readonly P[], y: number, h = 1, col = 0x6b7278) { each(m, ring, s => { m.look({ col, rough: 0.5, metal: 0.4 }); for (const t of [h, h * 0.5]) m.box(s.L / 2, y + t - 0.05, -0.3, s.L - 0.6, 0.05, 0.05, 'newt'); const n = Math.max(1, Math.round(s.L / 2.2)); for (let i = 0; i <= n; i++) m.box(0.3 + (s.L - 0.6) * i / n, y, -0.3, 0.05, h, 0.05, 'nbtew') }) }
/** Sign: raised letters, lit softly from the front after dark. x is the middle of the line, y its foot, h the height of a capital. Names with small letters in them are set as written. `wide`: exact width in metres as solved from a photo, letters narrowed or widened to it. */
export function sign(m: Mesher, near: boolean, text: string, x: number, y: number, z: number, h: number, col: number, o: { depth?: number; weight?: number; gap?: number; glow?: number; fit?: number; wide?: number } = {}) {
  if (o.wide) { const c = /[a-z]/.test(text), k = o.wide / (c ? wordsWidth(text, h, o.weight ?? 0.16, o.gap ?? 0.2) : textWidth(text, h, o.gap ?? 0.36)); m.push().move(x, 0, 0); const M = (m as unknown as { m: number[] }).m; for (let i = 0; i < 3; i++) M[i] *= k /* the Mesher has no scale */; sign(m, near, text, 0, y, z, h, col, { ...o, wide: 0 }); m.pop(); return }
  const low = /[a-z]/.test(text), gap = o.gap ?? (low ? 0.2 : 0.36), weight = o.weight ?? (low ? 0.16 : 0.14), width = (q: number) => low ? wordsWidth(text, q, weight, gap) : textWidth(text, q, gap), w = width(h); if (o.fit && w > o.fit) h *= o.fit / w; if (!near) { const W = width(h) / 2; m.look({ col, rough: 0.5 }); face(m, x - W, x + W, y + h * 0.25, y + h * 0.75, z + 0.05); return }
  m.look({ col, rough: 0.45, age: 0.1, glow: o.glow ?? 0.75 }); const own = o.depth ?? Math.min(0.16, h * 0.1), depth = y > 55 && own < 0.2 ? 0 : own, Z = z + own - depth; /* 25 m and more above the road only the fronts of the letters are drawn */ if (low) words(m, text, x, y, Z, h, { w: weight, d: depth, mid: true, gap }); else letters(m, text, x, y, Z, h, depth, weight, gap)
}
/** Pale box letters on a pale wall: only their dark sides, seen from below, carry the name. One dark body and a lighter face on it (photos 26900 and 40385). */
export function boxSign(m: Mesher, near: boolean, text: string, x: number, y: number, z: number, h: number, col: number, side: number) { if (near) sign(m, near, text, x - 0.09, y - 0.08, z, h, side, { weight: 0.17, depth: 0.3, glow: 0 }); sign(m, near, text, x, y, z + 0.31, h, col, { weight: 0.18, depth: 0.03 }) }
/** Flat oval plate with a rim. */
export function oval(m: Mesher, x: number, y: number, z: number, w: number, h: number, col: number, rim = 0xffffff) {
  const N = 28; for (const [k, c, d] of [[1, rim, 0.12], [0.94, col, 0.16]] as const) { m.look({ col: c, rough: 0.4, age: 0.1, glow: 0.2 }); for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, p = (t: number, q: number): [number, number, number] => [x + Math.cos(t) * w / 2 * k, y + Math.sin(t) * h / 2 * k, z + q]; m.quad([x, y, z + d], p(a, d), p(b, d), [x, y, z + d]); if (k === 1) m.quad(p(a, 0), p(b, 0), p(b, d), p(a, d)) } }
}
/** Block of white bands and ribbons on its own ring, white frame at the ends you name (metres), closed below by a soffit. Rows from floor y0; lo is the soffit, hi the parapet. */
export function bandBlock(m: Mesher, near: boolean, ring: readonly P[], y0: number, n: number, r: Ribbon, lo: number, hi: number, o: { front: [number, number]; right?: boolean; left?: boolean; soffit?: boolean; returns?: number } ) {
  const rr = { ...r, from: lo, to: hi, band: r.band ?? C.white, glass: r.glass ?? C.glass }
  volume(m, near, ring, hi, {
    0: s => { const [a, b] = o.front; ribbons(m, near, s, y0, n, rr, a, s.L - b); m.look(white(near)); if (a > 0.01) face(m, 0, a, lo, hi, 0); if (b > 0.01) face(m, s.L - b, s.L, lo, hi, 0, s.L - b) },
    1: s => { if (o.right) ribbons(m, near, s, y0, n, rr); else { m.look({ ...white(near), col: o.returns ?? C.white }); face(m, 0, s.L, lo, hi) } },
    3: s => { if (o.left) ribbons(m, near, s, y0, n, rr); else { m.look({ ...white(near), col: o.returns ?? C.white }); face(m, 0, s.L, lo, hi) } },
  }, { cope: 0xc9ced4 })
  if (o.soffit !== false && near) m.look({ tex: TEX.acp_panel, col: 0xc9d0d8, rough: 0.6 }).cap(ring, lo, false)
}
const STEEL: Look = { col: 0xaeb3b8, rough: 0.3, metal: 0.85, age: 0.15 }
/** Double sliding door in a steel frame, w wide, 2.5 m high, on the plane z; mat, handles, blue and red stickers at eye height. */
export function door(m: Mesher, x: number, y: number, z: number, w: number) {
  const h = 2.5; m.look(STEEL); m.box(x - w / 2 - 0.06, y, z, 0.12, h + 0.45, 0.22, 'b').box(x + w / 2 + 0.06, y, z, 0.12, h + 0.45, 0.22, 'b').box(x, y + h, z, w, 0.45, 0.26, 'ew'); m.glass(0x9fb4b4, 0.25, 1, 401, { rooms: ROOMS.lobby, joints: 0, spandrel: 0 }); face(m, x - w / 2, x + w / 2, y + 0.02, y + h, z + 0.03, 0, 0, 2, 1)
  m.look(STEEL); for (const e of [-w / 2 + 0.03, -0.03, 0.03, w / 2 - 0.03]) m.box(x + e, y, z + 0.05, 0.045, h, 0.04, 'bn'); m.box(x, y + 0.02, z + 0.05, w, 0.09, 0.04, 'n'); for (const e of [-0.14, 0.14]) { m.bar([x + e, y + 0.8, z + 0.12], [x + e, y + 1.6, z + 0.12], 0.016, 0.016, 6); for (const Y of [0.85, 1.55]) m.box(x + e, y + Y, z + 0.09, 0.02, 0.02, 0.07, 'n') }
  // Row of frosted squares at eye height, small round push and pull stickers, lock, floor track, EXIT board on the head (photo 45520).
  m.look({ col: 0xdfe6e4, rough: 0.9, age: 0 }); for (let i = 0; i < 12; i++) { const X = x - w / 2 + (i + 0.5) * w / 12; if (Math.abs(X - x) > 0.08) face(m, X - 0.028, X + 0.028, y + 1.32, y + 1.376, z + 0.036) } for (const [e, col] of [[-0.34, 0x2f6fb0], [0.34, 0xc23a32]] as const) for (const [r, c, q] of [[0.05, 0xf4f4f1, 0.036], [0.041, col, 0.039]] as const) { m.look({ col: c, rough: 0.5, age: 0 }); const o = (a: number): [number, number, number] => [x + e + Math.cos(a) * r, y + 1.52 + Math.sin(a) * r, z + q]; for (let i = 0; i < 4; i++) m.quad([x + e, y + 1.52, z + q], o(i * 1.5708), o(i * 1.5708 + 0.7854), o(i * 1.5708 + 1.5708)) }
  m.look({ col: 0x24272b, rough: 0.5, metal: 0.3 }).box(x, y + 0.95, z + 0.075, 0.06, 0.1, 0.02, 'n').box(x, y - 0.01, z + 0.1, w + 0.2, 0.025, 0.16, 'b'); m.look({ col: 0x1c1f22, rough: 0.5 }); face(m, x - 0.16, x + 0.16, y + h + 0.1, y + h + 0.26, z + 0.135); m.look({ col: 0xf0f0ea, glow: 0.6, rough: 0.5 }); letters(m, 'EXIT', x, y + h + 0.14, z + 0.136, 0.08, 0.004, 0.18)
  m.look({ tex: PATTERN.holes, pitch: 0.05, fill: 0.7, col: 0x33363a, rough: 0.95 }, BUCKET.CUT); m.quad([x - w / 2, y + 0.075, z + 1.7], [x + w / 2, y + 0.075, z + 1.7], [x + w / 2, y + 0.075, z + 0.2], [x - w / 2, y + 0.075, z + 0.2])
}
/** Set-back ground floor under a block: beige wall with groups of dark upright slots sunk 0.22 m into it, stone foot, square white pillars in front. Drawn on a wall between x0 and x1; the wall stands at z, the pillars at zp. */
export function beigeBase(m: Mesher, near: boolean, x0: number, x1: number, lo: (x: number) => number, hi: number, z: number, zp: number, doors: readonly [number, number][] = []) {
  const n = Math.max(1, Math.round((x1 - x0) / 7.6)), w = (x1 - x0) / n, foot = Math.min(lo(x0), lo(x1)) - 1.5; if (!near) { m.look(beige(near)); face(m, x0, x1, foot, hi, z, x0, foot); return }
  const gap = (x: number) => doors.some(([a, b]) => x > a - 0.6 && x < b + 0.6), base = (x: number) => { const i = Math.min(n - 1, Math.max(0, Math.floor((x - x0) / w))), a = x0 + i * w, A = lo(a), t = (x - a) / w; return A + (lo(a + w) - A) * t + 0.9 }, D = 0.22, xs: number[] = []
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const x = x0 + (i + 0.2 + k * 0.2) * w; if (!gap(x)) xs.push(x) }
  let from = x0; for (const x of [...xs, NaN]) { const to = x === x ? x - 0.26 : x1; m.look(beige(near)); face(m, from, to, foot, hi, z, from, foot); if (x !== x) break; const y = base(x) - 0.12; face(m, to, x + 0.26, foot, y, z, to, foot); m.look({ ...beige(near), col: C.beigeShade }); m.quad([to, y, z], [to, y, z - D], [to, hi, z - D], [to, hi, z]).quad([x + 0.26, y, z - D], [x + 0.26, y, z], [x + 0.26, hi, z], [x + 0.26, hi, z - D]); m.look({ col: 0x54432d, rough: 0.9, age: 0 }); face(m, to, x + 0.26, y, hi, z - D); from = x + 0.26 }
  m.look({ tex: TEX.granite_clad, col: 0x6e6a66, rough: 0.5, age: 0.4 }); for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w; if (gap((a + b) / 2)) continue; const ya = base(a), yb = lo(b) + 0.9, Z = z + 0.06; m.quad([a, ya - 2, Z], [b, yb - 2, Z], [b, yb, Z], [a, ya, Z]).quad([a, ya, Z], [b, yb, Z], [b, yb, z], [a, ya, z]); if (i + 1 < n && gap(b + w / 2)) m.quad([b, yb - 2, Z], [b, yb - 2, z], [b, yb, z], [b, yb, Z]); if (i && gap(a - w / 2)) m.quad([a, ya - 2, z], [a, ya - 2, Z], [a, ya, Z], [a, ya, z]) }
  m.look(white(near)); for (const x of [x0 + 0.6, x1 - 0.6]) m.box(x, lo(x) - 1, zp - 0.5, 1.1, hi - lo(x) + 1, 1, 'tb')
  for (const [a, b] of doors) { const g = lo((a + b) / 2); m.glass(0x6d8790, 0.35, 1, 41, { rooms: ROOMS.lobby, joints: 2, spandrel: 0.05 }); face(m, a, b, g, hi - 0.6, z + 0.08, 0, 0, Math.round((b - a) / 1.2), 1); m.look({ col: 0xb9bec4, rough: 0.35, metal: 0.7 }); m.box((a + b) / 2, g + 2.5, z + 0.1, b - a, 0.18, 0.12, 'n'); for (const x of [a, b]) m.box(x, g, z + 0.1, 0.14, hi - 0.6 - g, 0.14, 'nb'); m.box((a + b) / 2, hi - 0.66, z + 0.1, b - a + 0.14, 0.12, 0.14, 'n'); for (const t of [0.3, 0.7]) { const x = a + (b - a) * t; detail(m, m => door(m, x, Math.max(g, lo(x)) + 0.03, z + 0.1, 2)) } }
}
/** Slab roof over a way in that hangs from the wall: flat, clad in pale panels, tapering outward, held by white tubes from the storey above, no posts (12C: photo 40385 and the aerials). x0..x1 along the wall, y its underside, z0 the wall, z1 the free edge; `rods` along the wall. */
export function hungPorch(m: Mesher, near: boolean, x0: number, x1: number, y: number, z0: number, z1: number, rods: readonly (readonly [number, number])[]) {
  const t = 0.95, e = 0.45, w = white(near); m.look({ ...w, col: 0xd6d3cc }); m.quad([x0, y + t, z1], [x1, y + t, z1], [x1, y + t, z0], [x0, y + t, z0]).quad([x0, y + t - e, z1], [x1, y + t - e, z1], [x1, y + t, z1], [x0, y + t, z1]); if (!near) return
  m.quad([x0, y, z0], [x0, y + t - e, z1], [x0, y + t, z1], [x0, y + t, z0]).quad([x1, y + t - e, z1], [x1, y, z0], [x1, y + t, z0], [x1, y + t, z1]); m.look({ ...w, col: 0x9b9c9c }).quad([x0, y, z0], [x1, y, z0], [x1, y + t - e, z1], [x0, y + t - e, z1])
  m.look({ col: 0xeceded, rough: 0.4, metal: 0.3, age: 0.2 }); for (const [x, z] of rods) { m.bar([x, y + t + 3, z], [x, y + t, z + (z1 - z) * 0.55], 0.07, 0.07, 6); m.box(x, y + t + 2.8, z + 0.05, 0.3, 0.4, 0.1, 'n') }
  m.look({ col: 0xfff2d8, glow: 0.8 }); const n = Math.round((x1 - x0) / 3.2); for (let i = 0; i < n; i++) for (const k of [0.3, 0.72]) { const x = x0 + (i + 0.5) * (x1 - x0) / n, z = z0 + (z1 - z0) * k, Y = y + (t - e) * k - 0.03; m.quad([x - 0.16, Y, z - 0.16], [x + 0.16, Y, z - 0.16], [x + 0.16, Y, z + 0.16], [x - 0.16, Y, z + 0.16]) }
}
/** Stone foot along parts of one wall, h above the ground; as plinth() of the kit, but with gaps where the doors are. */
export function skirt(m: Mesher, g: (x: number, z: number) => number, s: Side, parts: readonly (readonly [number, number])[], h: number, out: number, col = 0x8b8a86) {
  m.look({ tex: TEX.granite_clad, col, rough: 0.45, age: 0.45 }); const y = (x: number) => { const p = spot(s.A, s.B, x, 0); return g(p[0], p[1]) }; on(m, s.A, s.B, () => { for (const [a, b] of parts) { const n = Math.max(1, Math.ceil((b - a) / 8)); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, P = y(p), Q = y(q); m.quad([p, P - 1.5, out], [q, Q - 1.5, out], [q, Q + h, out], [p, P + h, out]).quad([p, P + h, out], [q, Q + h, out], [q, Q + h, 0], [p, P + h, 0]) } const A = a - 0.008, B = b + 0.008 /* the ends stand clear of the next wall's plane */; m.quad([A, y(a) - 1.5, 0], [A, y(a) - 1.5, out], [A, y(a) + h, out], [A, y(a) + h, 0]).quad([B, y(b) - 1.5, out], [B, y(b) - 1.5, 0], [B, y(b) + h, 0], [B, y(b) + h, out]) } })
}
export { COL }
