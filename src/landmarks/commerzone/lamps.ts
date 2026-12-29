// Lamps of this landmark for the shared lamp map: every one stands where the model draws a lamp.
// guess: brightness and light colour, and whether the up-lights at the rock burn; the only dusk picture shows warm windows and the screens of the podium lit from inside.
import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { along, E, N, type P, Q, S } from './frame'
import { CANOPY, DROP, MOUTH, P4, P5 } from './podium'
import { rockAt, UPLIGHTS } from './cliff'
import { HUTS, TABLES, terraceAt } from './site'
export function lamps(g: Ground): Lamp[] {
  const warm = [1, 0.9, 0.72] as const, cold = [0.92, 0.96, 1] as const, o: Lamp[] = [], put = (p: P, y: number | null, h: number, w: number, rgb: readonly [number, number, number] = warm) => { const b = g.base(p[0], p[1]); o.push({ x: p[0], z: p[1], y: y ?? b + h, h: Math.max(2, y === null ? h : y - b), p: w, rgb }) }
  for (const [x, z] of CANOPY) put(along(E, N, x, z), 41.2, 0, 0.35); for (const [x, z] of DROP) if (x > 11) put(along(S, Q, x, z), 48.9, 0, 0.35)
  for (const z of [1.6, 4.4]) put(along(P5, P4, 4.2, -z), MOUTH.y - 0.1, 0, 0.45, cold); for (const u of UPLIGHTS) put(rockAt(u, 0.4), null, 2.8, 0.3)
  for (const h of HUTS) put([h.x, h.z], null, 2.6, 0.22, cold); for (const i of [0, 2, 4]) put(terraceAt(...TABLES[i] as [number, number]), null, 2.6, 0.3); for (let i = 2; i < 13; i += 4) put(along(N, [-382.8, 994.5], 8 + i * 12.6, 1.4), null, 2.4, 0.35)
  return o
}
