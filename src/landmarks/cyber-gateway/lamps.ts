// Lamps of this landmark for the shared lamp map (src/props/lightgrid.ts). Each stands where the model draws a light. guess: brightness, no night picture was found.
import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { EAST, type P, world } from './frame'
import { MOUTHS, stopRing } from './site'
export function lamps(g: Ground): Lamp[] {
  const warm = [1, 0.9, 0.7] as const, cold = [0.9, 0.95, 1] as const, o: Lamp[] = []
  const add = (p: P, h: number, k: number, rgb: readonly [number, number, number]) => { o.push({ x: p[0], z: p[1], y: g.base(p[0], p[1]) + h, h, p: k, rgb }) }
  for (const m of MOUTHS) for (const p of [m.a, m.b]) add(world(EAST, p[0], p[1]), 2.9, 0.25, warm)
  const r = stopRing(); for (const t of [0.2, 0.5, 0.8]) add([r[0][0] + (r[3][0] - r[0][0]) * t, r[0][1] + (r[3][1] - r[0][1]) * t], 2.6, 0.4, cold) // light through the panes of the bus stop
  add([(r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2], 2.6, 0.45, cold)
  return o
}
