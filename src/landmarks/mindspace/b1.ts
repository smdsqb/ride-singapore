// New Building 1 (finished outside 2026, north end of the park). Known: the REIT picture of March 2026 (NE corner) and an aerial of 21 Aug 2026 from the SE. Everything here
// is estimated: 6 to 7 open parking levels, a glass box, two storeys of white-edged ledges, a taller glass box with white fins, three thick slabs as a cornice; a field of
// cream louvre bands on the E face near its N end; the S face plain dark glass. guess: the W face is like the S face. The crane of August is left out (finished outside).
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { curtain, decks, each, face, growBy, hoarding, on, plant, roof, sides, slab, spot, type P, type Side } from './kit'
import { B1, G, type Draw } from './site'
/** Roof above the ground of the plot. estimated: range 92 to 108. THE height of this building, change it here only. */
export const HIGH = 100
const Y0 = 12, OPEN = 5.5 + 6 * 3.9, dark = { tint: 0x2a3f5c, mirror: 0.82, lit: 0.12, joints: 1, bay: 1.5, spandrel: 0.24 }, sky = { ...dark, tint: 0x7f9bb2 }
/** Corner of the hall cut out at the NE, ring of the decks, wall behind the open ground storey, and the columns that carry the decks down to the ground. */
const cutE = spot(B1[2], B1[3], 62, 0), cutN = spot(B1[3], B1[0], 16, 0), inner: P = [cutN[0], cutE[1]], PODIUM: P[] = [B1[0], B1[1], B1[2], cutE, inner, cutN]
/** Blue hoarding seen on the REIT picture; guess: its line. */
export const HOARD1: readonly P[] = [[-219, -678], [-208, -676], [-150, -676], [-131, -678]]
/** Three round columns of the tall hall at the NE corner. */
export const HALL1: readonly P[] = ([[2, 2], [8.5, 2], [2, 9]] as const).map(([a, b]): P => [B1[3][0] - a, B1[3][1] + b])
/** Underside of the first deck: where the ground comes closer to it than a rider's head, the edge beam is a wall. */
export const DECK1 = Y0 + 5.25, EDGE1 = PODIUM
/** Where the slope leaves less than 1.9 m under the edge beam: from a to b along a side. A low wall is drawn there and solids.ts stops you at it (guess: the wall). */
export const shut1 = (g: (x: number, z: number) => number) => sides(EDGE1).flatMap(q => { const out: { q: Side; a: number; b: number }[] = []; let from = -1; for (let x = 0; ; x = Math.min(q.L, x + 1)) { const shut = g(...spot(q.A, q.B, x, 0.6)) + 1.9 > DECK1, end = x >= q.L; if (shut && from < 0) from = x; if (from >= 0 && (!shut || end)) { if (x > from) out.push({ q, a: from, b: x }); from = -1 } if (end) return out } })
export const WALL1 = growBy(B1, s => s.i >= 2 ? -17 : -3)
export const COLUMNS: P[] = sides(PODIUM).flatMap(s => { const c = Math.max(1, Math.round((s.L - 2) / 8.6)); return Array.from({ length: c + 1 }, (_, i) => spot(s.A, s.B, 1 + (s.L - 2) * i / c, -0.75)) })
export const b1: Draw = (m, ctx, near) => {
  const g = G(ctx), top = Y0 + HIGH, pod = Y0 + OPEN, fh = (top - 3.2 - pod) / 14, [nw, sw, se, ne] = B1, y = (k: number) => pod + k * fh, tint = (i: number) => i >= 2 ? sky : dark
  each(m, WALL1, s => { m.look({ tex: near ? TEX.concrete : 0, col: 0xbab6ad, rough: 0.9, age: 0.3 }); face(m, 0, s.L, Y0 - 3, Y0 + 5.5, 0)
    if (!near) return; const mid = Math.floor(s.L / 17.2), at = (x: number, h: number) => { const [a, b] = spot(s.A, s.B, x, 0.3); return Math.max(g(a, b) + 0.12, Y0 - 3) + h } // guess: lobby in the middle, shutters and air louvres beside it
    for (let i = 0; i * 8.6 + 8 < s.L; i++) { const x = i * 8.6 + 1.6; if (i === mid) { m.glass(0x51636b, 0.35, 0.85, 31 + s.i, { rooms: ROOMS.lobby, joints: 1 }); face(m, x, x + 6.4, at(x + 3.2, 0), Y0 + 4.9, 0.06, 0, 0, 4, 1) } else if (i % 3 === 1) { m.look({ tex: TEX.shutter, col: 0x9aa0a3, rough: 0.55, metal: 0.4, age: 0.4 }); face(m, x + 1, x + 4.4, at(x + 2.7, 0), at(x + 2.7, 2.9), 0.06) } else { m.look({ tex: PATTERN.slats, pitch: 0.18, fill: 0.55, col: 0x8d9295, rough: 0.6 }, BUCKET.CUT); face(m, x, x + 5, Y0 + 3.6, Y0 + 4.9, 0.06) } } })
  // Open levels; at the NE corner they are cut away as a tall hall with three round columns and one floating slab.
  decks(m, near, PODIUM, Y0 + 5.5, 6, { fh: 3.9, beam: 1.15, col: 0xe6e5e0, every: 8.6, deep: 6, lights: false, seed: 1, tex: TEX.plaster_clean })
  // Under the first deck the ground storey stands open on the same columns (guess: drop-off and two-wheelers), with a ceiling and tube lights.
  if (near) { m.look({ tex: TEX.plaster_clean, col: 0xe6e5e0, rough: 0.85, age: 0.35 }); for (const [x, z] of COLUMNS) { const y0 = g(x, z) - 0.6; m.box(x, y0, z, 0.8, Y0 + 5.25 - y0, 0.8, 'bt') } m.look({ col: 0x8f8c85, rough: 0.9, age: 0.1, glow: 0.05 }).cap(PODIUM, Y0 + 5.24, false)
    m.look({ col: 0xf3f0e4, glow: 0.8 }); for (const [x, z] of COLUMNS) { const a = Math.min(-131, Math.max(-213.5, x)), b = Math.min(-690, Math.max(-758, z)); m.quad([a - 0.6, Y0 + 5.2, b], [a + 0.6, Y0 + 5.2, b], [a + 0.6, Y0 + 5.2, b + 0.15], [a - 0.6, Y0 + 5.2, b + 0.15]) } }
  m.look({ col: 0xe9e9e5, rough: 0.6 }).cap(B1, pod, false); for (const [x, z] of HALL1) { m.look({ col: 0xeceae5, rough: 0.6 }).bar([x, g(x, z) - 1, z], [x, pod, z], 0.75, 0.75, near ? 14 : 5) } slab(m, [cutN, inner, cutE, ne], Y0 + 5.5 + 3.9 * 3, 0.7, 0xeceae5)
  // Four storeys of glass, two with ledges, six with white fins, two between the cornice slabs: 14, with the ground storey and six decks 21 (estimated).
  each(m, B1, s => curtain(m, near, s, y(0), 4, fh, { ...tint(s.i), seed: 11 })); const inn = growBy(B1, () => -1.8); each(m, inn, s => curtain(m, near, s, y(4), 2, fh, { ...tint(s.i), seed: 12, joints: 2 })); const edge = growBy(B1, () => 0.12); for (const k of [4, 5, 6]) slab(m, edge, y(k) - 0.35, 0.7, 0xf0f1ef)
  const up = growBy(B1, s => s.i === 3 ? -3 : 0); each(m, up, s => { curtain(m, near, s, y(6), 6, fh, { ...tint(s.i), seed: 13 }); if (near && s.i >= 2) { m.look({ col: 0xf0f1ef, rough: 0.5, age: 0.15 }); const c = Math.round(s.L / 4.5); for (let i = 0; i <= c; i++) m.box(s.L * i / c, y(6), 0.18, 0.12, 6 * fh, 0.36, 'nbt') } })
  const back = growBy(B1, () => -2.2), cor = growBy(B1, () => 0.9); each(m, back, s => curtain(m, near, s, y(12), 2, fh, { ...tint(s.i), seed: 14, joints: 2 })); for (const k of [12, 13, 14]) slab(m, cor, y(k) - 0.5, 1, 0xf0f1ef)
  const core = growBy(B1, () => -8); each(m, core, s => { m.look({ tex: near ? TEX.corrugated : 0, col: 0xc9cdd0, rough: 0.6 }); face(m, 0, s.L, y(14), top, 0) }); roof(m, near, core, top); plant(m, near, -178, -728, 0, 26, 12, top - (near ? 1.1 : 0), 3, 1)
  // E face: twelve cream louvre bands over the full height above the decks, near the N end (counted on the REIT picture, +-1).
  each(m, B1, s => { if (s.i !== 2) return; const a = s.L * 0.6, b = s.L * 0.78, h = (y(14) - pod) / 12; m.look({ col: 0x6f6a60, rough: 0.8 }); face(m, a, b, pod, y(14), 0.95); m.look({ tex: near ? TEX.acp_panel : 0, col: 0xe2d8c4, rough: 0.6, age: 0.25 }); for (let k = 0; k < 12; k++) if (near) m.box((a + b) / 2, pod + k * h + h * 0.22, 1.1, b - a, h * 0.62, 0.7, 'n'); else face(m, a, b, pod + k * h + h * 0.22, pod + k * h + h * 0.84, 1.1) })
  hoarding(m, near, HOARD1, g, 2.6, 0x3f6fa8)
  if (near) for (const { q, a, b } of shut1(g)) on(m, q.A, q.B, () => { const n = Math.max(1, Math.round((b - a) / 2)), w = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + i * w, e = [x, x + w].map(t => g(...spot(q.A, q.B, t, 0))), lo = Math.min(...e) - 0.4, hi = Math.min(Math.max(...e) + 0.86, Y0 + 5.2), c = x + w / 2
    m.look({ tex: TEX.concrete, col: 0xbab6ad, rough: 0.9, age: 0.5 }).box(c, lo, -0.12, w, hi - lo, 0.24, 'b'); m.look({ tex: TEX.plaster_clean, col: 0xe6e5e0, rough: 0.85, age: 0.4 }).box(c, hi, -0.12, w, 0.08, 0.32, '') } })
}
