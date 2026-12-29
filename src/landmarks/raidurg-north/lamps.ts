// Lamps of this landmark for the shared lamp map: shop fronts, sign lights and entrances that the model draws lit. guess: brightness, no night photo of any of them.
import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { side, spot } from '../mindspace/kit'
import { HOTEL } from './hotel'
import { RING, type P } from './site'
import { GATE } from './tcs'
export function lamps(g: Ground): Lamp[] {
  const warm = [1, 0.9, 0.72] as const, cold = [0.94, 0.97, 1] as const, o: Lamp[] = [], put = (p: P, h: number, w: number, rgb: readonly [number, number, number] = warm) => o.push({ x: p[0], z: p[1], y: g.base(p[0], p[1]) + h, h, p: w, rgb })
  const M = side(RING.mouri[2], RING.mouri[3]), S = side(RING.mouri[1], RING.mouri[2]); for (const x of [3.8, 10, 16, 22, 29.5, 36]) put(spot(M.A, M.B, x, 1.3), 3.4, 0.42); for (const x of [10, 18, 26]) put(spot(S.A, S.B, x, 1.2), 3.2, 0.32, cold)
  const H = side(HOTEL[1], HOTEL[2]); for (let x = 14; x < 46; x += 8) put(spot(H.A, H.B, x, 3.2), 3, 0.35); put([(GATE.house[1][0] + GATE.house[2][0]) / 2, GATE.house[1][1] + 1.4], 3.2, 0.35)
  for (const [x, z] of [[-771.6, -471.6], [-689, -418], [-744, -356], [-700, -374.4], [-712, -374.4], [-654, -299], [-668, -299], [-685.8, -280]] as const) put([x, z], 3, 0.3, cold); return o
}
