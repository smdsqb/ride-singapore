import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { W } from './frame'
/** Lamps of the row for the shared lamp map, each where the model draws one. guess: brightness and warm white; no night photo was found. */
export function lamps(g: Ground): Lamp[] {
  const at = (x: number, z: number, h: number, p: number, long = 1): Lamp => { const q = W(x, z), y = g.base(q[0], q[1]); return { x: q[0], z: q[1], y: y + h, h, p, rgb: [1, 0.88, 0.68] as const, along: Math.atan2(0.6406, 0.7679), long } }
  return [
    ...[27, 34, 41, 48].map(x => at(x, 2.5, 6, 0.55, 1.3)), at(98.5, 3, 3.4, 0.5), ...[79, 88, 98, 107].map(x => at(x, 9, 1.4, 0.18, 1.6)), at(-117.5, 9.5, 3, 0.6), at(-196.5, 4.5, 3, 0.4), at(-147.7, 5, 4, 0.35), at(-174.2, 5, 4, 0.35), at(-298, 2, 5, 0.5, 1.5),
    ...[[-303, 7], [-34.6, 8.4], [68.6, 7.6], [111.6, 6], [-7.6, 8.8], [-300, 8], [-187.4, 9], [-77.3, 9.1]].map(q => at(q[0], q[1], 2.4, 0.28)), ...[7, 25, 43].map(x => at(x, 9.2, 1.8, 0.16, 1.6)), at(-59, 9, 2, 0.1),
  ]
}
