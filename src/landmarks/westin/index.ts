// The Westin Hyderabad Mindspace: tower, podium with terrace, porch; Building 21 (Quadrant Technologies) with its annex the sheds between them, the pool garden and the edge to the street. Dossier: docs/research/landmarks/westin.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { AT } from './frame'
import { bar, paving, pool, sails, shade } from './garden'
import { arrival, flags, porch, sign } from './porch'
import { annex, east, roof, south, west } from './quadrant'
import { block, coolers, solar } from './roof'
import { sheds } from './sheds'
import { boardText, eastEdge, street } from './street'
import { crown, FIELDS, FIELDS_FAR } from './tower'
import { solids } from './walls'
import { podium, shrubs, terrace, tower } from './wing'
type Piece = (m: Mesher, ctx: Ctx, near?: boolean) => void
const world = (f: Piece, near = true): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx, near); m.pop() }
const MASS: readonly Piece[] = [tower, podium, terrace, crown, solar, block, coolers, porch, west, east, south, roof, annex, sheds, pool, sails]
/** In order, one a frame (src/landmarks/README.md). */
const NEAR = [...MASS, ...FIELDS, sign, flags, bar, paving, street, eastEdge].map(f => world(f)), CLOSE = [arrival, shrubs, shade, boardText].map(f => world(f)), FAR = [...MASS, ...FIELDS_FAR].map(f => world(f, false))
const l: Landmark = {
  id: 'westin', name: 'The Westin Hyderabad Mindspace', at: AT, r: 125, far(m, ctx, y) { for (const f of FAR) f(m, ctx, y) },
  near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), closeReach: 150, solids,
}
export default l
