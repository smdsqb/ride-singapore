// My Home Bhooja: seven cream residential towers, the clubhouse Club Luxe on the road to T-Hub, the temple beside it, wall, planters and gates. Dossier: docs/research/landmarks/bhooja.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { club, temple } from './club'
import { beds, boards, forecourt, gateway, gatewayClose, gatewayName, sign, wallFar, walls } from './edge'
import { AT, R, TOWERS, world } from './frame'
import { court, COURTS, paving, pools, strip } from './garden'
import { GATES } from './plot'
import { close as towerClose, PIECES, tower } from './tower'
import { solids } from './walls'
const SIGNS = TOWERS.filter(t => t.sign)
const NEAR: Part[] = [...TOWERS.flatMap(t => PIECES.map(k => world((m, ctx) => tower(m, ctx, t, true, k)))), world((m, ctx) => club(m, ctx, true)), world(m => temple(m, 1)), world(m => { for (const t of SIGNS) sign(m, t, true) }), world((m, ctx) => { for (const g of GATES) { gateway(m, ctx, g); gatewayName(m, ctx, g) } }),
  // The wall on all four sides and the planters on Dallas Centre Road stand at the roads and are solid. plan.ts counts the 20 m of the close parts from the towers, which stand further back than that: as close parts they were missing for whoever rode past.
  ...[0, 1, 2, 3, 4].map(i => world((m, ctx) => walls(m, ctx, i))), world((m, ctx) => walls(m, ctx, 3, 1)), world((m, ctx) => beds(m, ctx, r => r))]
const FAR = world((m: Mesher, ctx: Ctx) => { for (const t of TOWERS) tower(m, ctx, t, false); club(m, ctx, false); temple(m, 0); for (const t of SIGNS) sign(m, t, false); wallFar(m, ctx) })
/** From close by: the carving of the temple, forecourt of the club, fittings of the gateways, pool court, gardens between the towers. */
const CLOSE: Part[] = [...TOWERS.map(t => world((m, ctx) => towerClose(m, ctx, t))), world(m => temple(m, 2)), world((m, ctx) => { for (const g of GATES) gatewayClose(m, ctx, g) }), world(forecourt), world(boards), world((m, ctx) => beds(m, ctx, r => !r)), world((m, ctx) => paving(m, ctx, 0)), world((m, ctx) => paving(m, ctx, 1)), world(pools), world(strip), ...COURTS.map((_, i) => world((m, ctx) => court(m, ctx, i)))]
const l: Landmark = { id: 'bhooja', name: 'My Home Bhooja', at: AT, r: R, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default l
