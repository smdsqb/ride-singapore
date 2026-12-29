// Light on the ground in front of the shops and under the canopies after dark. guess: number and strength. That these fronts are glazed and carry boards is plain in the pictures.
import type { Lamp } from '../../../../props/lightgrid.ts'
import type { Ground } from '../../../../core/ground.ts'
import { bank, clinic, hotel, madhura, mall, mayura, red, shop, store, tip } from './site.ts'
import type { Point } from './kit.ts'

const warm = [1, .8, .56] as const, cool = [.86, .93, 1] as const
/** n lights along side i of an outline, `out` metres before it, h metres up. */
function row(g: Ground, r: Point[], i: number, n: number, out: number, h: number, p0: number, rgb: Lamp['rgb'], from = 0, to = 1): Lamp[] {
  const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (q[0] - p[0]) / l, v = (q[1] - p[1]) / l
  return Array.from({ length: n }, (_, k) => { const t = (from + (to - from) * (k + .5) / n) * l, x = p[0] + u * t - v * out, z = p[1] + v * t + u * out; return { x, z, y: g.base(x, z) + h, h, p: p0, rgb } })
}
export const lamps = (g: Ground): Lamp[] => [
  ...row(g, store, 2, 3, 2.4, 4.2, .7, cool, .08, .72), ...row(g, shop, 2, 4, 1.8, 3.4, .5, cool), ...row(g, red, 0, 3, 3, 3.6, .55, warm), ...row(g, tip, 5, 3, 1.4, 3, .45, cool),
  ...row(g, madhura, 0, 3, 2, 4, .6, warm, .04, .56), ...row(g, clinic, 0, 2, 1.8, 3.6, .5, cool), ...row(g, mayura, 0, 3, 2.4, 4, .4, cool), ...row(g, bank, 2, 2, 2, 3.6, .3, cool),
  ...row(g, mall, 0, 8, 3.2, 5, .7, cool), ...row(g, hotel, 0, 2, 2.6, 4, .5, warm),
  ...[101.6, 108.4, 114.6].flatMap(z => [-980.2, -987].map(x => ({ x, z, y: g.base(x, z) + 4.6, h: 4.6, p: .8, rgb: cool }))),
]
