import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { type Tower, TOWERS, uo } from './frame'
import { bays, CANOPY } from './site'
/** Lamps for the shared lamp map (src/props/lightgrid.ts): soffits of the drop-offs, canopies, mouths of the car parks. Each stands where the model draws one. guess: how bright. */
export function lamps(g: Ground): Lamp[] {
  const out: Lamp[] = [], add = (t: Tower, u: number, z: number, h: number, p: number, rgb: readonly [number, number, number]) => { const q = uo(t, u, z); out.push({ x: q[0], z: q[1], y: g.base(q[0], q[1]) + h, h, p, rgb }) }
  for (const t of TOWERS) { for (const { k, a, b } of bays(t)) if (k === 'door' || k === 'dark') add(t, (a + b) / 2, t.front - 1.5, 3.6, k === 'door' ? 0.8 : 0.45, [1, 0.88, 0.68]); for (let i = 1; i < 12; i += 3) add(t, CANOPY[0] + (CANOPY[1] - CANOPY[0]) * (i + 0.5) / 12, t.front + 1, 4, 0.5, [1, 0.86, 0.62]) }
  return out
}
