import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { C1, C2, CABINS, SLAB } from './forecourt'
/** Lamps for the shared lamp map, each where the model draws one: soffit over the drop-off, both canopies, name slab, cabins. guess: strength and colour. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.88, 0.68] as const, at = (x: number, z: number, h: number, p: number): Lamp => ({ x, z, y: g.base(x, z) + h, h, p, rgb: W })
  return [at(241, 569, 4.4, 0.6), at(247, 566, 4.4, 0.6), at(250.5, 571.5, 4.4, 0.6), ...[C1, C2].flatMap(([a, b]) => [0.35, 0.62].map(t => at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 4.2, 0.45))), at(SLAB[0][0] + 0.6, SLAB[0][1] - 1.6, 1.4, 0.25), ...CABINS.map(c => at(c.x, c.z, 2.4, 0.35))]
}
