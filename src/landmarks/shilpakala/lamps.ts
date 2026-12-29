// Lamps of this landmark for the shared lamp map (src/props/lightgrid.ts). Each stands where the model draws a lamp or a lit opening.
// guess: brightness and colour; no night picture of the place was found.
import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { GATE, SIDEWALL } from './wall'
import { POSTS } from './court'
import { type P, W, Y } from './frame'
export function lamps(g: Ground): Lamp[] {
  const warm = [1, 0.86, 0.62] as const, at = (p: P, up: number, k: number, y?: number): Lamp => { const [x, z] = W(p[0], p[1]), b = g.base(x, z); return { x, z, y: y ?? b + up, h: Math.max(2, (y ?? b + up) - b), p: k, rgb: warm } }
  return [...POSTS.map(p => at(p, 4.4, 0.85)), at([0, 1.5], 0, 0.6, Y(5.6)), at([-7.3, 1.2], 0, 0.35, Y(4)), at([7.3, 1.2], 0, 0.35, Y(4)), at([57.6, 45], 3, 0.4), at([(GATE[0][0] + GATE[1][0]) / 2, 85], 3, 0.3), at([SIDEWALL[1][0], SIDEWALL[1][1] - 1.5], 3, 0.25), at([-68, -4.6], 3.5, 0.35), at([-89, -29], 3.5, 0.35)]
}
