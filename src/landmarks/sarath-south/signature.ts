import { letters } from '../../build/letters'
import { PANE } from '../../core/glass'
import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { along, dist, fine, ground, inset, on, type P, parapet, q, slab } from './frame'
import { room, tank } from './kit'
/**
 * Signature Towers on the mapped outline w356225670. Picture 38: two shop floors, then office floors in three blocks (3, 4 and 4 storeys), each set back a little behind a pale ledge; bands of near-black glass in a grey
 * panel frame, a glazed pavilion on the roof along the west edge, a plain grey lift shaft on the south side. Ledges read at 51, 64, 79 and 96 above datum with the solved camera (+-4 m); storeys of 3.75 m are a guess that fits them.
 */
export const RING: readonly P[] = [[-1986.2, -1885.3], [-1995.5, -1856.7], [-1960.1, -1845.3], [-1950.8, -1873.9]]
const FH = 3.75, G = 41.6, L1 = 51, BLOCKS: readonly (readonly [number, number, number])[] = [[L1, 3, 0], [L1 + 3 * FH, 4, 1.2], [L1 + 7 * FH, 4, 2.4]]
export const TOP = L1 + 11 * FH
const GREY = 0x85868a, PALE = 0xc6c7c6, panel = (m: Mesher, c = GREY) => m.look({ tex: 23, col: c, rough: 0.45, metal: 0.2, age: 0.5 })
function office(m: Mesher, side: number) {
  for (const [y0, n, d] of BLOCKS) { const R = d ? inset(RING, d) : RING; on(m, R[side], R[(side + 1) % 4], L => {
    const a = 3.6, b = side === 1 ? L * 0.55 : L - 3.6, y1 = y0 + n * FH
    panel(m); q(m, 0, a, y0, y1, 0, 0, y0); q(m, b, L, y0, y1, 0, b, y0); if (fine()) { panel(m, 0x9c9da0); for (const x of [2.3, b + 1]) slab(m, x, x + 0.7, y0, y1, 0, 0.12, 'nbt'); m.look({ col: 0x4b4d50, rough: 0.6 }); for (let k = 0; k <= n; k++) for (const [s, t] of [[0, 2.3], [b + 1.7, L]] as const) q(m, s, t, y0 + k * FH + 0.02, y0 + k * FH + 0.06, 0.012) }
    for (let k = 0; k < n; k++) { const y = y0 + k * FH
      m.glass(PANE.nearBlack[0], PANE.nearBlack[1], 0.5, 90 + side * 13 + k, { spandrel: 0, rooms: ROOMS.office, joints: 1 }); q(m, a, b, y + 1.05, y + FH - 0.15, -0.3, 0, k, (b - a) / 1.5, k + 0.9); panel(m, 0x6e6f72); slab(m, a, b, y - 0.15, y + 1.05, -0.3, 0.05, fine() ? 'n' : 'nbs'); if (!fine()) q(m, a, b, y - 0.15, y + 1.05, 0.05)
      if (fine()) { m.look({ col: 0xd9dad8, rough: 0.4, metal: 0.4 }); slab(m, a, b, y + 1.05, y + 1.11, 0, 0.1, 'n'); const x = a + (b - a) * [0.22, 0.6, 0.42, 0.8][k % 4]; slab(m, x - 0.05, x + 0.05, y + 1.05, y + FH - 0.15, -0.25, 0.1, 'nbt'); for (const x of [a, b]) m.quad([x, y + 1.05, x === a ? 0 : -0.3], [x, y + 1.05, x === a ? -0.3 : 0], [x, y + FH - 0.15, x === a ? -0.3 : 0], [x, y + FH - 0.15, x === a ? 0 : -0.3]) } }
    m.look({ tex: 17, col: PALE, rough: 0.6, age: 0.5 }); slab(m, -0.25, L + 0.25, y0 - 0.25, y0 + 0.12, -1.4, 0.35, 'n')
    // lift and stair shaft on the south side with a column of small windows
    if (side === 1) { const s = L * 0.6, t = L * 0.78; m.look({ tex: 18, col: 0xb9babb, rough: 0.8, age: 0.6 }); slab(m, s, t, y0 + 0.12, y1 + (d > 2 ? 3 : -0.25), 0, 1.6, 'nb'); if (fine()) for (let k = 0; k < n; k++) { m.look({ col: 0x24292c, rough: 0.3 }); for (const x of [s + 1.6, t - 2.4]) q(m, x, x + 0.8, y0 + k * FH + 1.2, y0 + k * FH + 2.4, 1.62) } }
  }) }
  if (side === 0) for (const [t, y, d, h] of [['INCOME TAX OFFICES', L1 + 7 * FH + 0.22, 2.4, 0.85], ['SIGNATURE TOWERS', L1 + 3 * FH - 1.15, 0, 0.75]] as const) { if (!fine()) break; const R = d ? inset(RING, d) : RING; on(m, R[0], R[1], L => { m.look({ col: 0xf1f1ee, rough: 0.5, glow: 0.8 }); letters(m, t, L / 2, y, 0.3 - (d ? 0.22 : 0.22), h, 0.12, 0.17) }) }
}
export const FLOORS = [0, 1, 2, 3].map(i => (m: Mesher) => office(m, i))
/** Shops: tall dark fronts with boards. Names from picture 38; which of the middle bays is whose is a guess. */
export function shops(m: Mesher) {
  for (let i = 0; i < 4; i++) on(m, RING[i], RING[(i + 1) % 4], L => {
    m.look({ tex: 22, col: 0x3a3b3e, rough: 0.35, age: 0.5 }); q(m, 0, L, 38.5, G + 0.35, 0); if (i > 1) { panel(m, 0x77787b); q(m, 0, L, G + 0.35, L1 - 0.25, 0); if (fine()) { m.look({ tex: 26, col: 0x8b9092, rough: 0.5, metal: 0.4, age: 0.7 }); for (const x of [6, 14, 22]) q(m, x, x + 4, G + 0.35, G + 4, 0.03) } return }
    const n = i ? 5 : 4, w = L / n, boards: readonly (readonly [string, number, number])[] = i ? [['JOYALUKKAS', 0x141414, 0xe6c27a], ['', 0x2a2b2e, 0], ['', 0x4b4c50, 0], ['', 0x4b4c50, 0], ['', 0x4b4c50, 0]] : [['BLUESTONE', 0x161d2b, 0xe9ecef], ['TANISHQ', 0x4a2f28, 0xe3c58c], ['', 0x232427, 0], ['JOYALUKKAS', 0x141414, 0xe6c27a]]
    boards.forEach(([t, c, f], k) => { const a = k * w, b = a + w; m.glass(0x2d3437, 0.35, 0.95, 60 + k + i * 9, { spandrel: 0, rooms: ROOMS.shop, joints: 0 }); q(m, a + 0.45, b - 0.45, G + 0.35, G + 4.2, -0.6, k * 3, 0, k * 3 + 2, 0.95); q(m, a + 0.45, b - 0.45, G + 5.9, L1 - 0.4, -0.25, k * 3, 1, k * 3 + 2, 1.95)
      m.look({ tex: 23, col: c, rough: 0.4, age: 0.4 }); slab(m, a, b, G + 4.2, G + 5.9, -0.6, 0.25, 'n'); m.look({ tex: 22, col: 0x54504c, rough: 0.35, age: 0.5 }); slab(m, a + 0.02, a + 0.45, G + 0.35, L1 - 0.25, -0.62, 0.1, 'nb'); slab(m, b - 0.45, b - 0.02, G + 0.35, L1 - 0.25, -0.62, 0.1, 'nb'); if (!fine()) return
      m.look({ col: 0x2c2e30, rough: 0.5, metal: 0.5 }); for (const u of [0.33, 0.5, 0.67]) slab(m, a + w * u - 0.04, a + w * u + 0.04, G + 0.35, G + 4.2, -0.6, -0.5, 'nbt'); slab(m, a + 0.45, b - 0.45, G + 2.9, G + 2.98, -0.6, -0.5, 'n'); for (const u of [0.25, 0.5, 0.75]) slab(m, a + w * u - 0.03, a + w * u + 0.03, G + 5.9, L1 - 0.4, -0.25, -0.17, 'nbt'); if (t) { m.look({ col: f, rough: 0.4, glow: 1 }); letters(m, t, (a + b) / 2, G + 4.72, 0.25, Math.min(0.75, 5.6 / t.length), 0.08, 0.17) } })
  })
}
export function roof(m: Mesher) {
  const R = inset(RING, 2.4); parapet(m, R, TOP, TOP + 1.1, 0.25, GREY, 0x8f8c86, PALE); for (const [y0, , d] of BLOCKS.slice(1)) { const o = d > 1.5 ? inset(RING, 1.2) : RING, i = inset(RING, d); m.look({ tex: 20, col: 0xa09d97, rough: 0.9, age: 0.7 }); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; m.quad([o[k][0], y0 + 0.13, o[k][1]], [o[n][0], y0 + 0.13, o[n][1]], [i[n][0], y0 + 0.13, i[n][1]], [i[k][0], y0 + 0.13, i[k][1]]) } }
  // pavilion: glass on a white grid
  on(m, R[0], R[1], L => { const a = 1.6, b = L - 1.2, z0 = -10.5, z1 = -1, y = TOP + 3.9; m.glass(0x8b999e, 0.55, 0.6, 7, { spandrel: 0, rooms: ROOMS.empty, joints: 0 }); q(m, a, b, TOP, y, z1, 0, 0, 12, 1); m.quad([a, y, z1], [b, y, z1], [b, y, z0], [a, y, z0], 0, 0, 12, 4); m.quad([b, TOP, z1], [b, TOP, z0], [b, y, z0], [b, y, z1], 0, 0, 5, 1); m.quad([a, TOP, z0], [a, TOP, z1], [a, y, z1], [a, y, z0], 0, 0, 5, 1); m.quad([b, TOP, z0], [a, TOP, z0], [a, y, z0], [b, y, z0], 0, 0, 12, 1); if (!fine()) return
    m.look({ col: 0xdfe1df, rough: 0.5, metal: 0.3 }); for (let i = 0; i <= 12; i++) { const x = a + (b - a) * i / 12; slab(m, x - 0.04, x + 0.04, TOP, y + 0.08, z1, z1 + 0.08, 'nb'); slab(m, x - 0.04, x + 0.04, y, y + 0.08, z0, z1, 'b') } for (let i = 0; i <= 4; i++) { const z = z0 + (z1 - z0) * i / 4; slab(m, a, b, y, y + 0.09, z - 0.04, z + 0.04, 'b') } slab(m, a, b, TOP + 1.9, TOP + 1.98, z1, z1 + 0.08, 'n') })
  on(m, R[1], R[2], L => { room(m, L - 7, TOP, -8, 7, 4.2, 6, 0xd8d8d4); if (fine()) for (const x of [L - 15, L - 13, L - 11]) tank(m, x, TOP, -5, 0.9, 1.9, 0xd9dad8) })
}
/** Paved forecourt to the road with low hedges in planters and bollards (picture 38). The paving lies on the ground in strips. */
export function forecourt(m: Mesher, ctx: Ctx) {
  const A = RING[0], B = RING[1], L = dist(A, B), D = 11, nx = fine() ? 10 : 3, nz = fine() ? 4 : 1; m.look({ tex: 5, rough: 0.88 })
  const v = (i: number, k: number): [number, number, number] => { const p = along(A, B, L * i / nx, 0.05 + D * k / nz); return [p[0], ground(ctx, p) + 0.025, p[1]] }
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) m.quad(v(i, k + 1), v(i + 1, k + 1), v(i + 1, k), v(i, k), L * i / nx, D * (k + 1) / nz, L * (i + 1) / nx, D * k / nz); if (!fine()) return
  for (const s of [4, 11.5, 19, 26]) for (const o of [5, 9.8]) { const p = along(A, B, s - 1.7, o), g = ground(ctx, p); on(m, p, along(A, B, s + 1.7, o), l => { m.look({ tex: 8, rough: 0.85, age: 0.7 }); slab(m, 0, l, g - 0.4, g + 0.45, -0.5, 0.5, 'b'); m.look({ tex: 13, col: 0x47602f, rough: 0.95, tri: true }); slab(m, 0.12, l - 0.12, g + 0.45, g + 1.05, -0.36, 0.36, 'b') }) }
}
