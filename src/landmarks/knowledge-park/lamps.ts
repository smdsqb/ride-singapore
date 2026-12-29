import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { CABINS, NAME1, NAME2, PORTAL } from './forecourt'
import { E2, E3, EDGE, out, SOFFIT, stretch } from './frame'
/** Lamps for the shared lamp map, each where the model draws one: soffit of the drop-off, portal of gate 9, cabins, both names. guess: strength and colour; no night photo was found. */
export function lamps(g: Ground): Lamp[] {
  const W = [1, 0.9, 0.74] as const, at = (x: number, z: number, h: number, p: number, long = 1): Lamp => ({ x, z, y: g.base(x, z) + h, h, p, rgb: W, long }), o: Lamp[] = []
  for (let s = E2 + 5; s < E3 - 20; s += 9) { const q = stretch(EDGE, s, s + 0.1)[0], v = out(q, -4, 0), y = g.base(v[0], v[2]); if (y < SOFFIT - 1.1) o.push({ x: v[0], z: v[2], y: SOFFIT - 0.1, h: SOFFIT - y, p: 0.45, rgb: W }) }
  for (const c of CABINS) o.push(at(c.x, c.z, 2.9, 0.35)); for (const [a, b] of [NAME1, NAME2]) for (const t of [0.2, 0.5, 0.8]) o.push(at(a[0] + (b[0] - a[0]) * t - 1.2, a[1] + (b[1] - a[1]) * t, 1.6, 0.22, 1.4))
  const m = [(PORTAL[0][0] + PORTAL[1][0]) / 2, (PORTAL[0][1] + PORTAL[1][1]) / 2]; o.push(at(m[0] + 3, m[1] - 0.4, 3, 0.55), at(m[0] + 9, m[1] - 1.3, 3, 0.45)); return o
}
