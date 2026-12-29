import type { Mesher } from '../../core/mesh'
import { letters, words } from '../../build/letters'
import { on, type P, slab } from './frame'
import { orbit } from './grounds'
import { K, NE, NW, SE, SW, TOP } from './tower'
import { T1, TNE, TNW, TSW } from './twitza'
/**
 * Names on the towers. Order and storey of the tenant boards from the night photo (north side) and the aerial view (south side). Readable there or on the map: AURO REALTY, ArcelorMittal, iSprout, Storable.
 * The other boards cannot be read; they are drawn as plain lit bars and carry no name.
 */
const WHITE = 0xf3f5f6, lit = (m: Mesher, col = WHITE) => m.look({ col, rough: 0.5, glow: 1 })
const NORTH: readonly (readonly [k: number, text: string])[] = [[21, ''], [16, 'ArcelorMittal'], [15, ''], [14, ''], [13, ''], [12, ''], [11, 'iSprout'], [6, 'Storable'], [5, ''], [4, ''], [3, '']]
const SOUTH: readonly (readonly [k: number, text: string])[] = [[21, ''], [17, 'ArcelorMittal'], [16, ''], [15, ''], [14, ''], [13, 'iSprout'], [9, 'Storable'], [8, ''], [7, ''], [5, ''], [3, ''], [2, '']]
function column(m: Mesher, rows: readonly (readonly [number, string])[], x: number, side: number, h: number) {
  rows.forEach(([k, t], i) => { const y = K(k) + 1.1; if (t) { lit(m); words(m, t, x, y, 0.12, h, { mid: true, d: 0.1, w: 0.17 }); return } const w = 3.4 + (i * 37 % 17) / 7; lit(m, i % 5 === 2 ? 0xe9c13a : i % 7 === 6 ? 0xd9372e : WHITE); slab(m, x - w / 2, x + w / 2, y + 0.2, y + 0.2 + h * 0.5, 0.1, 0.18, 'n') })
  // the upright line of light beside the boards: one dash to a storey
  m.look({ col: 0xe8edf2, rough: 0.5, glow: 0.55 }); for (let k = 1; k < 23; k++) slab(m, x + side * 5, x + side * 5 + 0.16, K(k) + 0.5, K(k) + 2.6, 0.02, 0.1, 'nbt')
}
const name = (m: Mesher, A: P, B: P, x: number) => on(m, A, B, () => orbit(m, x, TOP - 3.75, 0.62, 2.9, 0.14, WHITE, 0xf3cf2e, 1))
export function signs(m: Mesher) {
  name(m, SE, NE, 32); on(m, NE, NW, () => column(m, NORTH, 29.5, -1, 1.25)); on(m, SW, SE, () => column(m, SOUTH, 28, -1, 1.25))
  // AURO REALTY on the louvred block at the north edge of the roof
  m.push().move(-700, TOP - 0.2, 376.7).turn(-8.6 + 180); m.look({ col: 0x24272a, rough: 0.7 }).box(0, 0, 3.3, 8.6, 3.2, 0.16, ''); lit(m); letters(m, 'AURO REALTY', 0, 0.35, 3.4, 0.8, 0.08, 0.17, 0.36); const c = [0, 2.1]; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, b = a + Math.PI / 5; m.quad([c[0], c[1], 3.42], [c[0] + Math.cos(a) * 0.62, c[1] + Math.sin(a) * 0.62, 3.42], [c[0] + Math.cos(b) * 0.62, c[1] + Math.sin(b) * 0.62, 3.42], [c[0], c[1], 3.42]) } m.pop()
}
/** TWITZA on the north edge, pwc on the grey shaft of the west side. */
export function twitzaSigns(m: Mesher) {
  on(m, TNE, TNW, L => { lit(m); letters(m, 'TWITZA', L - 14, T1 - 1.9, 0.45, 1.5, 0.12, 0.18, 0.42) }); on(m, TNW, TSW, () => { lit(m); words(m, 'pwc', 25.9, T1 - 14.6, 0.55, 3.2, { mid: true, d: 0.14, w: 0.2 }) })
}
