// Shilpakala Vedika, the auditorium beside HITEC City: the hall, its forecourt, the round building and the houses at its service lane.
// Dossier: docs/research/landmarks/shilpakala.md. Modelled in the hall's own frame (frame.ts).
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { apron, maze, paths, planters, seats } from './court'
import { disc, lights, porches, skirt } from './disc'
import { AT, C, detail, TURN } from './frame'
import { door, eaves, name, portal, sides, tiles } from './front'
import { annexes, drum, south, stage, steps, sweeps, terrace, tower, upper, wing, yard } from './hall'
import { amaha, bare, kfc } from './lane'
import { solids } from './solids'
import { boards, farWalls, gate, mainWall, sideWall, verge } from './wall'
type F = (m: Mesher, ctx: Ctx) => void
const world = (f: F): Part => (m, ctx, y) => { m.push().move(C[0] - AT[0], -y, C[1] - AT[1]).turn(TURN); f(m, ctx); m.pop() }
/** In order, one a frame (src/landmarks/README.md). */
const NEAR = ([portal, sides, eaves, tiles, tower(0), tower(1), wing(0), wing(1), upper, south, drum, stage, sweeps, terrace, annexes, yard, steps, disc, skirt, porches, kfc, amaha, bare, apron, maze, paths, planters, mainWall(0), mainWall(1), sideWall, gate, boards, verge] as F[]).map(world)
const CLOSE = ([door, name, lights, seats] as F[]).map(world)
const FAR = world((m, ctx) => { detail(false); try { for (const f of [portal, sides, eaves, tiles, door, tower(0), tower(1), wing(0), wing(1), upper, drum, stage, sweeps, terrace, annexes, yard, steps, disc, porches, kfc, amaha, bare, planters, farWalls] as F[]) f(m, ctx) } finally { detail(true) } })
const l: Landmark = { id: 'shilpakala', name: 'Shilpakala Vedika', at: AT, r: 158, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default l
