import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { type Frame, HUB, TOWER, wd, WORKS } from './frame'
import { DOOR, PAV, POSTS, ROWS, STICKS } from './hubsite'
import { CRANES } from './tower'
/** Light of T-Hub, T-Works and the building site for the shared lamp map; each entry sits where the model has a glowing thing or a lit room. guess: strengths and colours, from two night drone pictures (dossier 9). */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.93, 0.8] as const, O = [1, 0.8, 0.52] as const, C = [0.88, 0.94, 1] as const
  const at = (f: Frame, x: number, z: number, h: number, p: number, rgb: readonly [number, number, number], long = 1): Lamp => { const q = wd(f, x, z); return { x: q[0], z: q[1], y: g.base(q[0], q[1]) + h, h, p, rgb, along: (f.t + 90) * Math.PI / 180, long } }
  return [
    // the white soffit washes the paving under the overhangs
    ...[-20, 0, 18].map(z => at(HUB, 38, z, 9, 0.35, W)), ...[-34, -14, 6, 24, 42].map(x => at(HUB, x, -20, 8, 0.3, W)),
    at(HUB, PAV.x0 - 1.5, 4.5, 4.2, 0.7, O, 1.8), at(HUB, (DOOR.x0 + DOOR.x1) / 2, DOOR.z0 - 2, 3.4, 0.6, O, 1.4),
    ...POSTS.map(p => at(HUB, p[0], p[1], 4.7, 0.45, W)), ...STICKS.map(p => at(HUB, p[0], p[1], 2.4, 0.4, C)), ...ROWS.map(x => at(HUB, x + 1.1, -78, 5.2, 0.5, W)),
    at(WORKS, 70, 1.5, 5, 0.6, W, 1.3), at(WORKS, 48, 1, 3, 0.3, C, 2),
    ...CRANES.map(c => at(TOWER, c.x + 4, c.z + 4, c.y === undefined ? 20 : 26, 0.45, C)), ...[-62, -30, 2, 34].map(x => at(TOWER, x, 81, 9, 0.35, O, 1.5)), // cranes, passage under the site deck
  ]
}
