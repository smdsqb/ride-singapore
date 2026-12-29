import type { Mesher } from '../../core/mesh'
import { words, wordsWidth } from '../../build/letters'
import { chord, FRONT, on, T1, type Line, type Piece } from './frame'
import { NEEND, NW1, SWEND } from './towers'
/**
 * Names on the towers, plain lettering without the house marks. Tower 2: places and widths read in an aerial view of 2026 (metres along the front, +-1 m); Tower 1: heights from the photo of the
 * north corner, scaled to the roof (+-2 m). Real tenants as seen on the boards.
 */
interface Sign { l: Line; a: number; b: number; y: number; h: number; s: string; col: number; panel?: number; sub?: string; glow?: number }
const front = (a: number, b: number, y: number, h: number, s: string, col: number, panel?: number, sub?: string): Sign => ({ l: FRONT, a, b, y, h, s, col, panel, sub }), t1 = (w: number, y: number, h: number, s: string, col: number, panel?: number, sub?: string): Sign => ({ l: T1.l, a: NW1 - w / 2, b: NW1 + w / 2, y, h, s, col, panel, sub })
const WHITE = 0xf2f3f1, INK = 0x1d2a33
export const SIGNS: readonly Sign[] = [
  { l: FRONT, a: 147.3, b: 159.2, y: 125.6, h: 2.7, s: 'SATTVA', col: WHITE }, { l: SWEND, a: 2.4, b: 13.6, y: 124.8, h: 2.5, s: 'SATTVA', col: WHITE }, { l: NEEND, a: 30.5, b: 42, y: 115.4, h: 2.5, s: 'SATTVA', col: WHITE },
  front(178.6, 184.9, 96.6, 1.9, 'SANDOZ', WHITE, 0x1c4f9e), front(178.3, 185.2, 92.2, 2.5, 'LLOYDS', INK, WHITE, 'TECHNOLOGY CENTRE'), front(178.6, 184.9, 88.6, 1.6, 'Swiss Re', WHITE), front(178.3, 185.2, 84.2, 2.4, 'HCA', 0x24406f, WHITE, 'HEALTHCARE'), front(175.2, 186.4, 77.9, 2.7, 'EVERNORTH', 0x36607c, 0xdfe5e8, 'HEALTH SERVICES'),
  front(1.3, 8.1, 87.7, 2.5, 'LLOYDS', INK, WHITE, 'TECHNOLOGY CENTRE'), front(0.6, 11.5, 76.6, 2.7, 'EVERNORTH', 0x36607c, 0xdfe5e8, 'HEALTH SERVICES'),
  t1(11.4, 100.8, 2.6, 'SATTVA', WHITE), t1(6.4, 82.6, 1.8, 'CBRE', WHITE), t1(6.8, 78, 1.9, 'BOSCH', 0xb3262a, WHITE), t1(7.2, 69, 1.8, 'nations benefits', INK, WHITE), t1(7.8, 55.4, 1.9, 'Grid Dynamics', INK, WHITE), t1(7.8, 51, 1.9, 'align', 0x50565c, WHITE),
]
const fit = (m: Mesher, s: string, x: number, y: number, z: number, h: number, w: number, d: number) => { const k = Math.min(h, w / wordsWidth(s, 1)); words(m, s, x, y + (h - k) / 2, z, k, { mid: true, d }) }
export const signs: Piece = (m, _c, near) => {
  for (const q of SIGNS) { const [A, B] = chord(q.l, q.a, q.b, 0.34); on(m, A, B, L => {
    if (!near) { if (q.panel !== undefined || q.h > 2.4) { m.look({ col: q.panel ?? WHITE, rough: 0.5, glow: 0.35 }); const h = q.panel === undefined ? q.h * 0.45 : q.h; m.quad([0, q.y, 0.12], [L, q.y, 0.12], [L, q.y + h, 0.12], [0, q.y + h, 0.12]) } return }
    if (q.panel === undefined) { m.look({ col: q.col, rough: 0.45, glow: 0.6, age: 0.1 }); fit(m, q.s, L / 2, q.y, 0.05, q.h, L, 0.22); m.look({ col: 0x8d9298, rough: 0.6 }); for (const t of [0.18, 0.82]) m.box(L / 2, q.y + q.h * t - 0.04, 0, L * 0.94, 0.08, 0.06, 'n'); return }
    m.look({ col: q.panel, rough: 0.45, glow: 0.42, age: 0.2 }).box(L / 2, q.y, 0, L, q.h, 0.24, ''); m.look({ col: q.col, rough: 0.5, glow: 0.1 })
    if (q.sub) { fit(m, q.s, L / 2, q.y + q.h * 0.42, 0.14, q.h * 0.42, L * 0.8, 0); fit(m, q.sub, L / 2, q.y + q.h * 0.14, 0.14, q.h * 0.18, L * 0.82, 0) } else fit(m, q.s, L / 2, q.y + q.h * 0.24, 0.14, q.h * 0.52, L * 0.84, 0) }) }
}
