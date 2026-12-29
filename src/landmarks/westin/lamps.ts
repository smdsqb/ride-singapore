import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { type P, so } from './frame'
import { PORCH } from './porch'
import { BOARD, HOUSE } from './street'
/** Lamps for the shared lamp map, each where the model draws one: panels under the porch, entrance, name board, gatehouse. guess: strength and colour, the hotel was never seen at night. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.88, 0.68] as const, at = (p: P, h: number, p0: number): Lamp => ({ x: p[0], z: p[1], y: g.base(p[0], p[1]) + h, h, p: p0, rgb: W })
  return [...[19.6, 25.2, 30.8, 36.4].flatMap(s => [3.5, 8, 12.6].map(o => { const p = so(s, o); return at(p, PORCH.low - g.base(p[0], p[1]), 0.55) })), at(so(28, 1.2), 4.2, 0.6), at([BOARD.at[0] + BOARD.n[0], BOARD.at[1] + BOARD.n[1]], 2.4, 0.2), at([HOUSE.at[0] + 1.4, HOUSE.at[1] + 0.4], 1.8, 0.25)]
}
