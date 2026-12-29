import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { gate, type P, uo } from './frame'
import { Z } from './gate'
/** Light before the Spire and at Abhra's gate for the shared lamp map. guess: strength and colour, no night photo of either was found; the lamps sit where the model has a soffit, a lobby or a gatehouse. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.9, 0.74] as const, O = [1, 0.8, 0.52] as const, S = Math.atan2(-0.61, -0.792), at = (p: P, h: number, q: number, rgb: readonly [number, number, number], long = 1): Lamp => ({ x: p[0], z: p[1], y: g.base(p[0], p[1]) + h, h, p: q, rgb, along: S, long })
  return [
    // soffit behind the columns and the lobby glass, over the striped paving
    ...[5, 16, 27, 38, 49].map(u => at(uo(u, 1.5), 5.5, 0.55, W, 1.4)), ...[-8, 22].flatMap(u => [16, 30].map(o => at(uo(u, o), 5, 0.4, W))), ...[8, 34, 48].map(u => at(uo(u, 24), 3, 0.25, W, 1.4)), at(uo(8.2, 44), 2, 0.3, W, 2), at(uo(-17, 14), 3.4, 0.4, W),
    // gatehouse, one lamp over each lane, and the entry block
    ...[-6.8, 0, 6.8].map(x => at(gate(x, Z), 4.4, 0.6, O)), at(gate(-12.8, Z), 2.8, 0.35, O), at([47.4, 466.6], 4, 0.5, O, 1.6),
  ]
}
