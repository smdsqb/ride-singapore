import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { downlights } from './deck'
import { runs } from './site'
/** The downlights under the skywalk for the shared lamp map (src/props/lightgrid.ts), as bridgeLamps() does it. Not read by anybody yet: src/props/town.ts would have to add them. guess: strength. */
export function skywalkLamps(g: Ground): Lamp[] { return downlights(runs()).map(([x, y, z]) => ({ x, z, y, h: Math.max(3, y - g.base(x, z)), p: 0.16, rgb: [1, 0.8, 0.52] as const })) }
