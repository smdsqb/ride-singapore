import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { ALL, FASCIA, spot, stand, topOf, uv } from './stations'
/** Light of the panels under each canopy, two spots on its long side. guess: strength; canopies of this kind are the brightest thing on the road at night. */
export function lamps(g: Ground): Lamp[] {
  return ALL.flatMap(s => { const top = topOf(s, g) - FASCIA, long = Math.max(s.L, s.W); return [-0.25, 0.25].map(k => { const [x, z] = spot(s, ...uv(s, k * long, 0)); return { x, z, y: top, h: Math.max(3.5, top - stand(g, x, z)), p: 0.8, rgb: [1, 0.98, 0.93] as const } }) })
}
