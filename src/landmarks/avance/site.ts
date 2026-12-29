import type { Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import type { Ctx } from '../../core/types'
import { fine, ground, type P, rnd } from './frame'
/** The oval white roof over the campus gate (picture 44: 23 m along the road, 30 m across it, round hole in the middle). Its posts stand on the median and behind the kerbs; clear height 6.5 m is a guess. */
export const GATE: P = [-1095.2, -1015.6]
const TURN = 20, HIGH = 6.5
export const POSTS: readonly P[] = [-10, 2, 13.6].flatMap(z => [-5.5, 5.5].map(x => { const a = TURN * Math.PI / 180, k = z === 13.6 ? (x > 0 ? 5 : -3.3) : x; return [GATE[0] + k * Math.cos(a) - z * Math.sin(a), GATE[1] + k * Math.sin(a) + z * Math.cos(a)] as P }))
export function gate(m: Mesher, ctx: Ctx) {
  const y = ground(ctx, GATE) + HIGH, n = fine() ? 28 : 12, ring = (a: number, b: number): P[] => Array.from({ length: n }, (_, i) => { const t = -i / n * Math.PI * 2; return [Math.cos(t) * a, Math.sin(t) * b] })
  m.push().move(GATE[0], 0, GATE[1]).turn(TURN); const o = ring(11.4, 15.2), h = ring(3.6, 3.6)
  m.look({ tex: 23, col: 0xe6e7e5, rough: 0.45, age: 0.4 }).wall(o, y, y + 0.9, true); m.look({ tex: 23, col: 0xd5d7d5, rough: 0.45 }).wall([...h].reverse(), y, y + 0.9, true)
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; m.look({ tex: 23, col: 0xe6e7e5, rough: 0.5, age: 0.6 }); m.quad([o[i][0], y + 0.9, o[i][1]], [o[j][0], y + 0.9, o[j][1]], [h[j][0], y + 1.3, h[j][1]], [h[i][0], y + 1.3, h[i][1]]); m.look({ tex: 17, col: 0xc9cbc9, rough: 0.5, glow: 0.12 }); m.quad([o[j][0], y, o[j][1]], [o[i][0], y, o[i][1]], [h[i][0], y, h[i][1]], [h[j][0], y, h[j][1]]) }
  // guard's cabin on the median
  if (fine()) { const g = ground(ctx, GATE); m.look({ tex: 23, col: 0xdcdcd8, rough: 0.5 }).box(0, g, 2, 3.2, 1, 1.3, 'b').box(0, g + 2.3, 2, 3.6, 0.2, 1.7, ''); m.glass(...PANE.greyGreen, 0.6, 3, { joints: 0, spandrel: 0 }); m.box(0, g + 1, 2, 3.1, 1.3, 1.2, 'tb') }
  m.pop(); m.look({ tex: 28, col: 0xd8dad8, rough: 0.4, metal: 0.3 }); for (const [x, z] of POSTS) m.bar([x, ground(ctx, [x, z]) - 0.3, z], [x, y + 0.1, z], 0.24, 0.24, fine() ? 10 : 5)
}
/** Heaps of broken concrete and red earth on the cleared plots south and west of the podium (pictures 42 to 44). guess: place and size of each heap. */
export function rubble(m: Mesher, ctx: Ctx) {
  if (!fine()) return
  const heap = (x: number, z: number, r: number, h: number, tex: number, s: number) => { const g = ground(ctx, [x, z]), n = fine() ? 11 : 6, R = [1, 0.72, 0.38], H = [-0.35, 0.55, 0.92], pt = (k: number, i: number): readonly [number, number, number] => { const a = -(i % n) / n * Math.PI * 2, q = r * R[k] * (0.8 + 0.4 * rnd(s + (i % n) * 3 + k * 17)); return [x + Math.cos(a) * q, g + H[k] * h * (k ? 0.8 + 0.4 * rnd(s + (i % n) + k * 5) : 1), z + Math.sin(a) * q] }
    m.look({ tex, rough: 0.95, tri: true }); for (let i = 0; i < n; i++) { for (let k = 0; k < 2; k++) m.quad(pt(k, i), pt(k, i + 1), pt(k + 1, i + 1), pt(k + 1, i)); const c = pt(2, i), d = pt(2, i + 1); m.quad(c, d, [x, g + h, z], [x, g + h, z]) } }
  for (let i = 0; i < 34; i++) { const t = rnd(i * 3 + 1), u = rnd(i * 7 + 2), x = -1132 + t * 118, z = -838 + t * 54 + u * 34; heap(x, z, 2.5 + rnd(i) * 4, 0.5 + rnd(i + 50) * 1.2, i % 3 ? 16 : 10, i * 13) }
  for (let i = 0; i < 12; i++) heap(-1229 + rnd(i * 5) * 30, -926 + rnd(i * 11) * 24, 2 + rnd(i) * 3, 0.4 + rnd(i + 9) * 0.8, i % 4 ? 16 : 11, i * 29)
}
