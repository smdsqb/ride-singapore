import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { S0, S1, T, frame, world } from './frame'
/** The guard-rail lamps as lights for the shared lamp map (src/props/lightgrid.ts), so that riders, cars and walkers on the deck are lit too. One long lamp every 16 m on each of the four rails. */
export function bridgeLamps(g: Ground): Lamp[] {
  const f = frame(g), o: Lamp[] = [], along = Math.atan2(f.dx, -f.dz); for (let s = S0 + 8; s < S1; s += 16) for (const t of [T.guard[0] + 0.6, -T.guard[0] - 0.6, T.guard[1] - 0.6, -T.guard[1] + 0.6]) { const p = world(f, s, t, 0.85); o.push({ x: p[0], z: p[2], y: p[1], h: 0.85, p: 0.3, rgb: [1, 0.72, 0.42], along, long: 4 }) } return o
}
