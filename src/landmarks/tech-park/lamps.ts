import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { type P, POSTS, uo } from './frame'
/** Lamps of this landmark for the shared lamp map (src/props/lightgrid.ts), so that ground, plants and people before Block A are lit at night. Every one stands where the model draws a lamp.
 *  guess: how bright they are and their warm white; no night photo was found. */
export function lamps(_g: Ground): Lamp[] {
  const W = [1, 0.88, 0.68] as const, at = ([u, out]: P, h: number, p: number, long = 1): Lamp => { const q = uo(u, out); return { x: q[0], z: q[1], y: 30.2 + h, h, p, rgb: W, along: Math.atan2(-0.78609, 0.61811), long } }
  return [
    // posts on the terrace, 5 m high, shine over the lane and the green strip to the footpath
    ...POSTS.map(u => at([u, 8.8], 6, 0.75, 1.3)),
    // tents and the terrace before the screen, lamps in the wall
    ...[66, 75.7, 86.3, 95.6].map(u => at([u, 5], 4, 0.35)), ...[70, 82, 94].map(u => at([u, 11.5], 4, 0.28, 1.6)),
    // soffit of the open corner, plaza and steps
    ...[[6, -4], [14, -4], [22, -4], [4, 3], [14, 3], [24, 4]].map(q => at(q as unknown as P, 7, 0.4)), ...[-4, 6, 16].map(u => at([u, 12], 4, 0.3, 1.5)),
    // garage and its drive, cabins, gate 1
    ...[39, 47].map(u => at([u, -4], 3, 0.6)), at([43, 5], 5, 0.4), at([23, 11.5], 3.5, 0.4), at([52.5, 11.5], 3.5, 0.4), ...[183, 189].map(u => at([u, 12], 6, 0.65)),
  ]
}
