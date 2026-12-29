// Building 21 of the Mindspace park, N of the hotel garden, with the low annex and two canopies on its S side. Tenants on the map: Colruyt; Quadrant Technologies and Flechazo by their entries in map data.
// Outline: OSM way 297108912. Roof: 24 m of the raster's 26 m median for the parapet, plant floor over it. Annex and canopies: Overture outlines v1cb35e7409 and vd0eec572f1, both against the S wall.
// Counted in the owner's picture 17: 5 rows of windows over an open ground floor; W wall 17 upright windows between one wide window at each end; S wall 4 ribbons left and right of a tall dark slot, sign over it; annex 10 slits.
// guess: E wall as W wall, N wall as S wall without sign and slot.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { cheek, face, type Hole, on, type P, sheet, shelf } from './frame'
export const B21: readonly P[] = [[-177.1, -580.4], [-145.7, -573.9], [-133.2, -633.5], [-164.6, -640]] // SW SE NE NW
const F0 = 16, FH = 4, N = 5, ROOF = F0 + 6 * FH, PAR = 41
const grey = (m: Mesher, c = 0xa0a8ae) => m.look({ tex: TEX.acp_panel, col: c, rough: 0.6, metal: 0.1, age: 0.4 }), pale = (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: 0xc4c5c4, rough: 0.85, age: 0.4 })
const tint = (m: Mesher, seed: number, joints: number) => m.glass(0x2f5560, 0.6, 0.45, seed, { rooms: ROOMS.office, spandrel: 0, joints }), low = (ctx: Ctx, r: readonly P[]) => Math.min(...r.map(p => ctx.ground.base(p[0], p[1]))) - 0.5
/** Long wall: a wide window at each end, 17 upright windows between, 5 rows; under them the open, dark ground floor behind piers. x from the left end. */
function long(A: P, B: P, seed: number, wide0: number) {
  return (m: Mesher, ctx: Ctx, near = true) => on(m, A, B, L => {
    const w1 = 5, w2 = 5, a = wide0 + w1 + 1.1, b = L - 1.2 - w2 - 1.1, n = 17, u = (b - a) / n, g = low(ctx, [A, B]), H: Hole[] = [], z = 0.35
    const rows = Array.from({ length: N }, (_, r) => F0 + FH * (r + 1))
    if (near) { for (const y of rows) { H.push([wide0, wide0 + w1, y + 0.95, y + 3.2, z], [L - 1.2 - w2, L - 1.2, y + 0.95, y + 3.2, z]); for (let i = 0; i < n; i++) H.push([a + (i + 0.22) * u, a + (i + 0.78) * u, y + 0.8, y + 3.2, z]) } for (let i = 0; i < n; i += 2) H.push([a + (i + 0.3) * u, a + (i + 0.95) * u, 0, F0 + 2.9, 0.9]) }
    pale(m); sheet(m, 0, L, g, PAR, H)
    for (const [r, y] of rows.entries()) {
      tint(m, seed + r * 11, 1); const e = near ? -z : 0.04; face(m, wide0, wide0 + w1, y + 0.95, y + 3.2, e, 0, r, 3, r + 1); face(m, L - 1.2 - w2, L - 1.2, y + 0.95, y + 3.2, e, 30, r, 33, r + 1)
      if (!near) { tint(m, seed + r * 11, 0); face(m, a + 0.2, b - 0.2, y + 0.8, y + 3.2, 0.04, 4, r, 4 + n * 0.62, r + 1); continue }
      tint(m, seed + r * 11, 0); for (let i = 0; i < n; i++) face(m, a + (i + 0.22) * u, a + (i + 0.78) * u, y + 0.8, y + 3.2, -z, 4 + i * 0.5, r, 4.5 + i * 0.5, r + 1)
    }
    if (!near) { pale(m); for (let i = 0; i <= n; i++) face(m, a + (i - 0.22) * u, a + (i + 0.22) * u, rows[0] + 0.8, rows[N - 1] + 3.2, 0.08); return }
    m.look({ col: 0x46484a, rough: 0.8, age: 0.5 }); for (let i = 0; i < n; i += 2) face(m, a + (i + 0.3) * u, a + (i + 0.95) * u, g, F0 + 2.9, -0.9)
    m.look({ col: 0x9da0a1, rough: 0.7, age: 0.6 }); m.box(L - 1.2 - w2 - 0.55, g, 0.06, 0.14, PAR - g - 0.3, 0.14, 'nbt') // rain pipe beside the end bay
    m.look({ tex: TEX.concrete, col: 0xaaa9a5, rough: 0.9, age: 0.6 }); m.box(L / 2, F0 + FH - 0.35, 0.08, L, 0.3, 0.2, 'new')
  })
}
export const west = long(B21[3], B21[0], 301, 1.4), east = long(B21[1], B21[2], 351, 1.2)
/** S wall: four ribbons on each side of the slot in the upper rows, the fifth row behind the canopies; N wall the same without slot. */
export function south(m: Mesher, ctx: Ctx, near = true) {
  on(m, B21[0], B21[1], L => ends(m, ctx, L, near, true)); on(m, B21[2], B21[3], L => ends(m, ctx, L, near, false))
}
function ends(m: Mesher, ctx: Ctx, L: number, near: boolean, front: boolean) {
  const g = low(ctx, B21), z = 0.4, c0 = L / 2 - 4.6, c1 = L / 2 + 4.6, s0 = L / 2 - 2.7, s1 = L / 2 + 2.7, l0 = 2.4, l1 = c0 - 0.9, r0 = c1 + 0.9, r1 = L - 2, H: Hole[] = [], rows = [1, 2, 3, 4, 5].map(r => F0 + FH * r), top = PAR + (front ? 0.5 : 0)
  if (near) { for (const y of rows) H.push([l0, l1, y + 1, y + 2.9, z], [r0, r1, y + 1, y + 2.9, z]); if (front) H.push([s0, s1, F0 + FH, PAR - 2.6, 0.9]) }
  grey(m); sheet(m, 0, L, g, PAR, H)
  for (const [r, y] of rows.entries()) { tint(m, 401 + r * 13 + (front ? 0 : 60), 1); for (const [a, b, u] of [[l0, l1, 0], [r0, r1, 10]] as const) face(m, a, b, y + 1, y + 2.9, near ? -z : 0.04, u, r, u + 5, r + 1) }
  if (!front) return
  tint(m, 477, 1); face(m, s0, s1, F0 + FH, PAR - 2.6, near ? -0.9 : 0.05, 0, 0, 3, 5) // tall slot over all floors
  if (!near) return
  grey(m, 0x848c93); for (const x of [c0 + 0.45, c1 - 0.45]) m.box(x, g, 0.18, 1.1, top - g, 0.5, 'nb'); m.box(L / 2, PAR - 2.6, 0.18, c1 - c0, top - PAR + 2.6, 0.44, 'nb') // piers and head of the slot
  m.look({ col: 0x3c4043, rough: 0.6, metal: 0.3 }); for (const y of rows.slice(1)) m.box(L / 2, y - 0.12, -0.8, s1 - s0, 0.45, 0.16, 'newb')
  // sign: round mark in outline and the name in plain letters
  m.look({ col: 0xf2f3f2, rough: 0.5, glow: 0.8, age: 0.1 }); const y = PAR - 1.5, x = L / 2 - 3.2, q = 16; for (let i = 0; i < q; i++) { const p = (k: number, r: number) => [x + Math.cos(k / q * Math.PI * 2) * r, y + 0.35 + Math.sin(k / q * Math.PI * 2) * r, 0.44] as const; m.quad(p(i, 0.42), p(i, 0.75), p(i + 1, 0.75), p(i + 1, 0.42)) }
  words(m, 'Quadrant', x + 1.05, y + 0.3, 0.42, 0.78, { w: 0.18, d: 0.06 }); words(m, 'Technologies', x + 1.08, y - 0.38, 0.42, 0.42, { w: 0.16, d: 0.05 })
}
/** Roof: parapet, plant floor set back on the W half with a dark board on its W side, solar panels, tanks, dishes. guess: sizes by eye. */
export function roof(m: Mesher, _c: Ctx, near = true) {
  on(m, B21[0], B21[1], L => { // x along the S wall, z in front of it: the building reaches to z -61
    const D = 60.9, t = 0.25; m.look({ tex: TEX.concrete, col: 0xa8a199, rough: 0.95, age: 0.7 }); m.quad([0, ROOF, 0], [L, ROOF, 0], [L, ROOF, -D], [0, ROOF, -D])
    pale(m); for (const [x0, x1, z0, z1] of [[0, L, -t, 0], [0, L, -D, -D + t], [0, t, -D, 0], [L - t, L, -D, 0]] as const) shelf(m, x0, x1, PAR, z0, z1, true)
    if (near) { m.quad([L - t, ROOF, -t], [t, ROOF, -t], [t, PAR, -t], [L - t, PAR, -t]).quad([t, ROOF, -D + t], [L - t, ROOF, -D + t], [L - t, PAR, -D + t], [t, PAR, -D + t]); cheek(m, t, ROOF, PAR, -D, 0, true); cheek(m, L - t, ROOF, PAR, -D, 0, false) }
    grey(m); m.box(9.2, ROOF, -16.5, 15, 4.6, 13, 'btw'); m.look({ col: 0x4a5056, rough: 0.6 }); m.quad([1.7, ROOF, -23], [1.7, ROOF, -10], [1.7, ROOF + 4.6, -10], [1.7, ROOF + 4.6, -23]); m.look({ tex: TEX.concrete, col: 0xb0a89c, rough: 0.95, age: 0.7 }); shelf(m, 1.7, 16.7, ROOF + 4.6, -23, -10, true)
    grey(m, 0x9aa3ab); m.box(24, ROOF, -15, 9, 3.2, 8, 'b'); m.box(22, ROOF, -33, 8, 3.6, 14, 'b'); if (!near) return
    m.look({ col: 0xf2f3f2, rough: 0.5, glow: 0.7, age: 0.1 }); // board on the W side: a round mark and a short word stand there, not readable
    on(m, [1.68, -21.5], [1.68, -11.5], () => { words(m, 'Quadrant', 2.6, ROOF + 2.2, 0.02, 1.15, { w: 0.18 }); const q = 16, x = 1.2, y = ROOF + 2.7; for (let i = 0; i < q; i++) { const p = (k: number, r: number) => [x + Math.cos(k / q * Math.PI * 2) * r, y + Math.sin(k / q * Math.PI * 2) * r, 0.03] as const; m.quad(p(i, 0.45), p(i, 0.85), p(i + 1, 0.85), p(i + 1, 0.45)) } })
    m.look({ col: 0x1d2b45, rough: 0.2, metal: 0.4 }); for (let i = 0; i < 5; i++) { const x = 1.6 + i * 1.75; m.quad([x, ROOF + 0.7, -1.6], [x + 1.6, ROOF + 0.7, -1.6], [x + 1.6, ROOF + 1.5, -5.4], [x, ROOF + 1.5, -5.4]) } for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) { const x = 2 + i * 4.7, z = -36 - k * 5.6; m.quad([x, ROOF + 2.4, z], [x + 4.5, ROOF + 2.4, z], [x + 4.5, ROOF + 3, z - 4.4], [x, ROOF + 3, z - 4.4]) }
    m.look({ tex: TEX.galvanised, col: 0x9da3a5, rough: 0.6, metal: 0.4 }); for (let k = 0; k < 4; k++) for (let i = 0; i <= 6; i += 2) m.box(1.95 + i * 4.68, ROOF, -38 - k * 5.6, 0.1, 2.6, 0.1, 'bt')
    m.look({ col: 0xe6e8e8, rough: 0.6, age: 0.4 }); for (const x of [19.6, 22.6]) m.bar([x, ROOF + 0.4, -3.8], [x, ROOF + 2, -3.8], 0.75, 0.75, 12, true); m.look({ col: 0x8d9195, rough: 0.6 }); for (let i = 0; i < 6; i++) m.box(26.8 + (i % 2) * 2, ROOF, -21.5 - (i >> 1) * 2.2, 1.1, 1.3, 1, 'b')
  })
}
/** Low annex in front of the S wall with ten slits, its terrace under two cream canopies with a wavy front edge. */
export const ANNEX = { x0: 0.8, x1: 32, d: 6.1, top: 21, tents: [[3.6, 15.2], [21.4, 32]] } as const
export function annex(m: Mesher, ctx: Ctx, near = true) {
  on(m, B21[0], B21[1], () => {
    const { x0, x1, d, top } = ANNEX, g = low(ctx, B21), H: Hole[] = near ? Array.from({ length: 10 }, (_, i) => { const x = x0 + 2.4 + i * 2.95; return [x - 0.22, x + 0.22, 17.4, 19.4, 0.3] as const }) : []
    grey(m, 0x99a0a5); m.push().move(0, 0, d); sheet(m, x0, x1, g, top + 0.9, H); m.look({ col: 0x2a2f33, rough: 0.4 }); for (const h of H) face(m, h[0], h[1], h[2], h[3], -0.3); m.pop()
    grey(m, 0x99a0a5); cheek(m, x0, g, top + 0.9, 0, d, false); cheek(m, x1, g, top + 0.9, 0, d, true); shelf(m, x0, x1, top + 0.9, d - 0.25, d, true); m.look({ tex: TEX.footpath_tile, col: 0xa49c90, rough: 0.9, age: 0.5 }); shelf(m, x0, x1, top, 0, d - 0.25, true); if (near) { grey(m, 0x99a0a5); m.quad([x1, top, d - 0.25], [x0, top, d - 0.25], [x0, top + 0.9, d - 0.25], [x1, top + 0.9, d - 0.25]) }
    for (const [a, b] of ANNEX.tents) { const n = near ? 10 : 2, w = (b - a) / n, y0 = top + 3.5, y1 = top + 2.3, zf = d + 0.35, dip = (i: number) => near && i % 2 ? 0.28 : 0; m.look({ tex: TEX.fabric, col: 0xe6dccb, rough: 0.85, age: 0.4 })
      for (let i = 0; i < n; i++) { const p = a + i * w, q = p + w; m.quad([p, y1 - dip(i), zf], [q, y1 - dip(i + 1), zf], [q, y0, 0.05], [p, y0, 0.05]); if (near) { m.quad([p, y0 - 0.02, 0.05], [q, y0 - 0.02, 0.05], [q, y1 - 0.02 - dip(i + 1), zf], [p, y1 - 0.02 - dip(i), zf]); m.quad([p, y1 - 0.35 - dip(i), zf + 0.01], [q, y1 - 0.35 - dip(i + 1), zf + 0.01], [q, y1 - dip(i + 1), zf + 0.01], [p, y1 - dip(i), zf + 0.01]) } }
      if (!near) continue; m.look({ col: 0x6b6f72, rough: 0.5, metal: 0.4 }); for (let i = 0; i <= 4; i++) m.box(a + 0.1 + (b - a - 0.2) * i / 4, top, d - 0.4, 0.09, 2.25, 0.09, 'bt')
      m.look({ tex: PATTERN.slats, col: 0xa88f6e, pitch: 0.1, fill: 0.7, rough: 0.9 }, BUCKET.CUT); m.quad([a, top + 0.9, d - 0.3], [b, top + 0.9, d - 0.3], [b, top + 1.9, d - 0.3], [a, top + 1.9, d - 0.3]) } // guess: roll-down blinds of cane, as the brown band under the canopies looks
  })
}
