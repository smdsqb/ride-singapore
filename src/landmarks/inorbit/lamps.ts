import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { LANELAMP, SWAN } from './court'
import { CYL, FRONT, NE, NW, WEST } from './site'
/** Lamps of the mall for the shared lamp map, so that ground, plants and people are lit at night. Each one is where the model draws a lamp.
 *  guess: how bright they are; the only photos after dark are taken from the lake. The lamps of the main road come from the props. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.88, 0.66] as const, C = [0.92, 0.97, 1] as const, at = (x: number, z: number, h: number, p: number, rgb: readonly [number, number, number] = W, along = 0, long = 1): Lamp => ({ x, z, y: g.base(x, z) + h, h, p, rgb, along, long })
  const w = Math.hypot(FRONT[1][0] - FRONT[0][0], FRONT[1][1] - FRONT[0][1]), ux = (FRONT[1][0] - FRONT[0][0]) / w, uz = (FRONT[1][1] - FRONT[0][1]) / w, door = (a: number, o: number): [number, number] => [FRONT[0][0] + ux * a - uz * o, FRONT[0][1] + uz * a + ux * o]
  const north = (t: number, o: number): [number, number] => [NE[0] + (NW[0] - NE[0]) * t + 0.2845 * o, NE[1] + (NW[1] - NE[1]) * t - 0.9587 * o], lane = (s: number, x: number, o: number): [number, number] => { const a = WEST[s], b = WEST[s + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return [a[0] + dx * x - dz * o, a[1] + dz * x + dx * o] }
  return [
    ...SWAN.map(([x, z, d, H]) => { const k = 2.27 * H / 10.6, a = d * Math.PI / 180; return at(x - Math.cos(a) * k, z - Math.sin(a) * k, H, H > 8 ? 0.7 : 0.6) }), // swan-neck lamps along the drive
    ...[2.6, 7.2, 11.8, 16.4].map(a => at(...door(a, 1.8), 3.7, 0.4, W, Math.atan2(ux, -uz), 1.4)), // downlights under the entrance canopy
    ...[-60, 0, 60].map(d => { const a = d * Math.PI / 180, r = CYL.r + 1.6; return at(CYL.x + Math.sin(a) * r, CYL.z + Math.cos(a) * r, 3.4, 0.3) }), // round canopy at the foot of the cylinder
    ...[0.46, 0.6, 0.73].map(t => at(...north(t, 2.2), 5.4, 0.4, W, Math.atan2(NW[0] - NE[0], NE[1] - NW[1]), 1.5)), // north canopy
    ...([[0, 53, -1.6, 2.5], [0, 74.5, -3, 2.7], [0, 82.3, -3, 2.7], [1, 42.2, -2.6, 2.4], [1, 42.2, -6, 2.4], [2, 5, -2.8, 4.6], [2, 13.5, -2.8, 4.9], [2, 21.8, -2.8, 4.9], [2, 28.5, -2.4, 4.6]] as const).map(([s, x, o, h]) => at(...lane(s, x, o), h, 0.4, C)), // tubes in the loading bays and the way in for two-wheelers, well inside: the lamp map knows no walls and would light the facade above the opening
    ...LANELAMP.map(([s, p]) => at(...lane(0, s, p - 2.4), 7.35, 0.7, W, Math.atan2(WEST[1][0] - WEST[0][0], WEST[0][1] - WEST[1][1]), 1.6)), // street lamps of the service lane
  ]
}
