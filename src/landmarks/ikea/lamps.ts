// Lamps of this landmark for the shared lamp map (src/props/lightgrid.ts): ground, people, plants and cars beside them are lit at night.
// Every one stands where the model draws a lamp. Seen in the night photo: lamps on the roof edge to the junction, bright canopy, lamps on the lane.
// guess: brightness and light colour of the car park, the loading doors and the lane; no picture of them at night was found.
import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { W, Y } from './frame'
import { CANOPY_LIGHTS } from './park'
import { LAMPS } from './site'
export function lamps(g: Ground): Lamp[] {
  const warm = [1, 0.9, 0.7] as const, cold = [0.9, 0.95, 1] as const, along = 48 * Math.PI / 180
  const at = (s: number, n: number, y: number, p: number, rgb: readonly [number, number, number] = warm, more: Partial<Lamp> = {}): Lamp => { const [x, z] = W(s, n); return { x, z, y, h: Math.max(2, y - g.base(x, z)), p, rgb, ...more } }
  const o: Lamp[] = []
  for (const [s, n] of CANOPY_LIGHTS) o.push(at(s, n, 38.4, 0.42)) // canopy
  for (const n of [-6, -12, -18]) o.push(at(S1, n, 37.6, 0.35)); for (let i = 0; i < 4; i++) o.push(at(121.5 + i * 4, -22.6, 39.1, 0.3)) // light from the doors, loading bays
  for (let s = 8.9; s > -54; s -= 7.88) for (let n = -6; n > -118; n -= 12.6) if (!(s < 0 && s > -41 && n > -36)) o.push(at(s, n, Y.ceil - 0.2, 0.34, cold)) // car park
  for (const [s, n, h] of LAMPS) o.push(at(s + (h === 90 ? 1.9 : h === 270 ? -1.9 : 0), n - (h === 0 ? 1.9 : 0), g.base(...W(s, n)) + 8.6, 0.8, cold)) // lane
  for (let i = 0; i < 5; i++) o.push(at(-27 + i * 4.83, -5.9, 35.4, 0.4)); for (const s of [6.1, 11, 15.9]) o.push(at(s, 3, 47, 0.12)) // loading doors, banner
  for (let i = 0; i < 9; i += 2) o.push(at(145.5, -29 - i * 3.7, 48.4, 0.22, cold)); for (const n of [-62.9, -68.4]) o.push(at(149, n, 49.6, 0.35, cold)); for (const n of [-56.8, -63.2, -69.2]) o.push(at(146, n, 38.9, 0.35)) // wall to the junction
  for (let i = 0; i < 5; i++) o.push(at(56 + i * 9, -141, 39.8, 0.3, warm, { along, long: 1.6 })); o.push(at(95, -128.6, 38, 0.3)) // back
  return o
}
const S1 = 103.5
