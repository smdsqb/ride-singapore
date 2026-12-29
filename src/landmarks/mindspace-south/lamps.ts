import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { sides, spot, type P } from '../mindspace/kit'
import { B11, B12C, B12D, B14 } from './site'
import { GATES, HOTEL, cabinAt, right } from './yard'
/** Lamps of this landmark for the shared lamp map (src/props/lightgrid.ts), so that ground, plants and people at the doors and gates are lit at night. Every one stands where the model draws a lamp.
 *  guess: how bright they are and their warm white; no night photo was found. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.88, 0.68] as const, C = [1, 0.95, 0.85] as const, out: Lamp[] = [], add = ([x, z]: P, h: number, p: number, rgb: Lamp['rgb'] = W, along?: number, long?: number) => { out.push({ x, z, y: g.base(x, z) + h, h, p, rgb, along, long }) }
  // dish lamps on the gate piers, lit cabins
  for (const q of GATES) { for (const e of [-1, 1]) { const p = right(q.h, e * (q.w / 2 + 0.45)); add([q.x + p[0], q.z + p[1]], 2.6, 0.4) } if (q.cabin) add(cabinAt(q), 2.6, 0.4, C) }
  // guard's cabin and hotel gate house, light from their windows
  add([-7.6, 62.4], 2.2, 0.45, C); add([HOTEL.house[0] + 0.6, HOTEL.house[1] - 4], 2.6, 0.45, C); add([HOTEL.house[0] - 2.8, HOTEL.house[1]], 2.6, 0.35, C)
  // canopies over the doors: 12D, 14, the porch of 12C, the two vaults of 11
  const w = sides(B12D)[5]; for (const e of [-3.8, 0, 3.8]) add(spot(w.A, w.B, w.L - 22 + e, -2), 3, 0.5); const f = sides(B14)[6]; for (const e of [-3.8, 0, 3.8]) add(spot(f.A, f.B, f.L - 11.7 + e, -1.8), 3, 0.5)
  const c = sides(B12C)[0]; for (const x of [30, 34.5, 39]) add(spot(c.A, c.B, x, 4.5), 4.8, 0.45); const d = sides(B11)[5], a = Math.atan2(d.B[0] - d.A[0], -(d.B[1] - d.A[1])) + Math.PI / 2; for (const x of [5.5, 14]) add(spot(d.A, d.B, x, 3.2), 4.6, 0.6, W, a, 1.3)
  return out
}
