import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { fine, on, type P, parapet, q, slab } from './frame'
import { punched, room, rows, tank } from './kit'
/**
 * The two white blocks of flats behind NCC House. Outlines from OpenStreetMap, 14 storeys of 3.3 m counted on picture 03 (roof at 48.5 +-1.5 m; the raster gives the lower one 38 m, both pictures show the same height).
 * North and south sides: white bands with columns of single windows between blank pale panels, grey pipe shafts. East and west ends: stacks of deep balconies in dark shade with grey parapets, a brick-red fin at the south corner.
 */
export const S14: readonly P[] = [[500.1, 123.1], [522.2, 123.6], [522.3, 117.1], [524.6, 117.2], [524.9, 108.4], [517.1, 108.2], [517.2, 106.3], [522.5, 106.4], [522.7, 98.8], [525, 98.8], [525.4, 85.3], [492.1, 84.5], [491.7, 97.6], [494.9, 97.7], [494.7, 106.1], [505.3, 106.3], [505.2, 108.1], [498.2, 107.9], [498, 116.3], [500.3, 116.4]]
export const N14: readonly P[] = [[487.4, 72.1], [526.8, 72.7], [527.1, 56.9], [509.3, 56.6], [509.3, 52.6], [526.2, 52.9], [526.4, 40.4], [520.7, 39.6], [483.5, 39], [483.3, 52.1], [499.7, 52.4], [499.6, 56.5], [487.6, 56.3]]
export const FH = 3.3, G = 5.4, TOP = G + 13 * FH
const WHITE = 0xe3e2e4, PALE = 0xcfcfd9, GREY = 0x8b8c8e, RED = 0x9a4a30
export function side(m: Mesher, ring: readonly P[], i: number, seed: number) {
  const A = ring[i], B = ring[(i + 1) % ring.length], end = Math.abs(B[1] - A[1]) > Math.abs(B[0] - A[0]), white = () => { m.look({ tex: 18, col: WHITE, rough: 0.88, age: 0.75 }) }, y1 = TOP + 1.1
  on(m, A, B, L => {
    // ground floor: parking behind pillars
    m.look({ tex: 18, col: 0x4a4a4a, rough: 0.95, age: 0.8 }); q(m, 0, L, 0.8, G, 0, 0, 0)
    if (L < 2.6) { white(); q(m, 0, L, G, y1, 0); return }
    if (end && L > 6) {
      white(); q(m, 0, L, G, y1, 0); m.glass(0x20262a, 0.35, 0.5, seed, { spandrel: 0.3, rooms: ROOMS.flat, joints: 1 }); q(m, 1.1, L - 0.9, G, TOP, 0.04, 0, 0, Math.round(L / 2.2), 13)
      for (let k = 0; k < 13; k++) { const y = G + k * FH; m.look({ tex: 18, col: k % 2 ? GREY : 0x97989a, rough: 0.88, age: 0.9 }); if (fine()) { slab(m, 1, L - 0.8, y - 0.14, y + 0.95, 1.25, 1.37, ''); m.look({ tex: 18, col: 0xa3a3a1, rough: 0.9, age: 0.8 }); slab(m, 1, L - 0.8, y - 0.14, y, 0, 1.25, 'n') } else if (k % 2) q(m, 1, L - 0.8, y - 0.14, y + 0.95, 1.2) }
      m.look({ tex: 18, col: RED, rough: 0.85, age: 0.7 }); slab(m, 0, 1, G - 0.3, y1 + 0.4, 0, 1.5, 'n'); m.look({ tex: 18, col: 0x7a5744, rough: 0.88, age: 0.8 }); slab(m, L - 0.8, L, G - 0.3, y1, 0, 1.45, 'n'); return
    }
    const n = Math.max(1, Math.round(L / 3.7)), p = L / n, xs = Array.from({ length: n }, (_, k) => [p * (k + 0.5) - 0.55, p * (k + 0.5) + 0.55] as P)
    if (fine()) punched(m, 0, L, G, y1, xs, rows(G, FH, 13, 1, 1.25), white, { seed, flat: true }); else { white(); q(m, 0, L, G, y1, 0); m.glass(0x262d31, 0.3, 0.45, seed, { spandrel: 0.5, rooms: ROOMS.flat, joints: 0 }); xs.forEach(([a, b], k) => q(m, a, b, G, TOP, 0.03, k * 2 + 0.1, 0, k * 2 + 0.6, 13)) }
    // pale blank strips between the window columns, and a grey shaft of pipes
    for (let k = 0; k + 1 < n; k++) { const x = p * (k + 1); if ((k + seed) % 3 === 2) { m.look({ tex: 18, col: GREY, rough: 0.9, age: 0.9 }); slab(m, x - 0.6, x + 0.6, G, TOP + 0.4, 0, 0.12, 'nb'); if (fine()) { m.look({ col: 0xb8b8b2, rough: 0.6, age: 0.8 }); for (const d of [-0.3, 0, 0.3]) m.bar([x + d, G, 0.2], [x + d, TOP, 0.2], 0.06, 0.06, 4) } } else { m.look({ tex: 18, col: PALE, rough: 0.88, age: 0.8 }); slab(m, x - 0.95, x + 0.95, G, TOP + 0.8, 0, 0.16, 'nb') } }
    if (fine()) { m.look({ tex: 18, col: 0xd5d4d2, rough: 0.85, age: 0.9 }); for (const [a, b] of xs) for (let k = 0; k < 13; k++) slab(m, a - 0.12, b + 0.12, G + k * FH + 2.3, G + k * FH + 2.38, 0, 0.4, 'n') }
  })
}
export function roofs(m: Mesher, ring: readonly P[], at: readonly P[]) {
  parapet(m, ring, TOP, TOP + 1.1, 0.2, 0xc9c8c6, 0x84817b, 0xb9b7b2); for (const [i, p] of at.entries()) room(m, p[0], TOP, p[1], i % 2 ? 5.4 : 8, i % 2 ? 3 : 4.6, 5, i % 2 ? 0xdedddb : 0x9a9a98, 1); if (!fine()) return
  for (const [i, p] of at.entries()) for (let k = 0; k < 3; k++) tank(m, p[0] - 3 + k * 2, TOP, p[1] + (i % 2 ? 4.4 : -4.4), 0.7, 1.6, k === 1 ? 0xe4e4e0 : 0x24282b)
}
export const PIECES: readonly ((m: Mesher) => void)[] = [
  ...[0, 1, 2, 3].map(g => (m: Mesher) => { for (let i = g; i < S14.length; i += 4) side(m, S14, i, 80 + i) }), m => roofs(m, S14, [[511, 118], [515, 91], [503, 93], [505, 112]]),
  ...[0, 1, 2, 3].map(g => (m: Mesher) => { for (let i = g; i < N14.length; i += 4) side(m, N14, i, 110 + i) }), m => roofs(m, N14, [[510, 65], [516, 46], [496, 46], [495, 65]]),
]
