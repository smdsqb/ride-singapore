import type { Mesher } from '../../core/mesh'
import { words, wordsWidth } from '../../build/letters'
import { block, E, N, on, PE, PN, PW, ROOF, S, W } from './frame'
/** Names in plain lettering, no logo shapes. Places read off the owner's pictures and the night photos of August 2026; x along the face. Heights in world metres. */
const name = (m: Mesher, s: string, x0: number, x1: number, y: number, z: number, h: number, col: number, glow = 0.85, w = 0.15) => { const k = (x1 - x0) / wordsWidth(s, h, w, 0.2); m.look({ col, rough: 0.5, glow, age: 0.1 }); const at = (p: readonly number[]) => [x0 + p[0] * k, p[1], p[2]] as [number, number, number]; words({ quad: (a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]) => m.quad(at(a), at(b), at(c), at(d)) } as unknown as Mesher, s, 0, y, z, h, { w, d: 0, gap: 0.2 }) }
const board = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, col: number) => { m.look({ col, rough: 0.5 }); block(m, x0, x1, 0.2, z, y0, y1, 'n') }
const WHITE = 0xf1f3f4, GOLD = 0xd9a93a, BLUE = 0x3f6fe0, galaxy = (m: Mesher, x0: number, x1: number, z: number) => { const y = ROOF + 1.2, h = 2; board(m, x0 - 0.8, x1 + 0.8, ROOF + 0.4, ROOF + 4, z, 0x17181b); const u = (x1 - x0) / 6; name(m, 'GALA', x0, x0 + u * 3.9, y, z + 0.03, h, WHITE); name(m, 'X', x0 + u * 4.1, x0 + u * 4.95, y, z + 0.03, h, GOLD); name(m, 'Y', x0 + u * 5.1, x1, y, z + 0.03, h, WHITE) }
const realty = (m: Mesher, x0: number, x1: number, z: number) => { board(m, x0, x1, ROOF + 0.3, ROOF + 4.1, z, 0x17181b); name(m, 'AURO REALTY', x0 + 4, x1 - 1, ROOF + 1.3, z + 0.03, 1.9, WHITE) }
export const signs = (m: Mesher) => {
  on(m, W, S, () => {
    name(m, 'AUROBINDO', 6.5, 23.5, ROOF + 1.2, 0.55, 2, WHITE); realty(m, 85, 107, 0.6); galaxy(m, 178.8, 189.2, 0.6)
    // tenants on the first pale strip as read in the owner's picture; one small white box and three lower names were not readable and are left out
    const z = 2.6; name(m, 'zelis', 32.4, 36.4, 107.6, z, 1.3, WHITE); name(m, 'SOLENIS', 33.6, 40.2, 103.4, z, 1.1, WHITE); board(m, 30, 39.5, 85.6, 87.4, z + 0.05, 0x8c2230); name(m, 'IDFC FIRST Bank', 31.6, 39, 86, z + 0.08, 0.95, WHITE); name(m, 'COTIVITI', 31.6, 41, 65.6, z, 1.1, WHITE)
  })
  on(m, E, N, () => { galaxy(m, 6.2, 18.7, 0.6); realty(m, 101, 127, 0.6); name(m, 'AUROBINDO', 175, 191, ROOF + 1.2, 0.55, 2.1, BLUE) })
  on(m, N, W, () => name(m, 'AUROBINDO', 26, 37, ROOF + 1.4, 0.55, 1.4, WHITE))
  // LTIMindtree until 2025, LTM in orange-red on the photos of August 2026
  on(m, PE, PN, () => name(m, 'LTM', 62, 72.5, 90.9, 0.25, 3, 0xff4a22, 0.9, 0.2)); on(m, PN, PW, () => name(m, 'LTM', 21, 30, 90.9, 0.25, 2.7, 0xff4a22, 0.9, 0.2))
}
