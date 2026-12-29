import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { BAY, mix, type P, shift, UNDER } from './frame'
import { DOME, outline } from './dome'
import { CABINS, GLOBES, PIERS_N, PIERS_S } from './site'
/** Lamps for the shared lamp map: each stands where the model draws one. guess: strength and colour; the only night photos (Inorbit terrace, lake) are too far away to measure. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.9, 0.72] as const, at = (p: P, h: number, p0: number, over = 0): Lamp => ({ x: p[0], z: p[1], y: g.base(p[0], p[1]) + h + over, h, p: p0, rgb: W }), under = shift(UNDER, -2.4)
  return [
    ...GLOBES.filter((_, i) => i % 2 === 0).map(q => at(q.p, 2.3, 0.3)), ...CABINS.map(q => at(q.p, 2.5, 0.35)), ...[...PIERS_N, ...PIERS_S].filter((_, i) => i % 2 === 1).map(p => at(p, 3, 0.3)),
    ...under.filter((_, i) => i % 3 === 1).map(p => at(p, 4.5, 0.45)), at(mix(BAY[1], BAY[2], 0.5), 3, 0.6), at(mix(BAY[2], BAY[3], 0.5), 3, 0.5),
    ...outline(6, 3).map(p => ({ x: p[0], z: p[1], y: DOME.y + 1.4, h: 1.4, p: 0.3, rgb: W })),
  ]
}
