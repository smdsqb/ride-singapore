// Lamps of this landmark for the shared lamp map: every one stands where the model draws a lamp (ceiling squares under the north box, under the roof of the gatehouse, the shops of the institute). guess: brightness and colour.
import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { along, type P, wp } from './frame'
import { HLAMPS, HOUSE } from './grounds'
import { A, D } from './medicover'
import { BOX_N } from './podium'
export function lamps(g: Ground): Lamp[] {
  const o: Lamp[] = [], put = (p: P, y: number, w: number, rgb: readonly [number, number, number] = [1, 0.9, 0.72]) => { const b = g.base(p[0], p[1]); o.push({ x: p[0], z: p[1], y, h: Math.max(2, y - b), p: w, rgb: [...rgb] as [number, number, number] }) }
  for (const u of [17, 20, 23.4]) put(wp(u, 3.5), BOX_N.y0 - 0.05, 0.4); for (const [u, w] of HLAMPS) put(wp(u, w), HOUSE.y - 0.42, 0.3); for (const s of [5.6, 14.2, 22.9, 31.9]) put(along(D, A, s, -2.4), 32, 0.35, [0.94, 0.97, 1])
  return o
}
