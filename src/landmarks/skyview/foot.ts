// Lobby storey on the terrace, west side: granite piers, glazed bays, living walls in a patchwork of greens and purple, two entrance bays.
import { ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { BAND, block, COL, face, flat, FOOT, GRID, rnd, site, TERRACE, tone, type Tower, WALL } from './frame'
type Kind = 'glass' | 'green' | 'door'
/** Bays from the north corner, seen on two photographs of 2023; both towers are alike. */
export const BAYS: readonly (readonly [number, number, Kind])[] = [[0, 10.6, 'glass'], [10.6, 21.5, 'glass'], [21.5, 53.5, 'green'], [53.5, 64, 'door'], [64, 86, 'green'], [86, 96.5, 'door'], [96.5, 128.5, 'green'], [128.5, 139.5, 'glass'], [139.5, 151, 'glass']]
const LEAVES = [0x46602f, 0x556f35, 0x3a4f2d, 0x78873a, 0x8c9546, 0x5f7a4d, 0x7b8b74, 0x452b44, 0x50344a, 0x415736]
export function lobby(m: Mesher, t: Tower) {
  const z = WALL, y0 = TERRACE, L = t.L
  site(m, t, () => {
    for (const [a, b, k] of BAYS) {
      if (k === 'glass') { const blind = t.id === 20 && a < 21; m.glass(blind ? 0xdfe6e4 : 0x3a4346, blind ? 0.3 : 0.5, 0.7, t.seed + a, { rooms: ROOMS.lobby, spandrel: 0.02, joints: 0 }); face(m, a, b, y0 + 0.3, BAND, z, a / 1.5, 0, b / 1.5, 1)
        m.look({ col: blind ? 0xecebe6 : 0x55595b, rough: 0.5 }); const n = 7; for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; block(m, x - 0.04, x + 0.04, y0 + 0.3, BAND, z, z + 0.12, 'bnt') } face(m, a, b, y0 + 3.3, y0 + 3.4, z + 0.13)
        m.look({ tex: TEX.granite_clad, col: COL.granite, rough: 0.4 }); block(m, a, b, y0, y0 + 0.3, z, z + 0.15, 'bn') }
      else if (k === 'door') { m.look({ col: 0x24211f, rough: 0.8 }); face(m, a, b, y0, BAND, z - 4); m.look({ tex: TEX.granite_clad, col: 0x6d5a50, rough: 0.4 }).quad([a, y0, z], [a, y0, z - 4], [a, BAND, z - 4], [a, BAND, z]).quad([b, y0, z - 4], [b, y0, z], [b, BAND, z], [b, BAND, z - 4]); flat(m, a, b, z - 4, z, y0 + 0.02)
        m.look({ col: 0xd8d2c4, rough: 0.8, glow: 0.3 }); flat(m, a, b, z - 4, z, BAND, false); m.glass(0xb7c4c2, 0.25, 1, t.seed + a, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); face(m, a + 1.5, b - 1.5, y0, y0 + 3.6, z - 3.95, 0, 0, 5, 1) }
      else { m.look({ col: 0x2a3320, rough: 1 }); face(m, a, b, y0, BAND, z)
        const d = a === 64 ? NaN : (a + b) / 2 - 0.4, v = a === 21.5 ? 30 : NaN
        for (let x = a + 0.6; x < b - 0.6; x += 1.22) for (let y = y0 + 0.35, j = 0; y < BAND - 0.4; y += 1.18, j++) { if (Math.abs(x + 0.6 - d) < 2 && j < 2 || Math.abs(x + 0.6 - v) < 1.5 && j < 3) continue
          const q = rnd(x * 1.9 + y * 5.1 + t.seed), c = rnd(Math.floor(x / 3.7) * 3.3 + j * 0.7 + t.seed); m.look({ tex: TEX.lawn, col: tone(LEAVES[Math.floor((q * 0.45 + c * 0.55) * LEAVES.length)], 0.85 + q * 0.3), rough: 1, age: 0 }); face(m, x, x + 1.2, y, Math.min(BAND, y + 1.16), z + 0.08 + q * 0.12, x, y) }
        if (d === d) { m.look({ col: 0xe8e7e1, rough: 0.5 }); block(m, d - 1.5, d + 1.5, y0, y0 + 2.5, z, z + 0.14, 'bn'); m.look({ col: 0x8f9192, rough: 0.5 }); face(m, d - 0.02, d + 0.02, y0, y0 + 2.35, z + 0.15); for (const x of [d - 0.25, d + 0.18]) face(m, x, x + 0.07, y0 + 0.95, y0 + 1.25, z + 0.16) }
        if (v === v) { m.look({ tex: TEX.shutter, col: 0xcfc4ac, rough: 0.6 }); block(m, v - 1.4, v + 1.4, y0, y0 + 3.4, z, z + 0.5, 'bn') } }
    }
    m.look({ tex: TEX.granite_clad, col: COL.granite, rough: 0.4, age: 0.3 }); for (const g of GRID) { if (g > 31 && g < 43 || g === 75 || g > 107 && g < 118) continue; const c = Math.min(L - 0.6, Math.max(0.6, g)); block(m, c - 0.6, c + 0.6, y0, BAND, z, -0.25, 'nbt') }
    block(m, 0, L, BAND, FOOT - 0.3, z, -0.2, 'n'); m.look({ col: 0x1f1e1d, rough: 0.85 }); face(m, 0, L, FOOT - 0.3, FOOT, z)
    // Lamps in the band, over the terrace.
    m.look({ col: 0xffe2b0, glow: 1 }); for (const g of GRID) { const c = Math.min(L - 1.6, g + 5.2); flat(m, c - 0.12, c + 0.12, -0.9, -0.66, BAND - 0.01, false) }
  })
}
