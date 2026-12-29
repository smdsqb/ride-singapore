// The row of offices on the north-east side of the Mindspace flyover, from Time Square Avenue to CtrlS. Dossier: docs/research/landmarks/flyover-offices.md. Working frame along the road: frame.ts.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { ceBox, ceLower, ceTop } from './centific'
import { cyBox, cyRear, neoFront, neoRest } from './cyient'
import { AT, base, detail, only, without } from './frame'
import { inFront, inSides, shed, timber } from './intellect'
import { nhAtm, nhBack, nhBlade, nhFront, nhNorth, nhRoof } from './nheights'
import { ctrlFront, ctrlRoof, ctrlSides, solBack, solCanopy, solFront, solNorth, solPergola, solRoof, solSigns } from './solitaire'
import { solids } from './walls'
import { smallNH, smallNW, smallSE, tipParts, yardCE, yardCT, yardNeo, yardNH, yardNW, yardSO } from './yard'
type F = (m: Mesher, ctx: Ctx) => void
const world = (f: F): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }, atm: F = (m, ctx) => nhAtm(m, base(ctx, -117.2, 7))
const HOUSES: F[] = [nhNorth, nhFront, nhBlade, nhBack, nhRoof, atm, solNorth, solFront, solCanopy, solSigns, solBack, solRoof, solPergola, ctrlFront, ctrlSides, ctrlRoof, ceLower, ceBox, ceTop, cyBox, neoFront, neoRest, cyRear, inFront, inSides, timber, shed], YARD: F[] = [yardNW, yardNeo, yardNH, yardCE, yardSO, yardCT]
/** In order, one a frame (docs: src/landmarks/README.md). */
const NEAR = [...HOUSES, ...YARD].map(f => world((m, ctx) => without(() => f(m, ctx))))
/** The hairlines of the houses, a piece each, then the small things of the yards. */
const CLOSE = [...[...HOUSES, ...YARD].map((f): F => (m, ctx) => only(m, () => f(m, ctx))), smallNW, smallNH, smallSE, ...tipParts].map(world)
const FAR = world((m, ctx) => { detail(false); try { for (const f of HOUSES) if (f !== atm) f(m, ctx) } finally { detail(true) } })
const l: Landmark = { id: 'flyover-offices', name: 'Offices along the Mindspace flyover', at: AT, r: 232, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default l
