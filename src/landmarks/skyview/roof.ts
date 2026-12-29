// Roofs, read off air picture 20: mint-green cooling towers in four blocks, stair cores, air handlers, solar tables, window-cleaning crane; on Skyview 10
// also two pitches and a terrace. Places in metres from the north-west corner (along the screen, inwards), about 1 m. Heights over the slab are a guess.
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { block, COL, COPE, DECK, flat, rnd, site, T10, tone, type Tower, WALL } from './frame'
type R4 = readonly [number, number, number, number]
const PLAN = {
  10: { cores: [[16.5, 23.5, 11, 29, 3.6], [118, 126, 10, 29, 3.6]], cool: [55, 90, 6, 31], air: [[24, 6], [31, 6], [38, 6], [46, 6], [98, 6], [105, 7], [113, 6]], sun: [[1.5, 12.5, 8, 26], [129, 141, 8, 22]], crane: [3, 24] },
  20: { cores: [[20.5, 24.5, 10, 27, 3.4], [124.5, 131.5, 9, 28, 3.4]], cool: [58, 92, 7, 28], air: [[30, 7], [38, 7], [46, 7], [98, 6], [106, 6], [113, 5], [120, 5]], sun: [[8, 27, 27, 39], [127, 147, 25, 38]], crane: [147, 27] },
} as const
export function roof(m: Mesher, t: Tower, near = true) {
  const p = PLAN[t.id], L = t.L, W = t.W, y = DECK
  site(m, t, () => {
    m.look({ tex: TEX.concrete, col: t.id === 20 ? 0xd3d0c7 : 0xa9a69e, rough: 0.9, age: 0.6 }); flat(m, 0.4, L - 0.4, -W + 0.4, WALL, y)
    // Pale stepped coping, stands on the outline.
    m.look({ tex: TEX.plaster_clean, col: 0xc4c3bd, rough: 0.8, age: 0.5 }); block(m, 0, 1.1, y, COPE, -W, WALL, 'bws'); block(m, L - 1.1, L, y, COPE, -W, WALL, 'bes'); block(m, 1.1, L - 1.1, y, COPE, -W, -W + 1.1, 'bnwe'); block(m, 1.1, L - 1.1, y, COPE - 0.02, WALL - 1, WALL, 'bswe')
    if (near) { block(m, 1.1, 2.2, y, COPE - 0.6, -W + 1.1, WALL - 1, 'bw'); block(m, L - 2.2, L - 1.1, y, COPE - 0.6, -W + 1.1, WALL - 1, 'be'); block(m, 2.2, L - 2.2, y, COPE - 0.6, -W + 1.1, -W + 2.2, 'bnwe') }
    m.look({ tex: TEX.plaster_stained, col: 0xbdbab1, rough: 0.85, age: 0.6 }); for (const [a, b, c, d, h] of p.cores) { block(m, a, b, y, y + h, -d, -c); if (near) { block(m, a - 0.3, b + 0.3, y + h, y + h + 0.25, -d - 0.3, -c + 0.3, ''); m.look({ col: 0x6a6f72, rough: 0.6 }); block(m, a + 1, b - 1, y + h + 0.25, y + h + 1.7, -d + 3, -d + 8); m.look({ tex: TEX.plaster_stained, col: 0xbdbab1, rough: 0.85, age: 0.6 }) } }
    // Cooling towers: four blocks across the roof, two rows of fans on each.
    const [a, b, c, d] = p.cool, w = (b - a) / 4; for (let i = 0; i < 4; i++) { const x0 = a + i * w + 0.7, x1 = a + (i + 1) * w - 0.7; m.look({ col: COL.tower, rough: 0.6, age: 0.4 }); block(m, x0, x1, y + 1.1, y + 4.6, -d, -c); if (!near) continue
      m.look({ col: 0x4b5552, rough: 0.9 }); block(m, x0 + 0.4, x1 - 0.4, y, y + 1.1, -d + 0.4, -c - 0.4, 'bt'); for (const x of [x0 - 0.01, x1 + 0.01]) for (let q = 0; q < 5; q++) { const z0 = -d + 0.4 + q * (d - c - 0.8) / 5, z1 = z0 + (d - c - 0.8) / 5 - 0.5; m.look({ col: 0x3e5a4b, rough: 0.9 }); if (x < x0) m.quad([x, y + 1.3, z0], [x, y + 1.3, z1], [x, y + 3.1, z1], [x, y + 3.1, z0]); else m.quad([x, y + 1.3, z1], [x, y + 1.3, z0], [x, y + 3.1, z0], [x, y + 3.1, z1]) }
      for (let q = 0; q < 5; q++) for (const f of [0.27, 0.73]) { const x = x0 + (x1 - x0) * f, z = -c - (q + 0.5) * (d - c) / 5; m.look({ col: tone(COL.tower, 0.95 + rnd(q + i * 7) * 0.1), rough: 0.6 }).lathe(x, y + 4.6, z, [[1.5, 0], [1.38, 0.75]], 8); m.look({ col: 0x2f3533, rough: 0.9 }).lathe(x, y + 5.32, z, [[1.36, 0], [0.02, 0.02]], 8) } }
    if (near) for (const [u, q] of p.air) { m.look({ tex: TEX.galvanised, col: 0xa8adb0, rough: 0.5, metal: 0.5 }); block(m, u - 2.6, u + 2.6, y + 0.4, y + 2.7, -q - 1.6, -q + 1.6, ''); m.look({ col: 0x474c50, rough: 0.8 }); block(m, u - 1.8, u - 0.6, y + 2.7, y + 3.1, -q - 0.7, -q + 0.7); block(m, u + 0.6, u + 1.8, y + 2.7, y + 3.1, -q - 0.7, -q + 0.7) }
    for (const [s0, s1, s2, s3] of p.sun) if (near) tables(m, [s0, s1, s2, s3], y); else { m.look({ col: 0x27364f, rough: 0.25 }); flat(m, s0, s1, -s3, -s2, y + 1.2) }
    if (t === T10) pitches(m, y, near)
    if (near) crane(m, p.crane[0], -p.crane[1], y, t.id === 20 ? 1 : -1)
  })
}
/** Solar tables that lean to the south. */
function tables(m: Mesher, [a, b, c, d]: R4, y: number) {
  const n = Math.max(2, Math.round((b - a) / 3.1)), w = (b - a) / n; for (let i = 0; i < n; i++) { const x0 = a + i * w, x1 = x0 + w - 0.75; m.look({ tex: TEX.ceramic_tile, col: 0x22324c, rough: 0.2, metal: 0.1, age: 0.2 }).quad([x0, y + 1.5, -c], [x1, y + 0.8, -c], [x1, y + 0.8, -d], [x0, y + 1.5, -d]); m.look({ col: 0x9da1a3, rough: 0.5, metal: 0.5 }).quad([x0, y + 0.1, -d], [x0, y + 0.1, -c], [x0, y + 1.49, -c], [x0, y + 1.49, -d]).quad([x0, y + 1.47, -d], [x1, y + 0.77, -d], [x1, y + 0.77, -c], [x0, y + 1.47, -c]) }
}
/** Skyview 10: fenced green pitch in the north, striped lawn in the south, court in red and blue between, steel shade. */
function pitches(m: Mesher, y: number, near: boolean) {
  m.look({ tex: TEX.lawn, col: 0x4f7a3c, rough: 1, age: 0 }); flat(m, 7, 31, -40, -28, y + 0.05); for (let i = 0; i < 7; i++) { m.look({ tex: TEX.lawn, col: i & 1 ? 0x5d8a45 : 0x487238, rough: 1, age: 0 }); flat(m, 111 + i * 4, 115 + i * 4, -41, -27, y + 0.05) }
  m.look({ col: 0x9a4a3c, rough: 0.85 }); flat(m, 46, 61, -38, -30, y + 0.04); m.look({ col: 0x3f6d8c, rough: 0.85 }); flat(m, 49, 58, -36.5, -31.5, y + 0.06)
  if (!near) return; m.look({ col: 0xeeeeea, rough: 0.8 }); for (const [a, b, c, d] of [[7.6, 30.4, -39.5, -39.4], [7.6, 30.4, -28.6, -28.5], [18.95, 19.05, -39.4, -28.6], [111.6, 138.4, -40.5, -40.4], [111.6, 138.4, -27.6, -27.5], [124.95, 125.05, -40.4, -27.6]]) flat(m, a, b, c, d, y + 0.08)
  m.look({ col: 0x4f5557, rough: 0.5, metal: 0.4 }); for (const x of [6.8, 19, 31.2]) for (const z of [-40.2, -27.8]) block(m, x - 0.05, x + 0.05, y, y + 4, z - 0.05, z + 0.05); for (const z of [-40.2, -27.8]) block(m, 6.8, 31.2, y + 3.92, y + 4, z - 0.04, z + 0.04, '')
  m.look({ col: 0x8f989b, rough: 0.5, metal: 0.3 }); for (let i = 0; i < 8; i++) block(m, 31.8 + i * 0.62, 32 + i * 0.62, y + 3.2, y + 3.45, -44, -28, ''); for (const z of [-43.5, -28.5]) for (const x of [32, 36.2]) block(m, x - 0.08, x + 0.08, y, y + 3.2, z - 0.08, z + 0.08)
}
/** Window-cleaning crane on the stair core, arm drawn in over the edge. */
function crane(m: Mesher, x: number, z: number, y: number, s: number) { m.look({ col: 0xd9d8d2, rough: 0.5, metal: 0.2 }); block(m, x - 1.5, x + 1.5, y + 1.6, y + 3.4, z - 1.2, z + 1.2, ''); m.look({ col: 0x6b7074, rough: 0.5, metal: 0.4 }); block(m, x - 1.7, x + 1.7, y, y + 1.6, z - 1.4, z + 1.4); m.bar([x, y + 3.2, z], [x + s * 3.6, y + 4.7, z], 0.22, 0.16, 5).bar([x + s * 3.6, y + 4.7, z - 2], [x + s * 3.6, y + 4.7, z + 2], 0.1, 0.1, 5) }
