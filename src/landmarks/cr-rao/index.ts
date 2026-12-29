// Prof CR Rao Road at the flyover: The First by DSR, Profound IT Park, Arete Hospitals and the shops on both sides of the road.
// Dossier: docs/research/landmarks/cr-rao.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '..'
import { eastSide, northSide as areteNorth, roof as areteRoof, westSouth } from './arete'
import { base, club, east, north, roof, south, west } from './dsr'
import { houses, HOUSES } from './east'
import { hospital, tower } from './entrances'
import { AT, detail, type Draw } from './frame'
import { lamps, stall, yards } from './grounds'
import { cables, fronts, west as westFronts } from './close'
import { crane, eastGlass, front, northSide, roofs, second } from './profound'
import { solids } from './solids'
import { grey, icici, pakwan, shah, sheds, tatwa } from './street'
const world = (f: Draw): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
const MASS: Draw[] = [...[0, 1].flatMap(t => [east(t), north(t), west(t), south(t), base(t), roof(t)]), club, front, eastGlass, northSide, roofs, second, eastSide, areteNorth, westSouth, areteRoof, shah, icici, grey, pakwan, tatwa, sheds]
/** In order, one a frame (src/landmarks/README.md). */
const NEAR = [...MASS, crane, houses(0, 5), houses(5, 9), houses(9, 14), houses(14, HOUSES.length), yards].map(world)
const FAR = world((m, ctx) => { detail(false); try { for (const f of [...MASS, houses(0, HOUSES.length)]) f(m, ctx) } finally { detail(true) } })
/** Within 60 m of the circle: first floors, goods, awnings, cables, entrances. */
const CLOSE = [fronts(0, 5), fronts(5, 10), fronts(10, HOUSES.length), westFronts, cables, lamps, hospital, tower(0), tower(1), stall].map(world)
const l: Landmark = { id: 'cr-rao', name: 'Prof CR Rao Road: The First by DSR, Profound IT Park and Arete Hospitals', at: AT, r: 240, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), closeReach: 60, solids }
export default l
