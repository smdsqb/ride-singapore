import { PANE } from '../../core/glass'
import { BUCKET, type Mesher, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { along, DECK, FH, fl, G0, grow, out, type P, rnd, type Tower, TOP } from './frame'
import { type Face, type Kind, type Plan, PLANS } from './plans'
/**
 * One function draws all seven towers. A face is a row of columns between plain piers (plans.ts). Counted and measured on the owner's picture 32, whose camera was solved on 20 points of the plan
 * (rms 7 of 2044 pixels), and on the open photos of July 2024 and 2022; see docs/research/landmarks/bhooja.md:
 *   36 storeys of 3.2 m: 0-1 foot, 2-3, 4-9 (stone tiles up to here), 10-20 (a ledge under every window), 21-29 (a ledge under every second one), 30-35 dark glass between the piers.
 *   Cornices of an outer block at floors 30, 21, 10, 4, 2; of an inner block at 35, 30, 23, 12, 10, 6, 4, 2. Round arches right under those in ARCH.
 *   Outer block: crown 1.6 m above the roof deck, flared 1 m outwards. Inner blocks end 2.8 m higher, with a glazed band of 5.6 m under their crown and an open pit behind it.
 *   Column fronts lie 0.3 m behind the piers, panes 0.17 m behind those, the backs of the balconies 1.7 m behind the piers.
 * `q`: 0 massing, 1 the sides nobody rides past (storeys drawn by the level-slat pattern, whose period fits a storey), 2 the sides on a road or on the courts (every storey is geometry).
 */
type Q = 0 | 1 | 2
type M = Mesher
type XZ = readonly [x: number, z: number]
const CORNICE = { o: [30, 21, 10, 4, 2], i: [35, 30, 23, 12, 10, 6, 4, 2], p: [] } as Record<Face['z'], number[]>, ARCH = { o: [TOP, 21, 10, 4], i: [35, 23, 12, 6], p: [] } as Record<Face['z'], number[]>
/** Stone tiles below, glass between the piers from GLAZED up. */
const STONE = 10, GLAZED = 30, YS = fl(STONE), YG = fl(GLAZED)
/** Where the flare of the crown begins, and where it ends: outer blocks, inner blocks, plain walls of the recesses. */
const BASE = { o: 138.15, i: 140.85, p: 141.2 }, CROWN = { o: 139.8, i: 142.6, p: 141.2 }, FLARE = 0.9
/** Depths from the front of the piers: column fronts, panes, backs of the balconies; how far a bowed column comes forward again. */
const MID = -0.3, PANES = -0.47, DEEP = -1.7, BOW = 0.24
/** Windows: width, sill and head above the floor. */
const WIDE = [2.6, 0.72, 2.86] as const, SMALL = [1.153, 1.5, 2.66] as const
// Paints: tones sampled on Perspective_view_of_My_Home_Bhooja.jpg (July 2024, overcast), each taken relative to the plain wall and set against our wall colour: cream walls, caramel mouldings, red-brown
// louvres, blue-grey panels between the windows of the top storeys. The panels are kept greyer than on the photo, because they mirror our sky as well.
const K = { wall: 0xded1b8, panel: 0xe0cfab, stone: 0xd9c3a1, sand: 0xc8a37f, crown: 0xc2a07c, rim: 0xe8e1d3, recess: 0xc6b89f, frame: 0xf0efeb, grey: 0x727e83, room: 0x958a7b, bowl: 0xd3c9b8, dark: 0x26292a, batten: 0x764c3e, gap: 0x4f352c, deck: 0xe2dfd7, slab: 0x8b8881, solar: 0x1f2d42 }
const [TINT, MIRROR] = PANE.greyGreen, [BLACK, SHINE] = PANE.nearBlack, CLEAR = 0x9fabac, CURTAIN = 0xd6d1c6, BLIND = 0xb3b0a6
const paint = (m: M, col: number, rough = 0.85, age = 0.3) => m.look({ col, rough, age }), wall = (m: M) => m.look({ tex: TEX.plaster_clean, col: K.wall, rough: 0.9, bump: 0.6, age: 0.4 }), panel = (m: M) => m.look({ tex: TEX.plaster_clean, col: K.panel, rough: 0.9, bump: 0.5, age: 0.45 })
const stone = (m: M) => m.look({ tex: TEX.granite_clad, col: K.stone, rough: 0.8, bump: 0.5, age: 0.4 }), sand = (m: M) => m.look({ tex: TEX.plaster_clean, col: K.sand, rough: 0.85, bump: 0.4, age: 0.4 }), recess = (m: M) => m.look({ tex: TEX.plaster_stained, col: K.recess, rough: 0.92, age: 0.5 })
const grey = (m: M) => m.look({ col: K.grey, rough: 0.68, age: 0.25 }), rib = (m: M) => m.look({ tex: TEX.plaster_clean, col: K.crown, rough: 0.85, bump: 0.4, age: 0.45 })
const quad = (m: M, x0: number, x1: number, y0: number, y1: number, z: number) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01) m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], x0, y0, x1, y1) }
/** Level faces: seen from below, seen from above. */
const under = (m: M, x0: number, x1: number, y: number, z0: number, z1: number) => m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]), over = (m: M, x0: number, x1: number, y: number, z0: number, z1: number) => m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
/** The two sides of an opening, from depth z0 back to z1. */
const sides = (m: M, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => m.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0, y0, z0 - z1, y1).quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 0, y0, z0 - z1, y1)
/** Level bands, one every `every` storeys: solid from `lo` above a floor over `n` fourteenths of the period. */
const bands = (m: M, x0: number, x1: number, y0: number, y1: number, z: number, lo: number, n: number, col: number, every = 1) => { m.look({ tex: PATTERN.slats, pitch: 1.28, fill: n / 14, col, rough: 0.85 }, BUCKET.CUT); const k = 1.28 / FH / every, o = G0 + lo; m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], x0, (y0 - o) * k, x1, (y1 - o) * k) }
const bars = (m: M, x0: number, x1: number, y0: number, y1: number, z: number, pitch: number, n: number, col: number, metal = 0) => { m.look({ tex: PATTERN.bars, pitch, fill: n / 14, col, rough: 0.6, metal }, BUCKET.CUT); m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]) }
/** Panes: `u` rooms wide, storeys at whole v. Some rooms are lit at night, by the share the material knows. */
const panes = (m: M, x0: number, x1: number, y0: number, y1: number, z: number, seed: number, o: { u?: number; tint?: number; mirror?: number; lit?: number; rooms?: number; joints?: number } = {}) => { m.glass(o.tint ?? CLEAR, o.mirror ?? 0.4, o.lit ?? 0.3, seed, { rooms: o.rooms ?? ROOMS.flat, spandrel: 0, joints: o.joints ?? 0 }); m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0, (y0 - G0) / FH, o.u ?? 1, (y1 - G0) / FH) }
/** A moulding along a path of the ground plan: profile of [distance out, height] pairs from bottom to top. */
const shelf = (m: M, p: readonly XZ[], prof: readonly (readonly [number, number])[]) => { for (let k = 0; k + 1 < prof.length; k++) for (let i = 0; i + 1 < p.length; i++) { const [d, y] = prof[k], [e, w] = prof[k + 1], a = p[i], b = p[i + 1]; m.quad([a[0], y, a[1] + d], [b[0], y, b[1] + d], [b[0], w, b[1] + e], [a[0], w, a[1] + e], a[0], y, b[0], y + Math.hypot(e - d, w - y)) } }
/** One thin line that fades with distance instead of shimmering: it lies in a wider face of the cut pattern. Upright at x, or level at y. */
const line = (m: M, x: number, y0: number, y1: number, z: number, col: number) => bars(m, x - 0.03, x + 0.41, y0, y1, z, 0.453, 2, col), rail = (m: M, x0: number, x1: number, y: number, z: number, col: number) => { m.look({ tex: PATTERN.slats, pitch: 0.453, fill: 2 / 14, col, rough: 0.6 }, BUCKET.CUT); m.quad([x0, y, z], [x1, y, z], [x1, y + 0.4, z], [x0, y + 0.4, z], 0, 0, x1 - x0, 0.4) }
/** White bars of a wide window: narrow, wide, narrow, with a rail a quarter up. Of a small one: two halves. The rows repeat behind the wall between two windows. */
const frames = (m: M, k: 'wide' | 'small', c: number, y0: number, y1: number, z: number) => {
  const w = (k === 'wide' ? WIDE : SMALL)[0] / 2, lo = k === 'wide' ? 1.2 : SMALL[1]; if (k === 'wide') { bars(m, c - w, c - w + 0.614, y0, y1, z, 0.538, 2, K.frame); bars(m, c + w - 0.614, c + w, y0, y1, z, 0.538, 2, K.frame) } else bars(m, c - w, c + w, y0, y1, z, 0.538, 2, K.frame)
  bands(m, c - w, c + w, y0, y1, z + 0.01, lo, 1, K.frame, 0.5)
}
/** Wall over a round arch between x0 and x1 up to `top`, whose crown lies at `peak`; its soffit and the raised band round it with its keystone. */
function arch(m: M, x0: number, x1: number, peak: number, top: number, n: number, o: { soffit?: number; band?: number; key?: boolean; mat?: (m: M) => unknown; z?: number } = {}) {
  const r = (x1 - x0) / 2, cx = (x0 + x1) / 2, s = peak - r, z = o.z ?? 0, at = (i: number, k = r): [number, number] => { const a = Math.PI * (1 - i / n); return [cx + k * Math.cos(a), s + k * Math.sin(a)] }; (o.mat ?? wall)(m); let a0 = 0, b0 = 0
  for (let i = 0; i <= n; i++) { const [x, y] = at(i), a = m.v(x, y, z, 0, 0, 1, x, y, top - y), b = m.v(x, top, z, 0, 0, 1, x, top, 0); if (i) m.tri(a0, a, b).tri(a0, b, b0); a0 = a; b0 = b }
  if (o.soffit) for (let i = 0; i <= n; i++) { const [x, y] = at(i), w = Math.PI * (1 - i / n), a = m.v(x, y, z, -Math.cos(w), -Math.sin(w), 0, i * 0.5, 0), b = m.v(x, y, z - o.soffit, -Math.cos(w), -Math.sin(w), 0, i * 0.5, o.soffit); if (i) m.tri(a0, b0, b).tri(a0, b, a); a0 = a; b0 = b }
  if (o.band) { sand(m); for (let i = 0; i <= n; i++) { const [x, y] = at(i), [X, Y] = at(i, r + o.band), a = m.v(x, y, z + 0.06, 0, 0, 1, 0, i), b = m.v(X, Y, z + 0.06, 0, 0, 1, 1, i); if (i) m.tri(a0, a, b).tri(a0, b, b0); a0 = a; b0 = b } }
  if (o.key) { sand(m); m.quad([cx - 0.14, peak - 0.06, z + 0.14], [cx + 0.14, peak - 0.06, z + 0.14], [cx + 0.22, peak + 0.42, z + 0.14], [cx - 0.22, peak + 0.42, z + 0.14]); under(m, cx - 0.14, cx + 0.14, peak - 0.06, z, z + 0.14) }
}
/** A cornice along a face, upper edge at y: cove, fascia, sloping top. `ends`: where it runs round a corner. */
function cornice(m: M, x0: number, x1: number, y: number, p: number, h: number, ends: number, q: Q) {
  rib(m); const at = (d: number, v: number) => [[ends & 1 ? x0 - d : x0, v, d], [ends & 2 ? x1 + d : x1, v, d]] as [[number, number, number], [number, number, number]], prof = q ? [[0, y - h], [p, y - h * 0.42], [p, y], [0, y + 0.1]] : [[0, y - h], [p, y - h * 0.4], [p, y]]
  for (let k = 0; k + 1 < prof.length; k++) { const [a, b] = at(prof[k][0], prof[k][1]), [d, c] = at(prof[k + 1][0], prof[k + 1][1]); m.quad(a, b, c, d) }
}
/** Zones of a face from the top down: lower edge, upper edge, whether arches stand right under the upper one. */
const zones = (f: Face, y0: number): [number, number, boolean][] => { const t = f.z === 'i' ? CORNICE.i : [TOP, ...CORNICE.o]; return t.map((v, i) => [Math.max(y0, i + 1 < t.length ? fl(t[i + 1]) : y0), v === TOP ? BASE.o : fl(v), ARCH[f.z].includes(v)]) }
/** A moulded ledge under the windows of the floors f0 to f1. */
const LEDGE = [[0, 0.16], [0.13, 0.3], [0.13, 0.42], [0.22, 0.48], [0.22, 0.66]] as const
/** The same more than 40 m up, where the step in it is smaller than a pixel or two. */
const HIGH = [LEDGE[0], LEDGE[3], LEDGE[4]] as const
const ledged = (f: number, turn: number) => f < turn || (f < GLAZED && f % 2 === 1)
/** Columns with panes, every storey of it: the wall between two windows, its soffit, the ledge; `path` is the front of the column in plan, its middle piece holds the window. */
function windows(m: M, k: 'wide' | 'small', path: readonly XZ[], y0: number, top: number, turn: number, seed: number) {
  const [w, lo, hi] = k === 'wide' ? WIDE : SMALL, x0 = path[0][0], x1 = path[path.length - 1][0], c = (x0 + x1) / 2, a = c - w / 2, b = c + w / 2, z = Math.max(...path.map(p => p[1])), g = z + PANES - MID, l = path.length > 2 ? path[1][0] : x0, r = path.length > 2 ? path[2][0] : x1
  const upright = (ya: number, yb: number) => { quad(m, l, a, ya, yb, z); quad(m, b, r, ya, yb, z); if (path.length > 2) { m.quad([x0, ya, MID], [l, ya, z], [l, yb, z], [x0, yb, MID], x0, ya, l, yb); m.quad([r, ya, z], [x1, ya, MID], [x1, yb, MID], [r, yb, z], r, ya, x1, yb) } }
  panes(m, a, b, y0, top, g, seed)
  for (let f = Math.max(0, Math.ceil((y0 - G0) / FH)); f < TOP; f++) { const h = rnd(seed * 5.1 + f * 2.3); if (h < 0.32 && fl(f) + hi < top) panes(m, a, b, fl(f) + lo, fl(f) + hi, g + 0.02, seed + f, { tint: h < 0.2 ? CURTAIN : BLIND, mirror: 0.3, rooms: ROOMS.dark, lit: 0.25 }) } // drawn curtains and blinds. guess: how many
  frames(m, k, c, y0, top, g + 0.05)
  for (const [ya, yb, mat] of [[y0, Math.min(YG, top), panel], [YG, top, grey]] as const) { if (yb - ya < 0.1) continue
    mat(m); upright(ya, yb); sides(m, a, b, ya, yb, z, g); if (mat === panel) { line(m, a - 0.2, ya, yb, z + 0.03, K.sand); line(m, b + 0.2, ya, yb, z + 0.03, K.sand) } const f0 = Math.floor((ya - G0) / FH + 0.01), f1 = Math.ceil((yb - G0) / FH - 0.01), high = mat === grey
    for (let f = f0; f <= f1; f++) { const v0 = f === f0 ? ya : fl(f - 1) + hi, v1 = f === f1 ? yb : fl(f) + lo; if (v1 - v0 < 0.05) continue; mat(m); quad(m, a, b, v0, v1, z); if (f > f0 && f < 22 && !high) under(m, a, b, v0, g, z); if (f < f1) rail(m, a, b, v1, g + 0.07, K.frame)
      if (f > f0 && !high && v1 - v0 > 0.6) rail(m, a - 0.2, b + 0.2, v0 + 0.1, z + 0.035, K.sand) } }
  sand(m); const p = path.length > 2 ? path : [[x0, z], [x1, z]] as XZ[]; for (let f = 0; f < GLAZED; f++) if (ledged(f, turn) && fl(f) > y0 && !(f > 0 && [2, 4, 10, 21].includes(f) && turn === 21)) shelf(m, p, (f < 10 ? LEDGE : HIGH).map(([d, y]) => [d, fl(f) + y] as const))
}
/** The front of a bowed column in plan. */
const bow = (x0: number, x1: number, side = 0.26): XZ[] => { const d = (x1 - x0) * side; return [[x0, MID], [x0 + d, MID + BOW], [x1 - d, MID + BOW], [x1, MID]] }
/** All dark glass with thin black bars, as in the arches of the top storeys; bowed or flat. */
const glazing = (m: M, path: readonly XZ[], y0: number, y1: number, seed: number, near: boolean) => {
  for (let i = 0; i + 1 < path.length; i++) { const [a, z] = path[i], [b, w] = path[i + 1], dx = (b - a) || 1; m.glass(0x5c6b73, MIRROR, 0.15, seed, { rooms: ROOMS.flat, spandrel: 0, joints: 0 }); const lay = (d: number, u0: number, v0: number, u1: number, v1: number) => m.quad([a, y0, z + d], [b, y0, w + d], [b, y1, w + d], [a, y1, z + d], u0, v0, u1, v1); lay(-0.05, i, (y0 - G0) / FH, i + 1, (y1 - G0) / FH)
    m.look({ tex: PATTERN.slats, pitch: 1.076, fill: 1 / 14, col: K.dark, rough: 0.5 }, BUCKET.CUT); lay(0, 0, y0 - G0, dx, y1 - G0); if (near) { m.look({ tex: PATTERN.bars, pitch: 1.076, fill: 1 / 14, col: K.dark, rough: 0.5 }, BUCKET.CUT); lay(0.01, 0, 0, i === 1 ? 1.15 : dx, 1) } }
}
/** Balconies: pale edge of the slab with its soffit, dark railing, a glass wall 1.4 m behind; some flats have closed theirs with panes in white frames. guess: which ones, one in ten as in picture 32 */
function balconies(m: M, x0: number, x1: number, y0: number, top: number, q: Q, seed: number) {
  panes(m, x0, x1, y0, top, DEEP, seed, { u: 2, tint: BLACK, mirror: SHINE - 0.14, joints: 2 }); paint(m, K.room, 0.9, 0.5); sides(m, x0, x1, y0, top, MID, DEEP)
  if (q < 2) { bands(m, x0, x1, y0, top, MID + 0.04, -0.42, 3, K.wall); bands(m, x0, x1, y0, top, MID, 0.2, 4, K.dark); return }
  const f0 = Math.max(0, Math.ceil((y0 - G0) / FH - 0.2)), f1 = Math.round((top - G0) / FH), Z = MID + 0.06; bands(m, x0, x1, y0, top, Z - 0.04, 1.06, 1, K.dark, 0.5) // handrails; the row between them lies under the slabs
  for (let f = f0; f < f1; f++) { const y = fl(f), h = rnd(seed * 3.7 + f * 1.9); wall(m); if (y - 0.44 > y0) under(m, x0, x1, y - 0.44, DEEP, Z); quad(m, x0, x1, y - 0.44, y + 0.2, Z); bars(m, x0, x1, y + 0.2, y + 1.1, Z - 0.06, 0.113, 6, K.dark, 0.3)
    if (h > 0.9) { panes(m, x0, x1, y + 0.2, y + 2.76, Z - 0.12, seed + f); bars(m, x0, x1, y + 0.2, y + 2.76, Z - 0.09, 1.076, 1, K.frame); bands(m, x0, x1, y + 0.2, y + 2.76, Z - 0.08, 1.1, 1, K.frame, 0.5) } }
}
/** Small bowed balconies of the inner blocks: a rounded pale parapet in front of a dark opening, a sand-coloured square on it in the stone part (photo of the gateway to block J). */
function bowls(m: M, x0: number, x1: number, y0: number, top: number, q: Q, seed: number) {
  const D = -1.25; panes(m, x0, x1, y0, top, D, seed, { tint: BLACK, mirror: SHINE - 0.12, joints: 2 }); paint(m, K.room, 0.9, 0.5); sides(m, x0, x1, y0, top, MID, D); if (q < 2) { bands(m, x0, x1, y0, top, MID + 0.05, -0.32, 6, K.wall); return }
  const p: XZ[] = [[x0, MID], [x0 + 0.3, 0.02], [x1 - 0.3, 0.02], [x1, MID]], f1 = Math.round((top - G0) / FH)
  for (let f = Math.max(0, Math.ceil((y0 - G0) / FH - 0.2)); f < f1; f++) { const y = fl(f); (f < STONE ? stone : wall)(m); shelf(m, p, [[0, y - 0.3], [0, y + 1.02]]); if (y - 0.3 > y0) m.quad([x0, y - 0.3, D], [x1, y - 0.3, D], [p[2][0], y - 0.3, 0.02], [p[1][0], y - 0.3, 0.02])
    if (f < STONE) sand(m); else paint(m, K.bowl, 0.7, 0.4); quad(m, x0 + 0.42, x1 - 0.42, y - 0.1, y + 0.84, 0.06) }
}
/** One column of a face, seen from close by or from a side nobody rides past. */
function strip(m: M, f: Face, k: Kind, x0: number, x1: number, y0: number, top: number, q: Q, seed: number) {
  const w = x1 - x0, cx = (x0 + x1) / 2, turn = f.z === 'i' ? 23 : 21
  if (k === 'S') { // plain windows of one or two panes in the wall of a recess, in thin pale frames
    const n = w > 1.2 ? 2 : 1, pitch = 0.01 * 2 ** (Math.round(Math.log2(w / n / 0.01) * 4) / 4), h = (n * pitch + pitch / 14) / 2, a = cx - h, b = cx + h
    panes(m, a, b, y0, top, 0.03, seed, { tint: 0x5f686a }); bars(m, a, b, y0, top, 0.05, pitch, 1, K.frame); for (const v of [1.25, 2.31]) bands(m, a, b, y0, top, 0.06, v, 1, K.frame, 0.5); bands(m, a - 0.04, b + 0.04, y0, top, 0.09, 2.4, 9, K.recess); return }
  if (k === 'R') { paint(m, K.gap, 0.8); quad(m, x0, x1, y0, top, MID); bars(m, x0, x1, y0, top, MID + 0.12, 0.19, 8, K.batten); wall(m); sides(m, x0, x1, y0, top, 0, MID); return }
  for (const [a, b, mat] of [[y0, YS, stone], [YS, top, wall]] as const) if (b > a) { mat(m); sides(m, x0, x1, a, b, 0, MID) }
  under(m, x0, x1, top - 0.02, k === 'B' || k === 'b' ? DEEP : k === 'c' ? -1.25 : PANES, 0)
  if (k === 'B' || k === 'b') return balconies(m, x0, x1, y0, top, q, seed)
  if (k === 'c') return bowls(m, x0, x1, y0, top, q, seed)
  const flat: XZ[] = [[x0, MID], [x1, MID]], path = k === 'w' ? bow(x0, x1) : flat, low = Math.min(YG, top)
  if (k === 'P') { panel(m); quad(m, x0, x1, y0, low, MID); if (top > YG) glazing(m, flat, YG, top, seed, true); if (q < 2) { bands(m, x0, x1, y0, low, MID + 0.12, 0.2, 2, K.sand); return }
    for (let i = 0; i < GLAZED; i++) { const y = fl(i); if (y < y0) continue; sand(m); quad(m, x0 + 0.5, x1 - 0.5, y + 0.95, y + 2.75, MID + 0.04); panel(m); quad(m, x0 + 0.56, x1 - 0.56, y + 1.01, y + 2.69, MID + 0.07); if (ledged(i, turn) && !CORNICE.o.includes(i)) { sand(m); shelf(m, flat, LEDGE.map(([d, v]) => [d, y + v] as const)) } } return }
  if (q === 2) {
    if (k === 'w') { windows(m, 'small', path, y0, low, turn, seed); if (top > YG) { glazing(m, path, YG, top, seed, true); for (let i = GLAZED; fl(i) + 2.7 < top; i++) { const y = fl(i); paint(m, K.frame, 0.5); quad(m, cx - 0.55, cx + 0.55, y + 0.9, y + 2.1, MID + BOW + 0.05); panes(m, cx - 0.47, cx - 0.03, y + 0.98, y + 2.02, MID + BOW + 0.08, seed + i); panes(m, cx + 0.03, cx + 0.47, y + 0.98, y + 2.02, MID + BOW + 0.08, seed + i) } } return }
    if (k === 'V') { windows(m, 'small', [[x0, MID], [cx, MID]], y0, top, turn, seed); windows(m, 'small', [[cx, MID], [x1, MID]], y0, top, turn, seed + 5); return }
    windows(m, 'wide', flat, y0, top, turn, seed); return
  }
  // coarse: whole columns are single faces, storeys come from the pattern
  const small = k === 'w' || k === 'V', [ww, lo, hi] = small ? SMALL : WIDE, n = Math.round((FH - hi + lo) / FH * 14), z = MID
  panel(m); quad(m, x0, x1, y0, low, z); if (top > YG) { if (k === 'w') glazing(m, flat, YG, top, seed, false); else { grey(m); quad(m, x0, x1, YG, top, z) } }
  const up = k === 'w' ? low : top; for (const c of k === 'V' ? [x0 + w * 0.27, x1 - w * 0.27] : [cx]) { panes(m, c - ww / 2, c + ww / 2, y0, up, z + 0.03, seed); frames(m, small ? 'small' : 'wide', c, y0, up, z + 0.05); for (const [a, b, col] of [[y0, low, K.panel], [low, up, K.grey]]) if (b > a) bands(m, c - ww / 2 - 0.04, c + ww / 2 + 0.04, a, b, z + 0.08, hi - 0.02, n, col) }
  bands(m, x0, x1, y0, fl(turn), z + 0.16, 0.24, 2, K.sand); if (low > fl(turn)) bands(m, x0, x1, fl(turn), low, z + 0.16, 0.24 + FH, 1, K.sand, 2)
}
/** Which end of the scale a face gets. */
const rank = (t: Tower, f: Face): Q => f.minor ? 1 : t.fine.includes(f.side) ? 2 : 1
/** Massing of a column: dark openings and level bands laid on the wall, half a disc for the head of an arch. */
function mass(m: M, f: Face, k: Kind, x0: number, x1: number, y0: number, top: number, seed: number) {
  if (k === 'S') return; if (k === 'R') { paint(m, 0x66402f); quad(m, x0, x1, y0, top, 0.1); return }
  const w = x1 - x0, c = (x0 + x1) / 2, bal = k === 'B' || k === 'b' || k === 'c', round = f.z === 'o' ? k === 'w' || k === 'W' || k === 'P' || k === 'V' : false, r = w / 2, low = round ? YG + 0.3 : top, ww = k === 'w' ? 1.3 : bal ? w : 2.8
  if (k !== 'P') { if (k === 'w') bands(m, c - ww / 2, c + ww / 2, y0, low, 0.12, 1.5, 5, 0x454b4c); else { panes(m, c - ww / 2, c + ww / 2, y0, low, 0.12, seed, { tint: bal ? BLACK : TINT }); bands(m, bal ? x0 : c - ww / 2 - 0.1, bal ? x1 : c + ww / 2 + 0.1, y0, low, 0.24, bal ? -0.44 : 2.7, k === 'c' ? 6 : bal ? 3 : 5, K.wall) } }
  if (!round) return; panes(m, x0, x1, YG + 0.3, BASE.o - 0.35 - r, 0.12, seed, { joints: 1 }); const y = BASE.o - 0.35 - r, N = f.side === 'E' || f.side === 'W' ? 4 : 3, v = Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * i / N; return m.v(c + r * Math.cos(a), y + r * Math.sin(a), 0.12, 0, 0, 1, 0.5 + 0.5 * Math.cos(a), (y + r * Math.sin(a) - G0) / FH) }); for (let i = 1; i < N; i++) m.tri(v[0], v[i], v[i + 1])
}
function face(m: M, t: Tower, pl: Plan, f: Face, y0: number, near: boolean) {
  const a = pl.ring[f.i], b = pl.ring[(f.i + 1) % pl.ring.length], q = near ? rank(t, f) : 0; if (!q && (f.minor || f.inward)) return
  along(m, a, b, L => {
    const S = f.s, inner = f.z === 'i', top = inner ? fl(35) : BASE.o, seed = t.seed + f.i * 5
    if (!q) { rib(m); for (const v of f.side === 'E' || f.side === 'W' ? inner ? [35] : [30, 21] : [30]) quad(m, -0.4, L + 0.4, fl(v) - 0.5, fl(v), 0.5); if (inner) panes(m, 0.4, L - 0.4, top + 0.3, BASE.i - 0.2, 0.1, seed, { u: 12, joints: 2 }); S.forEach(([k, u, v], i) => mass(m, f, k, u, v, y0, top, seed + i)); return }
    if (f.z === 'p') { recess(m); quad(m, 0, L, y0, CROWN.p, 0); S.forEach(([k, u, v], i) => strip(m, f, k, u, v, G0, fl(TOP), q, seed + i)); cornice(m, 0, L, 139.75, 0.12, 0.35, 0, 1); if (S.length > 1) for (const x of [S[0][2] + 0.45, S[S.length - 1][1] - 0.6]) line(m, x, y0, 139.35, 0.1, 0x9c907c); return }
    // piers, full height, stone below and plaster above
    let x = 0; const pier = (u: number, v: number) => { if (v - u < 0.02) return; if (y0 < YS) { stone(m); quad(m, u, v, y0, YS, 0) } wall(m); quad(m, u, v, YS, top, 0) }, ends: [number, number][] = []; for (const [, u, v] of S) { pier(x, u); ends.push([x, u]); x = v } pier(x, L); ends.push([x, L])
    S.forEach(([k, u, v], i) => strip(m, f, k, u, v, y0, top, q, seed + i))
    if (inner) { // the glazed band under the crown, between two corner piers
      const y = top + 0.15, e = 0.35; wall(m); quad(m, 0, e, top, BASE.i, 0); quad(m, L - e, L, top, BASE.i, 0); sides(m, e, L - e, y, BASE.i, 0, -0.22); panes(m, e, L - e, y, BASE.i, -0.22, seed, { u: 4, tint: BLACK, mirror: SHINE, lit: 0.2 }); bars(m, e, L - e, y, BASE.i, -0.15, 0.905, 2, K.dark); for (const v of [y + 1.75, y + 3.6]) { paint(m, K.dark, 0.5); quad(m, e, L - e, v, v + 0.12, -0.12) } }
    for (const [z0, z1, round] of zones(f, y0)) {
      if (z1 !== BASE.o) cornice(m, 0, L, z1 + 0.1, z1 === top ? 0.5 : 0.6, 0.75, f.ends ?? 0, q); if (!round) { wall(m); continue }
      const mat = z1 <= YS ? stone : wall, foot = z1 < 60, peak = z1 - (z1 === BASE.o ? 0.35 : 0.72)
      S.forEach(([k, u, v], i) => {
        if (k === 'R' || k === 'B' || k === 'F') { mat(m); quad(m, u, v, z1 - (z1 === BASE.o ? 0.5 : 0.6), z1, 0); return }
        arch(m, u, v, peak, z1, q === 2 ? foot ? 10 : 8 : 5, { mat, soffit: q === 2 && foot ? -MID : 0, band: q === 2 ? 0.2 : 0, key: q === 2 && foot })
        // the blocks an arch springs from, across the whole pier on both sides
        if (q === 2) { sand(m); const s = peak - (v - u) / 2; for (const j of [i, i + 1]) { const [p, r] = ends[j], done = j === i && i > 0 && !['R', 'B', 'F'].includes(S[i - 1][0]); if (r - p > 0.05 && !done) quad(m, p, r, s - 0.36, s, 0.07) } }
      })
    }
  })
}
/** The narrow openings between two blocks of plan A: a beam every second storey under a small arch, one tall arch in the stone part, a low one at the foot. */
function slot(m: M, pl: Plan, i: number, y0: number, near: boolean) {
  const n = pl.ring.length; along(m, pl.ring[i], pl.ring[(i + 3) % n], L => {
    if (!near) { bands(m, 0, L, YS, fl(28), -0.35, -0.4, 3, K.wall); return }
    const z = -0.35; for (let f = STONE + 2; f <= 26; f += 2) { const y = fl(f); wall(m); quad(m, 0, L, y - 0.4, y + 0.45, z); under(m, 0, L, y - 0.4, z - 0.6, z); over(m, 0, L, y + 0.45, z - 0.6, z) }
    const frame = (p: number, top: number, foot: number, w: number, mat: (m: M) => unknown) => { mat(m); quad(m, 0, w, foot, top, z); quad(m, L - w, L, foot, top, z); arch(m, w, L - w, p, top, 10, { mat, z, soffit: 0.5, band: 0.28, key: true }); mat(m); sides(m, w, L - w, foot, p - (L / 2 - w), z, z - 0.5); sand(m); quad(m, 0, w, p - L / 2 + w - 0.4, p - L / 2 + w, z + 0.07); quad(m, L - w, L, p - L / 2 + w - 0.4, p - L / 2 + w, z + 0.07) }
    wall(m); for (const u of [0, L - 0.55]) quad(m, u, u + 0.55, YS, fl(28) - 0.4, z + 0.03); sides(m, 0.55, L - 0.55, YS, fl(28) - 0.4, z + 0.03, z - 0.5); frame(fl(30) - 0.8, fl(30), fl(28) - 0.4, 0.55, wall); frame(YS - 0.9, YS, fl(4), 0.9, stone); frame(fl(4) - 0.9, fl(4), fl(2), 0.9, stone); stone(m); quad(m, 0, 0.9, y0, fl(2), z); quad(m, L - 0.9, L, y0, fl(2), z); quad(m, 0.9, L - 0.9, fl(1) - 0.2, fl(2), z)
    for (const f of [30, 10, 4, 2]) cornice(m, 0, L, fl(f), 0.4, 0.6, 0, 1)
  })
}
/** The canyon of plan A between the two inner blocks: five storeys of stone with one tall arch across it. */
function canyon(m: M, pl: Plan, i: number, y0: number, near: boolean) {
  along(m, pl.ring[i], pl.ring[i + 3], L => {
    const top = fl(6), peak = fl(5) + 1.4, w = 2.6, z = -0.5, r = L / 2 - w; stone(m); quad(m, 0, w, y0, top, z); quad(m, L - w, L, y0, top, z); arch(m, w, L - w, peak, top, near ? 14 : 3, { mat: stone, z, soffit: near ? 1.2 : 0, band: near ? 0.42 : 0 })
    if (!near) return; stone(m); sides(m, w, L - w, y0, peak - r, z, z - 1.2)
    // piers of the portal: raised frame, the block the arch springs from, a small opening at the ground; keystone
    for (const u of [w / 2, L - w / 2]) { sand(m); quad(m, u - w / 2, u + w / 2, peak - r - 0.5, peak - r + 0.05, z + 0.09); for (const s of [-0.75, 0.65]) quad(m, u + s, u + s + 0.1, fl(2) + 0.6, fl(4) - 0.6, z + 0.05); for (const y of [fl(2) + 0.6, fl(4) - 0.7]) quad(m, u - 0.65, u + 0.65, y, y + 0.1, z + 0.05); paint(m, K.rim, 0.7); quad(m, u - 0.75, u + 0.75, G0 + 0.3, G0 + 2.3, z + 0.05); paint(m, K.dark, 0.6); quad(m, u - 0.6, u + 0.6, G0 + 0.45, G0 + 2.15, z + 0.08) }
    sand(m); m.box(L / 2, peak - 0.1, z + 0.12, 0.7, 1.1, 0.35, 'n'); cornice(m, 0, L, top, 0.75, 1, 0, 1); cornice(m, 0, w, fl(2), 0.35, 0.5, 0, 1); cornice(m, L - w, L, fl(2), 0.35, 0.5, 0, 1)
  })
}
/** Plan B: the deep recesses of the front stand open behind one screen with a tall arch and a low one at the foot. */
function screen(m: M, pl: Plan, i: number, y0: number, near: boolean) {
  along(m, pl.ring[i], pl.ring[i + 3], L => {
    const z = -0.6, w = 1.6, N = near ? 14 : 3, side = (foot: number, top: number, p: number) => { stone(m); quad(m, 0, w, foot, top, z); quad(m, L - w, L, foot, top, z); arch(m, w, L - w, p, top, N, { mat: stone, z, soffit: near ? 0.9 : 0, band: near ? 0.34 : 0, key: near }); if (near) { const s = p - L / 2 + w; stone(m); sides(m, w, L - w, foot, s, z, z - 0.9); sand(m); quad(m, 0, w, s - 0.45, s, z + 0.08); quad(m, L - w, L, s - 0.45, s, z + 0.08) } }
    side(fl(3), YS, YS - 0.9); if (near) { side(y0, fl(3), fl(3) - 0.9); cornice(m, 0, L, YS, 0.8, 1, 0, 1); cornice(m, 0, L, fl(3), 0.6, 0.8, 0, 1); stone(m); over(m, 0, L, YS + 0.1, z - 0.9, z + 0.6) } else { sand(m); quad(m, 0, L, YS - 0.6, YS, 0) }
  })
}
type Edge = 'o' | 'i' | 'p'
/** What stands on each edge of the plan: crown of an outer block, of an inner one, or the plain parapet of a recess. */
function edges(pl: Plan): Edge[] { const n = pl.ring.length, e: Edge[] = Array(n).fill('o'); for (const f of pl.faces) if (f.z === 'i') for (const d of [-1, 0, 1]) e[(f.i + d + n) % n] = 'i'; else if (f.z === 'p') e[f.i] = 'p'; return e }
/** Points of edges i..j pushed outwards by d, mitred at the corners between them; the two ends stay on the walls they run into. */
function shifted(r: readonly P[], i: number, count: number, d: number): P[] {
  const n = r.length, all = count === n, o: P[] = [], nor = (k: number): P => { const a = r[(k + n) % n], b = r[(k + 1 + n) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  for (let k = 0; k <= count; k++) { const p = r[(i + k) % n], g = !all && k === 0 ? nor(i) : nor(i + k - 1), h = !all && k === count ? nor(i + k - 1) : nor(i + k), c = d / Math.max(0.3, 1 + g[0] * h[0] + g[1] * h[1]); o.push([p[0] + (g[0] + h[0]) * c, p[1] + (g[1] + h[1]) * c]) } return o
}
/** Runs of edges that carry the same crown: first edge, how many. */
function runs(e: Edge[]): [number, number, Edge][] { const n = e.length, s = e.findIndex((k, i) => k !== e[(i + n - 1) % n]); if (s < 0) return [[0, n, e[0]]]; const o: [number, number, Edge][] = []; for (let k = 0; k < n; k++) { const i = (s + k) % n, l = o[o.length - 1]; if (l && l[2] === e[i]) l[1]++; else o.push([i, 1, e[i]]) } return o }
/** Crowns: stepped cornice that flares out, pale rim, the parapet's inner side with its small buttresses. */
function crown(m: M, pl: Plan, near: boolean) {
  if (!near) { const n = pl.ring.length, all = runs(edges(pl)), lid = (p: readonly P[], y: number) => { m.look({ tex: TEX.plaster_stained, col: K.deck, rough: 0.9, age: 0.45 }); m.cap(p, y) }
    lid(all.flatMap(([i, c, k], j): P[] => k === 'o' ? shifted(pl.ring, i, c, FLARE).slice(0, c === n ? n : c + 1) : Array.from({ length: c }, (_, q) => pl.ring[(i + q) % n]).slice(all[(j + all.length - 1) % all.length][2] === 'o' ? 1 : 0)), CROWN.o)
    for (const [i, c, k] of all) { if (k === 'p') continue; const A = shifted(pl.ring, i, c, 0), B = shifted(pl.ring, i, c, FLARE); rib(m); for (let j = 0; j < c; j++) m.quad([A[j][0], BASE[k], A[j][1]], [A[j + 1][0], BASE[k], A[j + 1][1]], [B[j + 1][0], CROWN[k], B[j + 1][1]], [B[j][0], CROWN[k], B[j][1]])
      if (k === 'i') { const p = B[c], q = B[0]; m.quad([p[0], CROWN.o, p[1]], [q[0], CROWN.o, q[1]], [q[0], CROWN.i, q[1]], [p[0], CROWN.i, p[1]]); lid(B.slice(0, c + 1), CROWN.i) } } return }
  for (const [i, c, k] of runs(edges(pl))) {
    const b = BASE[k], t = CROWN[k], h = t - b, F = FLARE, prof: [number, number][] = k === 'p' ? [[0, t]] : [[0, b - 0.12], [0.16, b - 0.1], [0.16, b + 0.1], [F * 0.86, b + h * 0.66], [F * 0.86, b + h * 0.76], [F, b + h * 0.78], [F, t]]
    const R = prof.map(p => shifted(pl.ring, i, c, p[0])), strip = (A: P[], ya: number, B: P[], yb: number) => { for (let j = 0; j < c; j++) m.quad([A[j][0], ya, A[j][1]], [A[j + 1][0], ya, A[j + 1][1]], [B[j + 1][0], yb, B[j + 1][1]], [B[j][0], yb, B[j][1]]) }
    for (let s = 0; s + 1 < prof.length; s++) { if (k === 'p') recess(m); else rib(m); strip(R[s], prof[s][1], R[s + 1], prof[s + 1][1]) }
    const I = shifted(pl.ring, i, c, -0.28); paint(m, K.rim, 0.85, 0.55); strip(R[R.length - 1], t, I, t); for (let j = 0; j < c; j++) { const p = I[j], q = I[j + 1]; m.quad([q[0], DECK, q[1]], [p[0], DECK, p[1]], [p[0], t, p[1]], [q[0], t, q[1]]) }
    const J = shifted(pl.ring, i, c, -0.42); m.look({ tex: PATTERN.bars, pitch: 1.81, fill: 2 / 14, col: K.rim, rough: 0.85 }, BUCKET.CUT); for (let j = 0; j < c; j++) { const p = J[j], q = J[j + 1]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 3) m.quad([q[0], DECK, q[1]], [p[0], DECK, p[1]], [p[0], t - 0.3, p[1]], [q[0], t - 0.3, q[1]]) }
  }
}
/** Roof: white deck behind the parapet, grey floors of the pits, tall plain lift rooms with a rim, tanks, solar tables tilted to the south. The rows of tables were counted on pictures 12, 26 and 32, single places are a guess. */
function roof(m: M, t: Tower, pl: Plan, near: boolean) {
  const lid = () => m.look({ tex: TEX.concrete, col: K.slab, rough: 0.95, age: 0.7 }), flat = (u: number, w: number, a: number, b: number, y: number) => m.quad([u - a / 2, y, w + b / 2], [u + a / 2, y, w + b / 2], [u + a / 2, y, w - b / 2], [u - a / 2, y, w - b / 2])
  if (near) { m.look({ tex: TEX.plaster_stained, col: K.deck, rough: 0.9, age: 0.45 }); m.cap(grow(pl.ring, -0.27), DECK) }
  for (const [u, w, a, b, h] of near ? pl.rooms : pl.rooms.filter(r => r[2] > 5)) { const y = DECK, H = h; wall(m); m.box(u, y, w, a, H, b, 'bt'); if (!near) { lid(); flat(u, w, a, b, y + H); continue }
    paint(m, K.rim, 0.85, 0.6); m.box(u, y + H - 0.3, w, a + 0.5, 0.5, b + 0.5, 'bt'); under(m, u - a / 2 - 0.25, u + a / 2 + 0.25, y + H - 0.3, w - b / 2 - 0.25, w + b / 2 + 0.25); m.box(u, y + H - 0.1, w, a - 0.1, 0.3, b - 0.1, 'bt'); lid(); flat(u, w, a + 0.5, b + 0.5, y + H + 0.2)
    for (const s of [-1, 1]) { const x = u + s * (a / 2 + 0.03); for (const v of [-0.32, 0.06]) { m.look({ col: 0x5c5f5f, rough: 0.6 }); m.push().move(x, y, w + v * b).turn(s * 90); quad(m, -0.55, 0.55, 0.05, 2.15, 0.02); quad(m, 1.6, 2.6, 2.6, 3.4, 0.02); m.look({ col: 0xb9b6ae, rough: 0.6 }); quad(m, 3.1, 3.22, 0, H - 0.4, 0.12); quad(m, 3.45, 3.53, 0, H - 0.4, 0.1); m.pop() } }
    if (a > 5) for (const [du, dw, c, d] of [[-0.2, -0.28, 3.4, 2.6], [0.18, 0.22, 2.6, 4.2]]) { paint(m, K.slab, 0.9, 0.7); m.box(u + du * a, y + H + 0.2, w + dw * b, c, 0.7, d) } }
  if (!near) { m.look({ col: K.solar, rough: 0.3 }); for (const [u, w, a, b] of pl.panels.slice(0, 3)) flat(u, w, a, b, CROWN.o + 0.2); return }
  lid(); for (const [u, w, a, b] of pl.pits) flat(u, w, a, b, DECK + 0.04)
  // tables stand level with the south, whichever way the tower is turned
  const south = Math.cos(t.turn * Math.PI / 180) > 0 ? 1 : -1
  for (const [u, w, a, b] of pl.panels) { if (t.sign && u > 9 && w < -24) continue; const n = Math.max(1, Math.round(a / 6.3)), rows = Math.max(1, Math.round(b / 4.6))
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const W = a / n - 0.35, D = b / rows * 0.94; m.push().move(u - a / 2 + (i + 0.5) * a / n, DECK, w - b / 2 + (j + 0.5) * b / rows); if (south < 0) m.turn(180); const lo = 0.35, hi = 1.45, h = W / 2, d = D / 2, T = (z: number): number => z > 0 ? lo : hi
      m.look({ col: K.solar, rough: 0.22, metal: 0.2, age: 0.35 }); m.quad([-h, T(1), d], [h, T(1), d], [h, T(-1), -d], [-h, T(-1), -d]); m.look({ tex: PATTERN.mesh, pitch: 1.076, fill: 1 / 14, col: 0x6f7f92, rough: 0.4 }, BUCKET.CUT); m.quad([-h, T(1) + 0.03, d], [h, T(1) + 0.03, d], [h, T(-1) + 0.03, -d], [-h, T(-1) + 0.03, -d])
      m.pop() } }
  // the sign (edge.ts) begins above the crown: its legs down to the deck
  if (t.sign) along(m, [23.6, -25.9], [17.4, -39.4], L => { m.look({ col: 0x8f9293, rough: 0.6, metal: 0.4 }); for (let k = 0; k <= 4; k++) m.box(0.15 + k * (L - 0.3) / 4, DECK, -0.12, 0.16, 3.6, 0.16, 'bt') })
}
/** Lowest ground at the foot of a tower, a little below it so that nothing floats. */
const footOf = (t: Tower, ctx: Ctx) => { let y = 1e9; for (const [u, w] of PLANS[t.plan].ring) { const p = out(t, u, w); y = Math.min(y, ctx.ground.base(p[0], p[1])) } return y - 0.5 }
const place = (m: M, t: Tower, f: () => void) => { m.push().move(t.at[0], 0, t.at[1]).turn(t.turn); f(); m.pop() }
/** The pieces of near(), for index.ts: one tower is spread over several frames. 0 to 2 the fine faces, 3 all other faces and walls, 4 roof, crown and what stands between the blocks. */
export const PIECES: readonly number[] = [0, 1, 2, 3, 4]
/** The whole massing, or one piece of near(). */
export function tower(m: M, ctx: Ctx, t: Tower, near: boolean, piece = -1) {
  const pl = PLANS[t.plan], y0 = footOf(t, ctx), n = pl.ring.length, has = new Set(pl.faces.map(f => f.i)), kind = edges(pl); place(m, t, () => {
    let k = 0; for (const f of pl.faces) { const fine = near && rank(t, f) === 2, at = fine ? k++ % 3 : 3; if (piece < 0 || at === piece) face(m, t, pl, f, y0, near) }
    if (piece < 0 || piece === 3) for (let i = 0; i < n; i++) if (!near || !has.has(i)) along(m, pl.ring[i], pl.ring[(i + 1) % n], L => {
      if (near) { stone(m); quad(m, 0, L, y0, YS, 0) } wall(m); quad(m, 0, L, near ? YS : y0, BASE[kind[i]], 0)
      if (near && kind[i] !== 'p' && L > 11) strip(m, { i, side: 'N', z: 'p', s: [], minor: true }, 'S', L * 0.45, L * 0.45 + 1.1, YS, fl(TOP), 1, t.seed + i) }) // windows in the sides of the recesses: seen on 26 and 32. guess: their place
    if (piece < 0 || piece === 4) { for (const s of pl.slots) slot(m, pl, s.i, y0, near); if (pl.canyon) canyon(m, pl, pl.canyon, y0, near); for (const i of pl.tall ?? []) screen(m, pl, i, y0, near); crown(m, pl, near); roof(m, t, pl, near) }
  })
}
/** What is only worth drawing for a rider at the foot of a tower: stubs of the beams at the balconies of the lower storeys, and what people keep there. guess: which flat has what */
export function close(m: M, _ctx: Ctx, t: Tower) {
  const pl = PLANS[t.plan], cloth = [0xb4472f, 0x3e6a8c, 0xd8c9a0, 0x6f7f4a, 0xc7c9cc, 0x8d4a6a]
  place(m, t, () => { for (const f of pl.faces) if (rank(t, f) === 2) along(m, pl.ring[f.i], pl.ring[(f.i + 1) % pl.ring.length], () => { for (const [k, x0, x1] of f.s) if (k === 'B' || k === 'b') for (let i = 0; i < 7; i++) {
    const y = fl(i), h = rnd(t.seed * 1.3 + f.i * 7.7 + i * 3.1), g = rnd(t.seed + f.i * 2.9 + i * 5.3), at = x0 + 0.8 + g * (x1 - x0 - 2.4); { wall(m); quad(m, x0, x0 + 0.42, y + 2.3, y + 2.76, MID + 0.03); under(m, x0, x0 + 0.42, y + 2.3, DEEP, MID + 0.03) }
    if (h < 0.3) { paint(m, 0xd9dad6, 0.5); m.box(x1 - 0.6, y + 0.05, -1.35, 0.84, 0.6, 0.34, 'bne'); paint(m, K.dark, 0.6); quad(m, x1 - 0.96, x1 - 0.46, y + 0.11, y + 0.59, -1.17) } // outdoor unit of the air conditioner
    if (h > 0.2 && h < 0.45) for (let c = 0; c < 3; c++) { const x = at + c * 0.55; paint(m, cloth[Math.floor(g * 97 + c * 5) % 6], 0.95); quad(m, x, x + 0.48, y + 1.25 + 0.14 * (c % 2), y + 2.25, -0.95) } // washing on a line
    if (h > 0.7 && h < 0.84) for (let c = 0; c < 2; c++) { const x = x0 + 0.7 + (c + 0.3 * g) * (x1 - x0 - 1.4) / 1.4; m.look({ tex: TEX.lawn, col: [0x5a7436, 0x48642f][c], rough: 0.9, tri: true }); m.lathe(x, y + 0.5, -0.64, [[0.12, 0], [0.34, 0.42], [0.03, 0.95]], 5) } } }) }) // plants in pots behind the railing
}
