import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { words, wordsWidth } from '../../build/letters'
import { on, type P, PAR, type Piece, S, W, N } from './frame'
import { A3, A4, A5 } from './roof'
/** Names on the roof edge, real names in plain lettering: dark blue letters on a white perforated screen (owner's aerial picture; the open photo shows the same letters from below). guess: lit blue at night. */
const BLUE = 0x2b3f9e
/** Board from x0 to x1 on a wall line, `z` before it, with posts behind; the name in the middle, `w` metres wide. */
function board(m: Mesher, near: boolean, x0: number, x1: number, y0: number, y1: number, z: number, text: string, w: number, h: number, up: number) {
  m.look({ col: 0xe3e6e6, rough: 0.6, age: 0.3 }); if (!near) { m.box((x0 + x1) / 2, y0, z, x1 - x0, y1 - y0, 0.2, 'b') } else {
    m.look({ tex: PATTERN.holes, pitch: 0.2, fill: 0.72, col: 0xe6e9e9, rough: 0.6 }, BUCKET.CUT); m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); m.look({ col: 0xc4c9cb, rough: 0.5, metal: 0.4, age: 0.3 }); const n = Math.round((x1 - x0) / 3); for (let i = 0; i <= n; i++) m.box(x0 + (x1 - x0) * i / n, PAR - 2.5, z - 0.14, 0.12, y1 - PAR + 2.5, 0.12, 'b'); for (const y of [y0, (y0 + y1) / 2, y1 - 0.1]) m.box((x0 + x1) / 2, y, z - 0.08, x1 - x0, 0.1, 0.08, '')
    for (let i = 0; i < n; i += 2) m.bar([x0 + (x1 - x0) * i / n, y1 - 0.4, z - 0.2], [x0 + (x1 - x0) * i / n, PAR - 2, z - 2.6], 0.06, 0.06, 4)
  }
  m.look({ col: BLUE, rough: 0.45, glow: 0.8, age: 0.1 }); const k = w / wordsWidth(text, h); m.push().move((x0 + x1) / 2, y0 + up, z + 0.12); words(m, text, 0, 0, 0, h * k, { mid: true, w: 0.2, d: near ? 0.16 : 0 }); m.pop()
}
export const signs: Piece[] = [
  (m, _c, near) => { on(m, N, W, L => board(m, near, L - 28, L - 1.6, PAR + 0.5, 144, 0.5, 'Qualcomm', 23.4, 4, 1.2)); on(m, W, S, () => board(m, near, 64, 92, PAR + 0.5, 144, 0.5, 'Qualcomm', 25, 4, 1.2)) },
  (m, _c, near) => { on(m, A5, A4, L => board(m, near, 5, L - 4, PAR - 0.6, 143.4, 0.15, 'Qualcomm', 26, 4, 1.3)); on(m, A4, A3, L => board(m, near, L - 27, L - 1, PAR - 1.2, 142.4, 0.15, 'HCLTech', 19, 3.3, 1.6)) },
]
export const LINES: readonly (readonly [P, P])[] = [[N, W], [W, S], [A5, A4], [A4, A3]]
