// The west face: upright panels of perforated, terracotta-coloured aluminium in front of glass and grey wall, with a mesh gangway at every storey between.
// Counted on the picture straightened to a plan (dossier): 64 modules = 128 panels, 22 storeys, 40 slots of four storeys, 5 openings.
import { PANE } from '../../core/glass'
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { block, COL, COPE, face, flat, FLOORS, IN, lev, OUT, PANELS, pitch, rnd, site, ST, tone, type Tower, tri, WALL } from './frame'
/** Slots: first storey, then for each slot the panel K. K and K - 1 are missing for four storeys; K is wide at the top and at the bottom of the slot, so its sides bulge at half height. */
export const SLOTS: readonly (readonly [number, readonly number[]])[] = [[16, [10, 20, 34, 44, 76, 86, 100, 110]], [14, [25, 49, 91, 117, 125]], [12, [6, 16, 40, 82, 106]], [10, [11, 29, 43, 77, 95, 111]], [8, [2, 20, 36, 52, 86, 102, 118]], [6, [25]], [4, [8, 16, 32, 40, 74, 82, 106, 122]]]
/** Openings: first and last storey, between panels 60 and 66 (8 m). */
export const VOIDS = [[4, 5], [8, 9], [12, 13], [16, 17], [20, 20]] as const, V0 = 60, V1 = 66
/** Glass behind the panels, the rest is grey wall; metres from the north corner. */
export const GLAZED = [[0, 21.3], [53.2, 99.3], [130.1, 151.3]] as const, SOLID = [[21.3, 53.2], [99.3, 130.1]] as const
const gone = new Uint8Array(PANELS * FLOORS); for (const [r, ks] of SLOTS) for (const k of ks) for (let i = 0; i < 4; i++) gone[k * FLOORS + r + i] = gone[(k - 1) * FLOORS + r + i] = 1; for (const [a, b] of VOIDS) for (let k = V0; k <= V1; k++) for (let r = a; r <= b; r++) gone[k * FLOORS + r] = 1
export const missing = (k: number, r: number) => gone[k * FLOORS + r] === 1
/** 1 where the panel is wide, 0 where it is narrow: it changes every two storeys, neighbours the other way round. */
export const open = (k: number, l: number) => { const q = (l + (k & 1) * 2) % 4; return q === 0 ? 1 : q === 2 ? 0 : 0.5 }
export const wide = (o: number) => 0.2 + 1.05 * o
/** Panels k0..k1-1: one sheet a storey in front, one for two storeys behind. The north edge stands out where a sheet is wide. */
export function panels(m: Mesher, t: Tower, k0: number, k1: number) {
  const p = pitch(t)
  site(m, t, () => { for (let k = k0; k < k1; k++) { const x = k * p + 0.02, own = 0.95 + rnd(k + t.seed) * 0.1
    for (let r = 0; r < FLOORS; r++) { if (missing(k, r)) continue; const a = open(k, r), b = open(k, r + 1), y0 = lev(r) + 0.012, y1 = lev(r + 1) - 0.012
      // Sheets that widen downwards look up and take more light; new sheets differ a little from their neighbours.
      m.look({ tex: TEX.acp_panel, col: tone(COL.panel, own * (0.965 + rnd(k * 3.1 + r * 7.7) * 0.07)), rough: 0.5, age: 0.25 }).quad([x, y0, IN + OUT * a], [x + wide(a), y0, IN], [x + wide(b), y1, IN], [x, y1, IN + OUT * b])
      if (r & 1) continue; const c = missing(k, r + 1) ? b : open(k, r + 2), y2 = missing(k, r + 1) ? y1 : lev(r + 2)
      m.look({ col: COL.panelBack, rough: 0.6, age: 0.3 }).quad([x + wide(a), y0, IN - 0.03], [x, y0, IN + OUT * a - 0.03], [x, y2, IN + OUT * c - 0.03], [x + wide(c), y2, IN - 0.03]) } } })
}
/** Wall behind the panels, gangways, lit slits at night. */
export function behind(m: Mesher, t: Tower) {
  const p = pitch(t), a = V0 * p, b = (V1 + 1) * p
  site(m, t, () => {
    const pane = (x0: number, x1: number, r0: number, r1: number, seed: number) => m.glass(...PANE.greyGreen, 0.4, t.seed + seed, { rooms: ROOMS.office, spandrel: 0.18, joints: 1 }) && face(m, x0, x1, lev(r0), Math.min(COPE, lev(r1)), WALL, x0 / 1.36, r0, x1 / 1.36, r0 + (Math.min(COPE, lev(r1)) - lev(r0)) / ST)
    pane(0, 21.3, 0, 22, 1); pane(130.1, t.L, 0, 22, 2); pane(53.2, a, 0, 22, 3); pane(b, 99.3, 0, 22, 4); let r = 0; for (const [v0, v1] of VOIDS) { pane(a, b, r, v0, 5); r = v1 + 1 } pane(a, b, r, 22, 5)
    m.look({ tex: TEX.acp_panel, col: COL.solid, rough: 0.6, age: 0.4 }); for (const [x0, x1] of SOLID) face(m, x0, x1, lev(0), COPE, WALL)
    for (let l = 0; l < FLOORS; l++) { m.look({ col: COL.steel, rough: 0.75, metal: 0.3 }); block(m, 0.05, t.L - 0.05, lev(l) - 0.32, lev(l), WALL, IN - 0.06, 'nwe'); if (l) face(m, 0.05, t.L - 0.05, lev(l) - 1.08, lev(l) - 0.32, WALL + 0.09) }
    // Coping rail the tips stand over.
    m.look({ col: 0xb9b7b0, rough: 0.5 }); block(m, 0, t.L, COPE - 0.35, COPE + 0.02, WALL - 0.6, WALL + 0.25, 'b')
  })
}
/** The five openings: recess with grey blinds at the back, white ceiling with lamps, glass rail. */
export function voids(m: Mesher, t: Tower) {
  const p = pitch(t), a = V0 * p, b = (V1 + 1) * p, zb = WALL - 2.6
  site(m, t, () => { for (const [v0, v1] of VOIDS) { const y0 = lev(v0), y1 = lev(v1 + 1) - 0.32
    m.look({ tex: TEX.shutter, col: 0x8c9196, rough: 0.6 }); face(m, a, b, y0, y1 - 0.9, zb); m.look({ col: 0x2e2f31, rough: 0.7 }); face(m, a, b, y1 - 0.9, y1, zb)
    m.look({ col: 0xd9d8d2, rough: 0.8, glow: 0.35 }); flat(m, a, b, zb, WALL, y1, false); m.look({ tex: TEX.footpath_tile, col: 0x8b8781 }); flat(m, a, b, zb, WALL, y0 + 0.02)
    m.look({ col: COL.solid, rough: 0.7 }).quad([a, y0, WALL], [a, y0, zb], [a, y1, zb], [a, y1, WALL]).quad([b, y0, zb], [b, y0, WALL], [b, y1, WALL], [b, y1, zb])
    m.look({ col: 0xfff3dc, glow: 1 }); for (let i = 0; i < 4; i++) flat(m, a + 1 + i * 2, a + 1.5 + i * 2, WALL - 1.6, WALL - 1.1, y1 - 0.02, false)
    m.look({ col: COL.steel, rough: 0.5, metal: 0.4 }); block(m, a, b, y0 + 1.05, y0 + 1.11, WALL + 0.02, WALL + 0.08); m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.12, col: COL.steel }, BUCKET.CUT); face(m, a, b, y0, y0 + 1.05, WALL + 0.05) } })
}
/** Warm lines of light in the gaps, broken, one to four storeys long, closer together low down (photograph of January 2021). guess: which gaps. */
export function slits(m: Mesher, t: Tower) {
  const p = pitch(t)
  site(m, t, () => { m.look({ col: 0xd6912f, rough: 0.6, glow: 1 }); for (let k = 0; k < PANELS - 1; k++) for (let r = Math.floor(rnd(k * 1.7 + t.seed) * 5); r < FLOORS - 1;) { const n = 1 + Math.floor(rnd(k * 5.3 + r) * 4), e = Math.min(FLOORS - 0.4, r + n), z = WALL + 0.06
    let ok = !(k >= V0 - 1 && k <= V1); for (let i = r; i < e && ok; i++) ok = !missing(k, i) && !missing(k + 1, i); if (ok && rnd(k * 9.1 + r * 3.3 + t.seed) < 0.62 - r * 0.014) { const x = (k + 1) * p - 0.2; face(m, x, x + 0.09, lev(r) + 0.05, lev(e) - 0.35, z) } r += n + 1 + Math.floor(rnd(k * 2.9 + r * 1.3) * (4 + r * 0.3)) } })
}
/** Edges of the low panels and the brackets that carry them, for who stands in front. */
export function edges(m: Mesher, t: Tower, k0: number, k1: number, rows = 4) {
  const p = pitch(t)
  site(m, t, () => { for (let k = k0; k < k1; k++) { const x = k * p + 0.02; for (let r = 0; r < rows; r++) { if (missing(k, r)) continue; const a = open(k, r), b = open(k, r + 1), y0 = lev(r), y1 = lev(r + 1), za = IN + OUT * a, zb = IN + OUT * b
    m.look({ col: tone(COL.panel, 0.82), rough: 0.5, age: 0.2 }).quad([x, y0, za - 0.05], [x, y0, za], [x, y1, zb], [x, y1, zb - 0.05]).quad([x + wide(a), y0, IN], [x + wide(a), y0, IN - 0.05], [x + wide(b), y1, IN - 0.05], [x + wide(b), y1, IN])
    if (r % 2 === 0 && k % 2 === 0) { const q = x + 0.1, y = y0 - 0.32; m.look({ col: COL.steel, rough: 0.6, metal: 0.4 }); tri(m, [q, y, WALL], [q, y - 0.55, WALL], [q, y, IN - 0.06]); tri(m, [q, y, IN - 0.06], [q, y - 0.55, WALL], [q, y, WALL]) } } } })
}
/** For far(): brown wall, dark gaps between the panels (a triangle between two wide places each), slots and openings. */
export function screenFar(m: Mesher, t: Tower) {
  const p = pitch(t)
  site(m, t, () => { m.look({ tex: TEX.acp_panel, col: tone(COL.panel, 0.93), rough: 0.55, age: 0.3 }); face(m, 0, t.L, lev(0), COPE + 0.6, 0); m.look({ col: 0x4a3a36, rough: 0.8 })
    // Gap: upright along the next panel, pointed towards this one where it is narrow.
    for (let k = 0; k < PANELS - 1; k++) for (let l = -2 * (k & 1); l < FLOORS; l += 4) { const x = (k + 1) * p, a = lev(Math.max(0, l)), b = l + 4 > FLOORS ? COPE + 0.6 : lev(l + 4); tri(m, [x, a, 0.1], [x, b, 0.1], [x - 0.95, Math.min(b, lev(l + 2)), 0.1]) }
    for (const [r, ks] of SLOTS) for (const k of ks) { const x = k * p, solid = SOLID.some(s => x > s[0] && x < s[1]); m.look({ col: solid ? COL.solid : 0x55636b, rough: solid ? 0.6 : 0.25 }); face(m, x - p - 0.25, x + p, lev(r), lev(r + 4), 0.16) }
    for (const [a, b] of VOIDS) { m.look({ col: 0x5d6266, rough: 0.6 }); face(m, V0 * p, (V1 + 1) * p, lev(a), lev(b + 1) - 0.4, 0.18) } })
}
