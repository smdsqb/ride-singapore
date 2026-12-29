// Name of the mall and boards of the shops in plain lettering, where photos _2_hyd, _hyderabad, _kondapur, _20783 and pictures 37 and 40 show boards. No marks or logos.
import type { Mesher } from '../../core/mesh'
import { letters, textWidth } from '../../build/letters'
import { NE, SE, SW, on, slab } from './frame'
type Board = readonly [text: string, x0: number, x1: number, y0: number, y1: number, board: number, ink: number]
const W = 0xf4f4f0, K = 0x1c1e22
const EAST: Board[] = [['SHOPPERS STOP', 31.6, 39.4, 41.4, 43.2, K, W], ['M&S', 32.6, 34.6, 44.2, 45.8, W, K], ['LIFESTYLE', 40.3, 45.6, 44.3, 46.4, 0x7a4a33, W], ['WESTSIDE', 40.2, 44.4, 42.5, 43.9, 0x3b4048, W], ['SPAR', 47.6, 53.4, 44.6, 46.3, 0xc8202c, W], ['PANTALOONS', 45, 48.6, 42.6, 43.8, 0x1f93ad, W], ['TRENDS', 49, 51.4, 42.6, 43.8, K, W], ['MAX', 51.8, 54.4, 42.6, 43.8, 0x3a3f8f, W], ['HOME CENTRE', 55, 58.6, 41.2, 42.8, K, W], ['CROMA', 59.2, 62, 44.8, 46.2, 0x12888a, W], ['RELIANCE DIGITAL', 59.4, 64.6, 42.8, 44.1, 0xc02430, W],
  ['HALDIRAM\'S', 89, 94.6, 44.4, 46.2, 0xb3202a, W], ['AMB CINEMAS', 97, 102.6, 44.4, 46.1, 0x1d2f57, 0xf0dfb4], ['H&M', 104, 107, 44, 46.2, W, 0xc4202c], ['CROCS', 95.6, 98.6, 41.8, 43.2, 0x4f8f2f, W]]
const SOUTH: Board[] = [['H&M', 88.4, 91.4, 44.4, 46.4, W, 0xc4202c], ['WESTSIDE', 93, 97.4, 44.6, 46, 0x3b4048, W], ['SPAR', 99.4, 104.4, 46.2, 47.8, 0xc8202c, W], ['SHOPPERS STOP', 99, 106, 43.9, 45.6, K, W], ['LIFESTYLE', 108.4, 113.8, 45.4, 47.4, 0x7a4a33, W], ['MAX', 108.6, 111.4, 43, 44.4, 0x3a3f8f, W], ['TRENDS', 94, 97.2, 41.8, 43, K, W], ['RELIANCE DIGITAL', 99.6, 105.4, 41.4, 42.8, 0xc02430, W], ['HALDIRAM\'S', 72.6, 77.4, 41.2, 42.8, 0xb3202a, W], ['AMB CINEMAS', 45.4, 50.8, 41, 42.6, 0x1d2f57, 0xf0dfb4]]
export function signs(m: Mesher, south: boolean) {
  on(m, south ? SW : SE, south ? SE : NE, () => { for (const [t, x0, x1, y0, y1, board, ink] of south ? SOUTH : EAST) { const w = x1 - x0, H = y1 - y0; m.look({ col: board, rough: 0.4, age: 0.2, glow: board === W ? 0.75 : 0.22 }); slab(m, x0, x1, y0, y1, 0, 0.22); const h = Math.min(H * 0.56, H * 0.56 * (w * 0.88) / textWidth(t, H * 0.56, 0.32)), c = (x0 + x1) / 2, y = y0 + (H - h) / 2; m.look({ col: ink, rough: 0.4, age: 0.1, glow: ink === K ? 0 : 1 }); letters(m, t, c, y, 0.23, h, 0.05, 0.16, 0.32)
    const k = t.indexOf('\''); if (k > 0) { const x = c - textWidth(t, h, 0.32) / 2 + textWidth(t.slice(0, k), h, 0.32) + h * 0.56; slab(m, x - h * 0.08, x + h * 0.08, y + h * 0.7, y + h, 0.22, 0.28) } } })
}
/** SARATH CITY CAPITAL MALL high on the pattern of the east front (picture 40: dark letters at its left end): dark raised letters on a calm light field, which glows after dark. guess: the plain field; on the bare pattern nobody could read the name. */
export function name(m: Mesher) {
  on(m, SE, NE, () => { const h = 1.36, x = 27.6, rows = [['SARATH', 65.7], ['CITY CAPITAL MALL', 63.3]] as const, x1 = x + Math.max(...rows.map(([t]) => textWidth(t, h, 0.34)))
    m.look({ col: 0x8d9199, rough: 0.5, metal: 0.3 }); slab(m, x - 0.78, x1 + 0.78, 62.52, 67.84, 0, 0.22); m.look({ col: 0xeef0f1, rough: 0.6, glow: 0.8 }); slab(m, x - 0.7, x1 + 0.7, 62.6, 67.76, 0.2, 0.26)
    m.look({ col: 0x1b1d23, rough: 0.45, age: 0.1 }); for (const [t, y] of rows) letters(m, t, x + textWidth(t, h, 0.34) / 2, y, 0.27, h, 0.12, 0.22, 0.34) })
}
