// The Skyview 10 and 20 (RMZ, DP Architects) on Hitech City Main Road: two slabs 151 x 47 m, 22 storeys over a lobby, behind upright terracotta-coloured panels.
// Dossier: docs/research/landmarks/skyview.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { east, eastFoot, endFoot, ends } from './ends'
import { apron, course, doors, southHedge, southTrees } from './edge'
import { far } from './far'
import { lobby } from './foot'
import { AT, PANELS, type Tower, TOWERS } from './frame'
import { roof } from './roof'
import { behind, edges, panels, slits, voids } from './screen'
import { signs } from './signs'
import { bedding, canopy, forecourt, front, garden, gardenShrubs, hanging, podium, road, terrace, trees } from './site'
import { solids } from './walls'
type Draw = (m: Mesher, ctx: Ctx) => void
const world = (f: Draw): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
const range = (n: number, step: number) => Array.from({ length: Math.ceil(n / step) }, (_, i) => [i * step, Math.min(n, (i + 1) * step)] as const)
const tower = (t: Tower): Draw[] => [m => behind(m, t), m => { voids(m, t); slits(m, t) }, ...range(PANELS, 16).map(([a, b]): Draw => m => panels(m, t, a, b)), m => ends(m, t, 'N'), m => ends(m, t, 'S'), m => { endFoot(m, t, 'N'); endFoot(m, t, 'S') }, m => { east(m, t, 0); eastFoot(m, t) }, m => east(m, t, 1), m => east(m, t, 2),
  m => lobby(m, t), (m, c) => front(m, c, t, 0, 7), (m, c) => front(m, c, t, 7, 14), m => canopy(m, t), m => hanging(m, t, 0), m => hanging(m, t, 1), m => { terrace(m, t); forecourt(m, t) }, (m, c) => { apron(m, c, t); doors(m, c, t) }, m => roof(m, t)]
/** In order, about one a frame. */
const NEAR = [podium, ...TOWERS.flatMap(tower), garden, road, signs, (m: Mesher, c: Ctx) => { course(m, c, 0, 2); course(m, c, 3, 4) }, (m: Mesher, c: Ctx) => course(m, c, 2, 3, 0, 0.5), (m: Mesher, c: Ctx) => course(m, c, 2, 3, 0.5, 1), southHedge].map(world)
const CLOSE = TOWERS.flatMap((t): Draw[] => [...range(PANELS, 32).map(([a, b]): Draw => m => edges(m, t, a, b)), m => trees(m, t, 0, 10), m => trees(m, t, 10, 20), (m, c) => bedding(m, c, t)]).concat(gardenShrubs, southTrees).map(world)
const l: Landmark = {
  id: 'skyview', name: 'The Skyview 10 and 20', at: AT, r: 185,
  far: world(far), near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids,
}
export default l
