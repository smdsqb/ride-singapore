// What is left round Knowledge City and Inorbit, in three groups of neighbours, each loaded for itself: the shops, offices and flats north of Inorbit, the parking house and plant block beside Vega, and The Loft beside
// Nexity. The building site at the Mindspace flyover is a place of its own: src/landmarks/pit-site/. Dossier: docs/research/landmarks/kc-around.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { RING as PARK, court, decks, eastPart, inside, masts, yard } from './deck'
import { N14, PIECES, S14, TOP } from './flats'
import { detail, type P } from './frame'
import { RING as LOFT, ends, ne, roof as loftRoof, sw } from './loft'
import { LOW, machines, plant } from './plant'
import { PSR, RIB, psr, ribbon } from './psr'
import { RING as RATNA, back, east, roof, south } from './ratnadeep'
type F = (m: Mesher, ctx: Ctx) => void
const world = (at: P, f: F): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, ctx) } finally { m.pop() } }
const ring = (s: Solids, p: readonly P[], y0: number, y1: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) })
function group(id: string, name: string, at: P, r: number, near: readonly F[], far: readonly F[], solids: (s: Solids, ctx: Ctx) => void): Landmark {
  const parts = near.map(f => world(at, f)); return { id, name, at: [at[0], at[1]], r, reach: 320, near: parts[0], parts: parts.slice(1), far: world(at, (m, ctx) => { detail(false); try { for (const f of far) f(m, ctx) } finally { detail(true) } }), solids }
}
const HOMES: readonly F[] = [east, south, back, roof, psr, ribbon, ...PIECES], PARKING: readonly F[] = [decks, inside, eastPart, masts, court, yard, plant, machines], RED: readonly F[] = [sw, ne, ends, loftRoof]
const homes = (s: Solids) => { ring(s, RATNA, 0, 26); ring(s, PSR, 0, 25); ring(s, RIB, 0, 26); ring(s, S14, 0, TOP); ring(s, N14, 0, TOP) }
const parking = (s: Solids) => { ring(s, PARK, 14, 41); ring(s, LOW, 8, 39) }
export const each: Landmark[] = [
  group('kc-around', 'Ratnadeep, PSR and the flats behind NCC House', [533, 175], 160, HOMES, HOMES, homes),
  group('kc-parking', 'Mindspace parking house and plant block', [372, 205], 95, PARKING, PARKING, parking),
  group('kc-red', 'The Loft, RMZ Nexity', [-22, 651], 60, RED, RED, s => ring(s, LOFT, 24, 58)),
]
/** All of them as one place: for the checks in tests/ and tools/accuracy.mjs, which read the default export only (its limits of 3k and 45k triangles hold for each group, not for this sum). It stands on the lowest ground, because the checks count heights from there. */
const all = group('kc-around', 'Round Knowledge City', [533, 175], 1290, [...HOMES, ...PARKING, ...RED], [...HOMES, ...PARKING, ...RED], s => { homes(s); parking(s); ring(s, LOFT, 24, 58) })
export default all
