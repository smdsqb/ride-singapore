// The large building site between Dallas Centre Road, Mindspace Flyover, Hitech City Main Road, Galaxy and LTM (OpenStreetMap ways 764360781 and 1496345297), after the owner's picture 35.
// Outlines, heights and the switch for the pit: levels.ts. Modelled in world metres.
import type { Landmark, Part } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { type P, along, detail, dist, ground } from '../kc-around/frame'
import { crane, still } from './cranes'
import { CRANES, FENCE, LOW, N_TALL, RED, SILOS, SOUTH, STOREY, TALL, stand } from './levels'
import { bridge, frontSlab, lowFrame, redSlab, southGrey, southSlab, tallFrame, tallNets, tallTop } from './slabs'
import { blueNet, fence, pitFaces, rockEdge } from './walls'
import { boulders, floorSkin, footings, haul, huts, plant, puddle, rock, stacks } from './yard'
type F = (m: Mesher, ctx: Ctx) => void
const AT: P = [-590, 40]
const world = (f: F): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); try { f(m, ctx) } finally { m.pop() } }
const FACES: readonly F[] = [pitFaces([0], 0, 80), pitFaces([0], 80), pitFaces([1]), pitFaces([2], 0, 80), pitFaces([2], 80), pitFaces([3, 4, 5]), pitFaces([6, 7]), rockEdge]
const NEAR: readonly F[] = [(m, c) => fence(m, c, 0, 0, 8), (m, c) => fence(m, c, 0, 8), (m, c) => fence(m, c, 1, 0, 6), (m, c) => fence(m, c, 1, 6), ...FACES, floorSkin(-120, 0), floorSkin(0, 80), floorSkin(80, 208), blueNet, rock(3, 57), rock(57, 111), rock(111, 154.2), tallFrame, tallTop, tallNets, lowFrame, redSlab, frontSlab, bridge, southSlab, southGrey, plant, huts, haul, puddle, ...CRANES.flatMap((_, i): F[] => [crane(i), still(i)])]
const CLOSE: readonly F[] = [boulders, footings, stacks]
const FAR: readonly F[] = [(m, c) => fence(m, c, 0), (m, c) => fence(m, c, 1), ...FACES, floorSkin(-120, 208), rock(3, 154), tallFrame, tallTop, lowFrame, redSlab, frontSlab, southSlab, southGrey, plant, ...CRANES.flatMap((_, i): F[] => [crane(i), still(i)])]
const near = NEAR.map(world), close = CLOSE.map(world)
const site: Landmark = {
  id: 'pit-site', name: 'Building site at the Mindspace flyover', at: [AT[0], AT[1]], r: 215, reach: 380, closeReach: 90,
  far: world((m, ctx) => { detail(false); try { for (const f of FAR) f(m, ctx) } finally { detail(true) } }), near: near[0], parts: near.slice(1), close: close[0], closeParts: close.slice(1),
  /** Nobody gets through the fence; the frames and cranes stop whoever falls in from the flyover. */
  solids(s: Solids, ctx: Ctx) {
    for (const { p, tall } of FENCE) for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], L = dist(a, b), n = Math.max(1, Math.round(L / 12)); for (let k = 0; k < n; k++) { const u = along(a, b, L * k / n), v = along(a, b, L * (k + 1) / n), g = [ground(ctx, u), ground(ctx, v)]; s.addWall(u[0], u[1], v[0], v[1], Math.min(...g) - 0.5, Math.max(...g) + tall) } }
    for (const [q, h] of [[TALL, N_TALL * STOREY], [LOW, 10.5], [RED, 5.8], [SOUTH, 4.6]] as const) { const g = stand(ctx, q); q.forEach((a, i) => { const b = q[(i + 1) % 4]; s.addWall(a[0], a[1], b[0], b[1], g - 2, g + h) }) }
    for (const c of CRANES) s.addCircle(c.x, c.z, 2.6, ground(ctx, [c.x, c.z]) - 1, c.top); for (const [x, z, h] of SILOS) s.addCircle(x, z, 2, ground(ctx, [x, z]) - 1, ground(ctx, [x, z]) + h)
  },
}
export default site
