import { BUCKET, type Mesher, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { block, dist, face, g, mode, on, type P, PE, PN, PS, PW, rnd } from './frame'
import { disc } from './tower'
/**
 * The pale tower (LTIMindtree, signed LTM since 2026). Slab lines solved from the photo of August 2024: 94.5 on top, 4.17 m a storey, twelve glazed storeys, the lowest row of glass from 45.7;
 * under it a band of concrete and an open car-park podium of about 13 m. Roof edge 97.2.
 */
export const TOP = 97.2, SL = 94.5, SH = 4.17, N12 = 12, LOW = 45.7, BAND = 44.5
const yk = (k: number) => k === N12 ? LOW : SL - SH * k, GLASS_COL = 0x3f4c52, SPAN = 0x3f5c78, PALE = 0xcdcac3, LINE = 0xbfc3c2
const lit = (k: number, i: number) => { const r = rnd(k * 6.1 + i * 0.7); return r < 0.5 ? 0.9 : r < 0.8 ? 0.5 : 0.1 }
/** Ribbon glass from x0 to x1, storeys k0 to k1. The top row lies behind the roof edge. */
function ribbon(m: Mesher, x0: number, x1: number, k0: number, k1: number, near: boolean, first = 1.07) {
  if (!near) { m.glass(GLASS_COL, 0.55, 0.42, 71, { spandrel: 0.28 }); face(m, x0, x1, yk(k1), yk(k0), 0, x0 / 3.4, 0, x1 / 3.4, k1 - k0); return }
  for (let k = k0; k < k1; k++) { const y1 = yk(k), y0 = yk(k + 1), s = y0 + (k === N12 - 1 ? 0.15 : 0.95)
    m.glass(SPAN, 0.6, 0, 71, { spandrel: 0, rooms: ROOMS.dark }); face(m, x0, x1, y0, s, 0, x0 / 1.7, 0, x1 / 1.7, 0.2); face(m, x0, x1, y1 - 0.35, y1, 0, x0 / 1.7, 0.9, x1 / 1.7, 1)
    const half = (x0 + x1) / 2; for (const [i, a, b] of [[0, x0, half], [1, half, x1]] as const) { m.glass(GLASS_COL, 0.5, lit(k, i), 71 + k * 3 + i, { spandrel: 0.02 }); face(m, a, b, s, y1 - 0.35, 0, a / 1.7, k + 0.2, b / 1.7, k + 0.9) }
    m.look({ col: LINE, rough: 0.6, age: 0.3 }); block(m, x0, x1, 0, 0.16, y0 - 0.09, y0 + 0.09, 'nbew') }
  m.look({ col: 0x3a3f42, rough: 0.5, metal: 0.4 }); for (let x = x0 + first; x < x1 - 0.1; x += 1.7) { const a = yk(k1), b = yk(k0); face(m, x - 0.035, x + 0.035, a, b, 0.09); m.quad([x - 0.035, a, 0], [x - 0.035, a, 0.09], [x - 0.035, b, 0.09], [x - 0.035, b, 0]); m.quad([x + 0.035, a, 0.09], [x + 0.035, a, 0], [x + 0.035, b, 0], [x + 0.035, b, 0.09]) }
}
/** Open notches round the east corner: storeys 1, 4 and 8 from the top, 18 m along this face: tops at 90.4, 77.8 and 61.2. */
const NOTCH = [1, 4, 8]
export const paleEast = (m: Mesher) => on(m, PE, PN, l => {
  const near = mode.near; if (!near) { ribbon(m, 0, l, 0, N12, false); return }
  ribbon(m, 18, l, 0, N12, true, 1.07); let from = 0; for (const k of [...NOTCH, N12]) { if (k > from) ribbon(m, 0, 18, from, k, true); from = k + 1 }
  // light slab edges on the first 18 m, every storey (picture 08)
  m.look({ col: 0xd0d3d1, rough: 0.6, age: 0.3 }); for (let k = 1; k <= N12; k++) block(m, 0, 18, 0.16, 0.42, yk(k) - 0.17, yk(k) + 0.17, 'n')
  for (const k of NOTCH) { const y1 = yk(k), y0 = yk(k + 1), d = -4
    m.look({ col: 0x2c3a44, rough: 0.6 }); face(m, 0, 18, y0, y1, d); m.look({ col: 0x8f9593, rough: 0.8 }); m.quad([18, y0, d], [18, y0, 0], [18, y1, 0], [18, y1, d]); m.quad([0, y1 - 0.02, d], [18, y1 - 0.02, d], [18, y1 - 0.02, 0], [0, y1 - 0.02, 0]); m.quad([0, y0 + 0.02, 0], [18, y0 + 0.02, 0], [18, y0 + 0.02, d], [0, y0 + 0.02, d])
    m.glass(SPAN, 0.6, 0, 71, { spandrel: 0, rooms: ROOMS.dark }); face(m, 0, 18, y0, y1 - 1.9, 0, 0, 0, 10.6, 0.5); m.look({ col: 0xd9dbd8, rough: 0.7 }); for (const [a, b] of [[2, 3.6], [14.6, 16]]) block(m, a, b, -1.6, -0.1, y0, y1, 'btn') }
})
/** North-west face as in the night photos of 2026: the same ribbons. guess: the south-west face, seen in no picture, is drawn like it. */
export const paleWest = (m: Mesher) => { for (const [a, b] of [[PN, PW], [PW, PS]] as const) on(m, a, b, l => ribbon(m, 0, l, 0, N12, mode.near)) }
/** South-east side: pale plaster in two planes, two columns of small windows, a glass corner of 3.5 m with white slab edges at the east. */
export const paleSouth = (m: Mesher) => on(m, PS, PE, l => {
  const near = mode.near, c = l - 3.5; m.look({ tex: TEX.plaster_stained, col: PALE, rough: 0.85, age: 0.45 })
  // the two planes, 0.35 m apart, with openings for the windows where they are seen from near by
  const w = 0.75, col = (x0: number, x1: number, wx: number, z: number) => {
    if (!near) { face(m, x0, x1, BAND, TOP, z); return }
    face(m, x0, wx - w, BAND, TOP, z); face(m, wx + w, x1, BAND, TOP, z, wx + w - x0)
    for (let k = 0; k <= N12; k++) { const y1 = k ? yk(k - 1) - 2.9 : TOP, y0 = k === N12 ? BAND : yk(k) - 1.4; if (y1 > y0) face(m, wx - w, wx + w, y0, y1, z, wx - w - x0) }
  }
  col(0, 25.5, 13, 0); col(25.5, c, 40.7, 0.35); m.quad([25.5, BAND, 0], [25.5, BAND, 0.35], [25.5, TOP, 0.35], [25.5, TOP, 0]); m.quad([c, BAND, 0.35], [c, BAND, 0], [c, TOP, 0], [c, TOP, 0.35])
  for (const [wx, z] of [[13, 0], [40.7, 0.35]]) for (let k = 0; k < N12; k++) { const y1 = yk(k) - 1.4, y0 = yk(k) - 2.9; if (!near) { m.look({ col: 0x3a4145, rough: 0.4 }); face(m, wx - 0.75, wx + 0.75, y0, y1, z + 0.03); continue }
    m.look({ col: 0xb8b2a5, rough: 0.85 }); const d = z - 0.22; m.quad([wx - 0.75, y0, z], [wx - 0.75, y0, d], [wx - 0.75, y1, d], [wx - 0.75, y1, z]); m.quad([wx + 0.75, y0, d], [wx + 0.75, y0, z], [wx + 0.75, y1, z], [wx + 0.75, y1, d]); m.quad([wx - 0.75, y0, z], [wx + 0.75, y0, z], [wx + 0.75, y0, d], [wx - 0.75, y0, d]); m.quad([wx - 0.75, y1, d], [wx + 0.75, y1, d], [wx + 0.75, y1, z], [wx - 0.75, y1, z])
    m.glass(0x55636a, 0.4, 0.3, k * 5 + 3, { spandrel: 0.02 }); face(m, wx - 0.75, wx + 0.75, y0, y1, d, 0, k + 0.2, 1, k + 0.8) }
  if (!near) { m.glass(GLASS_COL, 0.55, 0.4, 71, { spandrel: 0.2 }); face(m, c, l, BAND, SL, 0, 0, 0, 1, 12) } else for (let k = 0; k < N12; k++) { const open = NOTCH.includes(k), y1 = yk(k), y0 = yk(k + 1); if (!open) { m.glass(GLASS_COL, 0.5, lit(k, 0), 71 + k * 3, { spandrel: 0.22 }); face(m, c, l, y0, y1, 0, 0, k, 2, k + 1) } else { m.look({ col: 0x2c3a44, rough: 0.6 }); face(m, c, l, y0, y1, -3.5); m.glass(SPAN, 0.6, 0, 71, { spandrel: 0, rooms: ROOMS.dark }); face(m, c, l, y0, y1 - 1.9, 0, 0, 0, 2, 0.5) } m.look({ col: 0xdedfdb, rough: 0.7 }); block(m, c, l + 0.15, 0, 0.35, y0 - 0.16, y0 + 0.16, 'nw') }
})
/** Roof edge, plant and the concrete band under the glass. */
export const paleTop = (m: Mesher) => {
  const R: P[] = [PS, PE, PN, PW], near = mode.near
  for (const [a, b] of [[PE, PN], [PN, PW], [PW, PS]] as const) on(m, a, b, l => { m.look({ col: 0x6d7274, rough: 0.6, age: 0.3 }); block(m, 0, l, -0.4, 0.2, SL, TOP, 'b'); m.look({ tex: TEX.concrete, col: 0xb6b3aa, rough: 0.9 }); block(m, 0, l, -0.5, 0.12, BAND, LOW, '') })
  on(m, PS, PE, l => { m.look({ tex: TEX.plaster_stained, col: PALE, rough: 0.85 }); face(m, l, 0, SL, TOP, -0.3); m.quad([0, TOP, 0.35], [l, TOP, 0.35], [l, TOP, -0.3], [0, TOP, -0.3]) })
  m.look({ tex: TEX.concrete, col: 0xe3e1da, rough: 0.9, age: 0.5 }).cap(R, SL + 0.3)
  // plant after pictures 08 and 19: north-east half empty and white, housings and ducts on the south-west half, two green units by the south corner. x from the east corner, z towards the south-west face
  on(m, PE, PN, () => { const B = SL + 0.3; for (const [x0, x1, z0, z1, h, c] of [[56, 66, -41, -23, 3, 0xa09d95], [48, 55.6, -46, -25, 3.5, 0xb9bab5], [40, 43, -33, -18, 2.6, 0xe0e2df], [32, 38.6, -31.6, -21, 4, 0x8f877c], [30.5, 47.6, -50, -33.4, 1.8, 0x9a9992], [24, 27, -33, -21, 4, 0x8f877c], [5, 21, -44, -29, 5, 0xaaa9a3]] as const) { m.look({ tex: near ? TEX.plaster_stained : 0, col: c, rough: 0.85, age: 0.5 }); block(m, x0, x1, z0, z1, B, B + h, 'b') }
    m.look({ col: 0x8dbb8e, rough: 0.6, age: 0.4 }); for (const x of [2, 8]) block(m, x, x + 4.6, -50, -46, B + 0.4, B + 3.6, 'b'); if (!near) return
    m.look({ col: 0x2b2e2c, rough: 0.7 }); for (const x of [2, 8]) for (const u of [1.2, 3.4]) disc(m, x + u, B + 3.63, -48, 0.95, 8); m.look({ tex: TEX.galvanised, col: 0xb9bebd, rough: 0.5, metal: 0.4 }); block(m, 21, 56, -28.4, -27.4, B + 2.2, B + 3.1, ''); block(m, 44.6, 45.6, -33, -20, B + 1, B + 1.9, ''); m.look({ col: 0xd8dad7, rough: 0.6 }); for (let i = 0; i < 9; i++) block(m, 56 + i * 1.1, 56.6 + i * 1.1, -50, -42, B, B + 2.4, 'b') })
}
/** Open parking decks on columns between the ground and the band; mesh railings (street survey of October 2026), dark inside. */
export const palePark = (m: Mesher, ctx: Ctx) => {
  const near = mode.near
  for (const [a, b] of [[PS, PE], [PE, PN], [PN, PW], [PW, PS]] as const) on(m, a, b, l => {
    const lo = Math.min(g(ctx, a), g(ctx, b)) - 0.6, hi = Math.max(g(ctx, a), g(ctx, b)); m.look({ col: 0x1f2224, rough: 0.9 }); face(m, 0, l, lo, BAND, -5.5)
    const n = Math.max(4, Math.round(l / 8.6)), dy = (BAND - hi) / 3; m.look({ tex: TEX.concrete, col: 0xb1aea6, rough: 0.9 })
    for (let k = 1; k < 3; k++) block(m, 0, l, near ? -5.5 : -0.4, 0, hi + dy * k - 0.25, hi + dy * k + 0.25, ''); for (let i = 0; i <= n; i++) { const x = Math.min(l - 0.4, Math.max(0.4, l * i / n)); block(m, x - 0.4, x + 0.4, -0.8, 0.06, lo, BAND, 'nbt') } if (!near) return
    m.look({ tex: PATTERN.mesh, pitch: 0.1, fill: 0.2, col: 0x5d6365 }, BUCKET.CUT); for (let k = 1; k < 3; k++) face(m, 0, l, hi + dy * k + 0.25, hi + dy * k + 1.35, -0.1); m.look({ col: 0x5d6365, rough: 0.5, metal: 0.5 }); for (let k = 1; k < 3; k++) block(m, 0, l, -0.14, -0.06, hi + dy * k + 1.33, hi + dy * k + 1.39, 'nb')
    m.look({ col: 0xeef2ef, glow: 0.75, rough: 0.5 }); for (let k = 1; k <= 3; k++) for (let i = 0; i < n; i++) { const x = l * (i + 0.5) / n, y = hi + dy * k - (k === 3 ? 0.06 : 0.31); m.quad([x - 0.6, y, -3.1], [x + 0.6, y, -3.1], [x + 0.6, y, -2.9], [x - 0.6, y, -2.9]) }
  })
}
export const paleLength = dist(PE, PN)
