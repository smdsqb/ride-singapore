import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { sd } from './frame'
/** Lamps for the shared lamp map: under the canopy, along the grey base, at the guard house and in the yard. guess: number, brightness and colour; no night picture is known. */
export function lamps(_g: Ground): Lamp[] {
  const at = (s: number, d: number, h: number, p: number, long = 1): Lamp => { const q = sd(s, d); return { x: q[0], z: q[1], y: 30.3 + h, h, p, rgb: [1, 0.92, 0.78], along: Math.atan2(0.61811, -0.78609), long } }
  return [at(28.3, -4.2, 4, 0.6, 1.5), ...[6, 49, 64.5, 84, 94].map(s => at(s, -1, 3.3, 0.3)), at(106, -9.5, 3, 0.35), at(114, -14, 3, 0.35), at(87, 24, 4, 0.3)]
}
