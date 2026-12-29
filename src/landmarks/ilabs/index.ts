// iLabs Centre, Sanali Spazio, the low white building and the glass dome "iLabs Oval Office", on the left for 300 m on the way to the cable bridge.
// Dossier: docs/research/landmarks/ilabs.md. Outlines and levels: frame.ts.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { bridge } from './bridge'
import { eastM, eastN, flankM, flankN, flankNM, hall, northEnd, plant, prow, roofs, rooms, sails, signs, stair, steps, undercroft, west } from './centre'
import { base, far, fine, middle, plinth, porch } from './dome'
import { AT } from './frame'
import { detail } from './ribbon'
import * as san from './sanali'
import * as seec from './seec'
import { gates, globes, mall, ramp, slope, things } from './site'
import { solids } from './walls'
const world = (f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
const CENTRE = [flankN, flankNM, flankM, prow, eastM, eastN, northEnd, steps, undercroft, hall, sails, rooms, roofs, plant, stair, signs]
const SANALI = [san.southEast, san.southWest, san.northWest, san.northEast, san.boxes, san.point, san.neck, san.foot, san.terrace, san.top, san.signs], SEEC = [seec.long, seec.lake, seec.back, seec.deck, seec.sign]
/** In order, one a frame (src/landmarks/README.md). */
const NEAR = [...CENTRE, ...SANALI, ...SEEC, base, middle, plinth, porch, bridge, slope, ramp, mall, gates, west].map(world), CLOSE = [globes, things, fine].map(world)
const FAR = world((m, ctx) => { detail(false); try { for (const f of [flankN, flankNM, flankM, prow, eastM, eastN, northEnd, steps, undercroft, sails, rooms, roofs, plant, stair, san.southEast, san.southWest, san.northWest, san.northEast, san.boxes, san.point, san.neck, san.foot, san.terrace, san.top, seec.long, seec.lake, seec.back, seec.deck, far, bridge, slope, ramp]) f(m, ctx) } finally { detail(true) } })
const l: Landmark = {
  id: 'ilabs', name: 'iLabs Centre, Sanali Spazio and the glass dome', at: AT, r: 150,
  far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids,
}
export default l
