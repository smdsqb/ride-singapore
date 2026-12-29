// Raheja Mindspace, HITEC City: main gate, middle and north of the park, as it stands in December 2026 (OpenStreetMap still shows 1A, 1B, 7 and 8, which are gone).
// The blocks from 10 to 22 live in mindspace-south, circles, skywalk and pylons in mindspace-junction. Dossier: docs/research/landmarks/mindspace.md.
import type { Landmark, Part } from '..'
import { b1 } from './b1'
import { b6 } from './b6'
import { b8 } from './b8'
import { b9 } from './b9'
import { club, clubGarden, court } from './club'
import { flowers, forecourt, gate, petals } from './gate'
import { median1, median2, median3, studs } from './median'
import { b2a, b2b, b3a, b3b, b4, b5a, b5b } from './old'
import { AT, GATE, type Draw } from './site'
import { backs } from './backs'
import { swords } from './greens'
import { neon, pavement, rocks, social, socialName, socialWall, stones, terrace } from './social'
import { street, tents } from './street'
import { solids } from './walls'
import { gates1, gates2, pit, signs } from './yard'
const MIDZ = (GATE.feet[1][0] + GATE.feet[1][1]) / 2
type List = readonly (readonly [string, Draw])[]
/**
 * Three places, each loaded for itself: the park with its portal, Mindspace Social with Social Rocks, the island with cabin and flowers before the portal.
 * Every entry is one block or half a block, under about 2 ms, so that the loader can build them in slices during the ride.
 */
interface Place { id: string; name: string; at: [number, number]; r: number; reach?: number; closeReach: number; near: List; close: List }
export const PLACES: readonly Place[] = [
  { id: 'mindspace', name: 'Raheja Mindspace', at: AT, r: 355, closeReach: 40, // from the edge of r: the whole park and the road before the gate
    near: [['gate', gate], ['6', b6], ['8', b8], ['9', b9], ['5A', b5a], ['5B', b5b], ['4', b4], ['club', club], ['club court', court], ['club garden', clubGarden], ['3A', b3a], ['3B', b3b], ['2A', b2a], ['2B', b2b], ['1', b1], ['tents', tents], ['street', street], ['pit', pit], ['median 1', median1], ['median 2', median2], ['median 3', median3]],
    close: [['gates 1', gates1], ['gates 2', gates2], ['signs', signs], ['backs', backs], ['studs', studs]] },
  { id: 'mindspace-social', name: 'Mindspace Social', at: [-395, -218], r: 40, reach: 330, closeReach: 45,
    near: [['social', social], ['wall', socialWall], ['name', socialName], ['swords', swords], ['pavement', pavement], ['rocks', rocks], ['terrace', terrace]],
    close: [['neon', neon], ['stones', stones]] },
  { id: 'mindspace-gate', name: 'Mindspace gate', at: [-559, MIDZ], r: 8, reach: 260, closeReach: 45,
    near: [['forecourt', forecourt], ...flowers.map((f, i) => [`flowers ${i}`, f] as const)], close: petals.map((f, i) => [`petals ${i}`, f] as const) },
]
/** The parts are drawn in world metres: this moves them to the place's own origin. */
const piece = (at: readonly [number, number], f: Draw, near: boolean): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx, near); m.pop() }
const make = (p: Place, walls = false): Landmark => { const far = p.near.map(([, f]) => piece(p.at, f, false)), near = p.near.map(([, f]) => piece(p.at, f, true)), close = p.close.map(([, f]) => piece(p.at, f, true)); return { id: p.id, name: p.name, at: p.at, r: p.r, reach: p.reach, closeReach: p.closeReach, far(m, ctx, y) { for (const f of far) f(m, ctx, y) }, near: near[0], parts: near.slice(1), close: close[0], closeParts: close.slice(1), ...walls ? { solids } : {} } }
export const each: Landmark[] = PLACES.map((p, i) => make(p, !i))
/** All three in one, for the accuracy tool and the ride tests; the game takes `each`. */
export default make({ ...PLACES[0], near: PLACES.flatMap(p => p.near), close: PLACES.flatMap(p => p.close) }, true)
