// Raheja Commerzone Raidurg, the campus of Qualcomm and HCLTech: the L-shaped tower, its podium garden, the plant yard and cliff on Dallas Centre Road, gates and sheds.
// Dossier and facts: docs/research/landmarks/commerzone.md and .json.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { courts, foot, northEast, northWest, southEast, southWest, under } from './facade'
import { AT, type Piece } from './frame'
import { cliff } from './cliff'
import { podium } from './podium'
import { roof } from './roof'
import { site } from './site'
import { signs } from './signs'
import { solids } from './walls'
import { yard } from './yard'
/** Pieces are drawn in world metres; each sets and restores its own frame, so a loader may build them one at a time. */
const run = (list: readonly Piece[], near: boolean) => (m: Mesher, ctx: Ctx, y: number) => { for (const f of list) { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx, near); m.pop() } }
const TOWER: readonly Piece[] = [...northWest, ...southWest, ...northEast, ...southEast, ...courts, ...foot, ...under, ...roof, ...signs, ...podium, ...site, ...yard, ...cliff]
const NEAR: Part[] = TOWER.map(f => run([f], true))
const l: Landmark = { id: 'commerzone', name: 'Raheja Commerzone Raidurg', at: AT, r: 185, far: run(TOWER, false), near: NEAR[0], parts: NEAR.slice(1), solids }
export default l
