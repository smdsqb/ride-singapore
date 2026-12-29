import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { CANOPY_LAMPS } from './canopy'
import { ac, AMEN, OCT, type P } from './frame'
/** Lamps of this campus for the shared lamp map (src/props/lightgrid.ts), so that ground, plants and people are lit at night. Every one stands where the model draws a lamp.
 *  guess: how bright they are; no photo shows the forecourt at night from close by. The street lamps of the road come from the props. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.88, 0.68] as const, lamp = (q: P, h: number, p: number, d: P = [1, 0], long = 1): Lamp => ({ x: q[0], z: q[1], y: 30.2 + h, h, p, rgb: W, along: Math.atan2(d[0], -d[1]), long }), ROAD: P = [-0.777, -0.629]
  const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dir = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  const oct = dir(OCT[7], OCT[0]), gold = dir(AMEN[3], AMEN[0])
  return [
    // lamps with a bent arm in the forecourt (front.ts, lampArm): the head hangs 1.5 m along the road from the post
    ...([[40.6, 24.6], [52, 25], [66, 24.8], [80, 25], [94, 25], [-14, 25.6], [-34, 24]] as const).map(([a, c]) => lamp(ac(a + 1.5, c), 5.4, 0.75)),
    // rows of downlights under both gate portals
    ...[-5, 7, 19, 31].map(a => lamp(ac(a, 25.2), 6.5, 0.45, ROAD, 1.5)), ...[127, 136.3, 145.5].map(a => lamp(ac(a, 30.3), 7, 0.45, ROAD, 1.4)),
    // visitors' counter by the red-brick cabin
    lamp(ac(23.7, 20), 3, 0.35),
    // canopy at Octave's drop-off, 4 m before the wall
    ...[-4, 6].map(x => { const L = Math.hypot(OCT[0][0] - OCT[7][0], OCT[0][1] - OCT[7][1]), q = mix(OCT[7], OCT[0], 0.42 + x / L); return lamp([q[0] - oct[1] * 4, q[1] + oct[0] * 4], 4, 0.5, oct, 1.6) }),
    // open ground floor of Elixir; violet lamps under the white roof of the court (canopy.ts)
    ...[0.15, 0.38, 0.62, 0.85].map(t => { const q = mix(AMEN[3], AMEN[0], t); return lamp([q[0] - gold[1] * 1, q[1] + gold[0] * 1], 7, 0.45, gold, 1.3) }), ...CANOPY_LAMPS.map(({ p, y }): Lamp => ({ x: p[0], z: p[1], y, h: Math.max(2, y - g.base(p[0], p[1])), p: 0.4, rgb: [0.72, 0.5, 1], along: 0, long: 1 })),
  ]
}
