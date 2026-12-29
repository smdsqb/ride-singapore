import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { type Frame, T1, T2, toWorld } from './frame'
import { LAMPS, LODGE } from './site'
/** Lamps of the court, the two gate lodges and the drop-offs beside the glass cylinders, each where the model draws one. guess: brightness and warm white; the only night photo shows the west side of tower 1. */
export function lamps(g: Ground): Lamp[] {
  const at = (f: Frame, x: number, z: number, h: number, p: number, long = 1): Lamp => { const q = toWorld(f, x, z); return { x: q[0], z: q[1], y: g.base(q[0], q[1]) + h, h, p, rgb: [1, 0.88, 0.68] as const, along: f.h * Math.PI / 180, long } }
  return [...LAMPS.map(p => at(T1, p[0], p[1], 3.8, 0.35)), ...LODGE.flatMap(q => [at(T1, (q[0] + q[1]) / 2, q[2] + 2.5, 3.5, 0.4), at(T1, (q[0] + q[1]) / 2, q[3] - 2.5, 3.5, 0.4)]), ...[T1, T2].map(f => at(f, 20.5, 59, 8, 0.6, 1.4))]
}
