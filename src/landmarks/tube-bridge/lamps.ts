// Lamps of the bridge for the shared lamp map (src/props/lightgrid.ts). guess: brightness and that they burn at all; no picture of the bridge at night was found.
// The board lamps shine on the boards, only a little of it reaches the road 10 m below.
import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { BOARD, RING, frame } from './frame'
export function lamps(ground: Ground): Lamp[] {
  const F = frame({ ground } as never), o: Lamp[] = [], cold = [0.93, 0.97, 1] as const, along = Math.atan2(F.world(1, 0)[0] - F.world(0, 0)[0], -(F.world(1, 0)[1] - F.world(0, 0)[1]))
  for (const T of F.stairs) { const [x, z] = T.w(15.2, 0); o.push({ x, z, y: 33.8, h: 3.4, p: 0.34, rgb: cold }); const [u, w] = T.w(20, 0); o.push({ x: u, z: w, y: 33, h: 2.8, p: 0.2, rgb: cold }) }
  for (const s of [-3.2, 3.2]) for (const a of [RING.s + 7, RING.m + 8]) { const [x, z] = F.world(a, s); o.push({ x, z, y: BOARD.hi, h: 13, p: 0.1, rgb: cold, along, long: 1.8 }) }
  return o
}
