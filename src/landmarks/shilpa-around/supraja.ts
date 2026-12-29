import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { fine, ground, on, type P, parapet, q, slab } from './frame'
import { ac, punched, room, rows, shops, tank } from './kit'
/** Hotel Supraja Cyber View on the main road opposite Shilpakala (OpenStreetMap way 361360308; name read on picture 27). Long pale box, white terrace roof, a high plain wall along its road edge, a stair house at each end. Height: raster 16.3 m.
 * guess: road front (no picture shows it), shops on the ground floor, number of windows. */
export const HOTEL: readonly P[] = [[-253.9, -1594.6], [-224.5, -1570.1], [-216.3, -1579.8], [-245.7, -1604.4]]
export const Y1 = 39.2
const G = 23.2, S = 27.2, FH = 3, PALE = 0xd2cec4
export function hotel(m: Mesher, ctx: Ctx, only = -1) {
  const lo = Math.min(...HOTEL.map(p => ground(ctx, p))) - 1
  for (let i = 0; i < 4; i++) { if (only >= 0 && i !== only) continue; on(m, HOTEL[i], HOTEL[(i + 1) % 4], L => { const n = Math.round(L / 3.3), p = L / n, xs = Array.from({ length: n }, (_, k) => [p * (k + 0.5) - 0.75, p * (k + 0.5) + 0.75] as P), top = Y1 + (i ? 0.9 : 2.4), pale = () => { m.look({ tex: 18, col: i ? PALE : 0xc8c9c4, rough: 0.88, age: 0.8 }) }
    if (i === 0) { m.look({ tex: 20, col: 0x8f8b83, rough: 0.9, age: 0.8 }); q(m, 0, L, lo, G + 0.3, 0.01); shops(m, 0, L, G + 0.3, S, 8, 5, [0x7a2f2a, 0x28507a, 0x2f6b4a, 0xb98a2e]) } else { m.look({ tex: 18, col: 0xaaa69c, rough: 0.9, age: 0.9 }); q(m, 0, L, lo, S, 0, 0, lo) }
    punched(m, 0, L, S, top, xs, rows(S, FH, 4, 0.9, 1.35), pale, { seed: 90 + i }); if (!fine()) return
    m.look({ tex: 18, col: 0xb4b0a6, rough: 0.88, age: 0.8 }); for (let k = 0; k <= n; k++) slab(m, Math.max(0, k * p - 0.16), Math.min(L, k * p + 0.16), S, Y1 + 0.2, 0, 0.14, 'nb'); slab(m, 0, L, S - 0.12, S + 0.1, 0, 0.3, 'n'); slab(m, 0, L, Y1 + 0.1, Y1 + 0.28, 0, 0.2, 'n')
    for (let k = 0; k < n; k++) for (let f = 0; f < 4; f++) if ((k * 5 + f * 3 + i) % 4 === 0) ac(m, p * (k + 0.5), S + f * FH + 0.2, 0.02)
    m.look({ col: 0x8f8f88, rough: 0.6, age: 0.8 }); if (i) for (const x of [p, L - p]) m.bar([x + 0.3, G, 0.2], [x + 0.3, Y1, 0.2], 0.055, 0.055, 5)
    if (i === 0) { m.look({ col: 0x26324a, rough: 0.5, age: 0.3 }); slab(m, L / 2 - 8.6, L / 2 + 8.6, Y1 + 0.55, Y1 + 2.05, 0, 0.18, 'n'); m.look({ col: 0xf4efe2, glow: 0.8, rough: 0.5, age: 0 }); words(m, 'HOTEL SUPRAJA CYBER VIEW', L / 2, Y1 + 0.95, 0.19, 0.72, { w: 0.14, d: 0.05, mid: true }) } }) }
}
export function terrace(m: Mesher) {
  parapet(m, HOTEL, Y1, Y1 + 0.9, 0.2, 0xc2beb4, 0xc9c6bd, 0xb9b5ab); on(m, HOTEL[0], HOTEL[1], L => { m.look({ tex: 18, col: 0xb7b4ab, rough: 0.9, age: 0.9 }); m.quad([L, Y1, -0.22], [0, Y1, -0.22], [0, Y1 + 2.4, -0.22], [L, Y1 + 2.4, -0.22]).quad([0, Y1 + 2.4, 0], [L, Y1 + 2.4, 0], [L, Y1 + 2.4, -0.22], [0, Y1 + 2.4, -0.22]).quad([0, Y1, -0.22], [0, Y1, 0], [0, Y1 + 2.4, 0], [0, Y1 + 2.4, -0.22]).quad([L, Y1, 0], [L, Y1, -0.22], [L, Y1 + 2.4, -0.22], [L, Y1 + 2.4, 0])
    room(m, 4, Y1, -5, 5.5, 2.9, 7, 0xaeaaa1); room(m, L - 3.6, Y1, -4, 4.4, 2.7, 5, 0xb5b1a8); if (fine()) for (let k = 0; k < 4; k++) tank(m, 9.5 + k * 1.9, Y1, -10.6, 0.75, 1.6, k === 1 ? 0xe4e4e0 : 0x24282b) })
}
