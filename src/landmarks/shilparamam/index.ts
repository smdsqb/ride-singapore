// Shilparamam arts and crafts village as seen from the road, the Night Bazaar beside it, and the Broadridge office opposite Cyber Towers.
// Dossier: docs/research/landmarks/shilparamam.md. Modelled in world metres (frame.ts). The two places load for themselves (`each`); the default holds both for the tools.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { arcShops, arcUpper, garden, mural, pierced, ribs, service, wingLow, wingMid, wingNorth, wingSouth } from './bazaar'
import { fence, fronts, roof } from './broadridge'
import { detail, OFFICE, type P, VILLAGE } from './frame'
import { bells, eaves, gate, horses, parking } from './gate'
import { court, lanes, plaza, statue } from './ground'
import { officeSolids, villageSolids } from './solids'
import { cloth, elephants, huts, HUTS, portico, pots, rocks, row, rowEnd, stalls, tickets, vedika } from './village'
import { bazaarGate, bazaarLines, bazaarWall, slabGate, street, villageLines, villageWall } from './wall'
type F = (m: Mesher, ctx: Ctx) => void
const across = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], LANES = [0, 2, 3].map(k => [across(row(k), row(k + 1)), across(rowEnd(k), rowEnd(k + 1)), k ? 3.6 : 6.4] as const)
/** In order, one a frame (src/landmarks/README.md). */
const V: F[] = [gate, horses, parking, ...bazaarWall, bazaarGate, villageWall, slabGate, tickets, court, service, wingSouth, wingMid, wingNorth, wingLow, arcShops, arcUpper, mural, garden, plaza, statue, street, portico, elephants, cloth, stalls(0), stalls(1), stalls(2), stalls(3), stalls(4), lanes(LANES), huts(0, 4), huts(4, HUTS.length), vedika, rocks]
const VC: F[] = [...bazaarLines, villageLines, bells, eaves, pots, ribs, ...pierced], VF: F[] = [gate, horses, parking, ...bazaarWall, villageWall, service, wingSouth, wingMid, wingNorth, wingLow, arcShops, arcUpper, statue, portico, cloth, stalls(0), stalls(1), stalls(2), stalls(3), stalls(4), huts(0, HUTS.length), vedika]
const O: F[] = [...fronts, roof, fence], OF: F[] = [...fronts, roof]
function place(id: string, name: string, at: [number, number], r: number, near: F[], close: F[], far: F[], solids: Landmark['solids']): Landmark {
  const world = (f: F): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx); m.pop() }, n = near.map(world), c = close.map(world)
  return { id, name, at, r, far: world((m, ctx) => { detail(false); try { for (const f of far) f(m, ctx) } finally { detail(true) } }), near: n[0], parts: n.slice(1), ...(c.length ? { close: c[0], closeParts: c.slice(1) } : {}), solids }
}
export const each: Landmark[] = [place('shilparamam', 'Shilparamam and Night Bazaar', VILLAGE, 215, V, VC, VF, villageSolids), place('broadridge', 'Broadridge', OFFICE, 82, O, [], OF, officeSolids)]
export default place('shilparamam', 'Shilparamam, Night Bazaar and Broadridge', [-300, -1530], 430, [...V, ...O], VC, [...VF, ...OF], (s, ctx) => { villageSolids(s, ctx); officeSolids(s, ctx) })
