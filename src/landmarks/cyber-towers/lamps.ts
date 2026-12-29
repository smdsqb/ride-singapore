import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { BAY, pt } from './kit'
import { AT, LAMPS, fromAxis, globes } from './site'
/** Lamps of Cyber Towers for the shared lamp map: the cast posts with two cups, the globes on the fence, the lobby behind the main door and the strips in the undercroft. Each one is where the model draws it.
 *  guess: how bright they are; the photos after dark (2013, November 2025) only show warm posts and a white glow in the lobby. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.84, 0.6] as const, C = [1, 0.95, 0.86] as const, at = ([x, z]: readonly [number, number] | readonly [number, number, number], h: number, p: number, rgb: readonly [number, number, number] = W, along = 0, long = 1): Lamp => ({ x: AT[0] + x, z: AT[1] + z, y: g.base(AT[0] + x, AT[1] + z) + h, h, p, rgb, along, long })
  return [
    ...LAMPS.map(q => at([q[0], q[1]], 4.6 + (q[2] ?? 0), 0.6)), ...globes().map(q => at(q, q[2], 0.22)),
    ...[-5, 0, 5].map(x => at(fromAxis(x, 34), 3.2, 0.35, C)), // light that falls through the glass on to the polished floor
    ...Array.from({ length: 8 }, (_, i) => at(pt(40, 82.2 + (4 * i + 1) * BAY), 4.6, 0.3, C)),
  ]
}
