// IKEA Hyderabad. Facts: docs/research/landmarks/ikea.md. Frame, sources and measures: frame.ts.
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import type { Landmark } from '../index'
import { AT, type Piece } from './frame'
import { FRONT, farFront } from './front'
import { SIDES, farSides } from './sides'
import { BLOCKS, farBlock } from './block'
import { PARK, lines, mouths } from './park'
import { WEST, farWest } from './west'
import { ROOFS, ROOFS_CLOSE } from './roofs'
import { SITE, SITE_CLOSE, farSite } from './site'
import { CANOPY, Y, local, look } from './frame'
import { GARDEN, farGarden } from './garden'
import { solids } from './solids'
/** One function per wall, block or band, in the order in which they are built. */
export const near: readonly Piece[] = [...FRONT, ...SIDES, ...BLOCKS, ...WEST, ...ROOFS, ...PARK, ...SITE, ...GARDEN]
export const close: readonly Piece[] = [lines, mouths, ...SITE_CLOSE, ...ROOFS_CLOSE]
const ikea: Landmark = {
  id: 'ikea', name: 'IKEA Hyderabad', at: [AT[0], AT[1]], r: 175, reach: 420, closeReach: 70,
  far(m: Mesher, ctx: Ctx, y: number) { farFront(m, y); farSides(m, y); farBlock(m, y); farWest(m, y); local(m, y, () => { look.yellow(m); m.prism(CANOPY, Y.canopyUnder, Y.canopy) }); farSite(m, ctx, y); farGarden(m, ctx, y) },
  near: near[0], parts: near.slice(1), close: close[0], closeParts: close.slice(1),
  solids: (s, ctx) => solids(s, ctx),
}
export default ikea
