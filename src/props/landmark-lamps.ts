// Lamps that landmarks draw themselves, for the shared map of lamp light (lightgrid.ts), so that ground, people, plants and cars beside them are lit at night.
// The form, one file for each landmark, src/landmarks/<id>/lamps.ts:
//   import type { Ground } from '../../core/ground'; import type { Lamp } from '../../props/lightgrid'
//   export function lamps(g: Ground): Lamp[]
// It is found by its name, nothing has to be registered. It is asked once, at the first dusk. One that fails loses only its own lamps, with a warning.
//   x, z   where the lamp hangs, world metres;  y  its height in the world
//   h      height above the ground it lights: 1 at the foot, 0.35 at h metres, 0.09 at 2 h, nothing past 3 h. A strip that shines sideways counts as a softer lamp higher up.
//   p      light right under it, 0..1. A street lamp 9.5 m high has 0.95, a soffit or wall lamp 0.3 to 0.4. Lamps close together add up.
//   rgb    colour, brightest channel 1;  along, long  stretched `long` times in the heading `along` (radians)
//   at     when it comes on within the minute of dusk, 0..1; leave it out and the lamps come on one after the other like street lamps
import type { Ground } from '../core/ground.ts'
import { moment, type Lamp } from './lightgrid.ts'
/** The lamps of one landmark with the box they stand in. */
export interface Lot { name: string; lamps: Lamp[]; x0: number; z0: number; x1: number; z1: number }
type Make = (g: Ground) => Lamp[]
/** The strips in the rails of the cable bridge sit 0.85 m up but shine across the road, not down: on the map they count as softer lamps higher up. */
const RAIL = { h: 3.2, p: 0.7, long: 2.2 } // guess: 3.2 m and 0.7 set by eye against the builder's overlay, not measured from a photo
/** Loads the files one after another and hands over what each gives. bridgeLamps and skywalkLamps are older names of lamps(). */
export async function landmarkLamps(files: Record<string, () => Promise<unknown>>, g: Ground, add: (l: Lot) => void, warn: (...a: unknown[]) => void = console.warn) {
  for (const [path, load] of Object.entries(files)) {
    const name = path.split('/').at(-2) ?? path
    try {
      const m = await load() as { lamps?: Make; bridgeLamps?: Make; skywalkLamps?: Make }, make = m.lamps ?? m.bridgeLamps ?? m.skywalkLamps; if (!make) throw new Error('it exports no lamps()')
      const l = make(g).map((q): Lamp => ({ ...q, ...(!m.lamps && m.bridgeLamps ? RAIL : null), at: q.at ?? moment(q.x, q.z) })), bad = l.find(q => ![q.x, q.y, q.z, q.h, q.p, ...q.rgb].every(Number.isFinite) || q.h <= 0); if (bad) throw new Error('a lamp without sound numbers: ' + JSON.stringify(bad))
      const X = l.map(q => q.x), Z = l.map(q => q.z); add({ name, lamps: l, x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) })
    } catch (e) { warn(`[props] landmark ${name} gives no lamps:`, String(e)) }
  }
}
