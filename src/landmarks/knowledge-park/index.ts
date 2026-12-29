// Sattva Knowledge Park: two glass towers on a white podium with a wave over the drop-off. Dossier: docs/research/landmarks/knowledge-park.md.
import type { Landmark, Part } from '..'
import { AT, type Piece } from './frame'
import { beds, blades, deck, edge, garden, ribbon, wave } from './podium'
import { cabins, canopy, hedges, names, portal, stone, stripes } from './forecourt'
import { roof1, roof2 } from './roofs'
import { signs } from './signs'
import { petal, trees, twig } from './steel'
import { back2, base2, door1, fins1, fins2, lines2, louvres1, mosaic, neEnd, skin1, slots1, swEnd } from './towers'
import { solids } from './walls'
import { plant, relief } from './yard'
const part = (f: Piece, near: boolean): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx, near); m.pop() }
const MASS: readonly Piece[] = [skin1, louvres1, roof1, mosaic(0, 0.34), mosaic(0.34, 0.67), mosaic(0.67, 1), lines2, swEnd, neEnd, back2, roof2, edge, wave(0, 1), ribbon, deck, trees(0, 4), signs, portal, stone, cabins, canopy, relief, plant]
const NEAR = [...MASS, fins1, slots1, door1, fins2, base2, blades, beds, trees(4, 8), trees(8, 12), petal, names, hedges, stripes].map(f => part(f, true)), CLOSE = [twig, garden].map(f => part(f, true)), FAR = MASS.map(f => part(f, false))
const l: Landmark = {
  id: 'knowledge-park', name: 'Sattva Knowledge Park', at: AT, r: 142,
  far(m, ctx, y) { for (const f of FAR) f(m, ctx, y) },
  near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids,
}
export default l
