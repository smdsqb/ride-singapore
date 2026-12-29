import type { Landmark } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { AT, runs, type Part } from './site'
import { body, bridgeN, farDeck, fins, frame, landing, landingN, lights, platform, ribbon, rims } from './deck'
import { collars, columnSolids, columns, farColumns, pipes, planters, posts } from './columns'
import { garden, gardenPlants, gardenSolids, stones } from './garden'
import { core, flights, rampFoot, stairSolids, tower } from './stairs'
import { cells, farPylons, pylons, pylonSolids } from './pylons'
import { bollards, circleSolids, farIslands, guard, northIsland, northPlants, southIsland, southPlants } from './circles'
import { farFeathers, featherSolids, feathers } from './feathers'
import { bear, bearBed, bearSolids, farBear, mounds, shrubs, turfs } from './bear'
import { farFlower, flower, flowerSolids } from './flower'
import { band, barriers, farMural, muralSolids, painting } from './mural'
import { board, fence, scuffs, signSolids, stallKit } from './signs'
import { leafy } from './leaves'
/**
 * Mindspace Junction in three places, each loaded for itself: the skywalk with both rings and the S circle; the N circle with the feathers; the rotary with bear, flower, mural, board, fence and tea stall.
 * near and close are lists of small pieces; the loader builds one a frame. `default` is all of it in one, for the accuracy tool and the ride tests; the game takes `each`.
 */
const [ringS, ringN, west, link, east, spur, ramp] = runs()
type Far = (m: Mesher, ctx: Ctx, y: number) => void
interface Place { id: string; name: string; at: [number, number]; r: number; reach: number; closeReach: number; far: Far[]; near: Part[]; close: Part[]; solids: ((s: Solids, ctx: Ctx) => void)[] }
const PLACES: Place[] = [
  { id: 'mindspace-junction', name: 'Mindspace Junction', at: [AT[0], AT[1]], r: 262, reach: 250, closeReach: -165,
    far: [(m, _c, y) => farDeck(m, y), farColumns, farPylons, (m, c, y) => farIslands(m, c, y)],
    near: [
      body(ringS), fins(ringS), frame(ringS), columns(['ringS']), platform, landing, posts, pipes, flights, core, garden, gardenPlants, pylons, southIsland, bollards(false),
      body(ringN), ribbon(ringN), frame(ringN), columns(['ringN']), body(west), ribbon(west), frame(west), columns(['west']), body(link), ribbon(link), frame(link), columns(['link']), body(ramp), ribbon(ramp), frame(ramp), columns(['ramp']), rampFoot, landingN, bridgeN, tower,
      body(east), ribbon(east), frame(east), body(spur), ribbon(spur), frame(spur), columns(['east', 'spur']), lights([ringS, ringN, west, link, east, spur, ramp]),
    ],
    close: [collars, rims(ringS), stones, bollards(true), southPlants(0, 4), leafy(southPlants(0, 2)), leafy(southPlants(2, 4)), leafy(gardenPlants), cells(0), cells(1), cells(2), cells(3)],
    solids: [columnSolids, stairSolids, gardenSolids, pylonSolids, circleSolids] },
  { id: 'mindspace-feathers', name: 'Mindspace N circle', at: [-281.5, -428.9], r: 14, reach: 330, closeReach: 45, far: [farFeathers], near: [northIsland, feathers, northPlants, guard], close: [leafy(northPlants), leafy(planters)], solids: [featherSolids] },
  { id: 'mindspace-rotary', name: 'Mindspace rotary', at: [-622, -245], r: 80, reach: 330, closeReach: 15,
    far: [(m, _c, y) => farBear(m, y), farFlower, (m, _c, y) => farMural(m, y)],
    near: [bear, mounds, bearBed, shrubs(0, 34), flower, band, painting(0, 24), painting(24, 48), barriers, board, fence],
    close: [leafy(bearBed), leafy(shrubs(0, 6)), leafy(shrubs(6, 10)), leafy(shrubs(10, 14)), leafy(shrubs(14, 18)), leafy(shrubs(18, 34)), turfs(0), turfs(1), scuffs, stallKit],
    solids: [bearSolids, flowerSolids, muralSolids, signSolids] },
]
/** Pieces are written for the frame round AT; a place with another centre shifts them. */
const shift = (at: readonly [number, number]) => (f: Part): Part => at[0] === AT[0] && at[1] === AT[1] ? f : (m, ctx, y) => { m.push().move(AT[0] - at[0], 0, AT[1] - at[1]); f(m, ctx, y); m.pop() }
const make = (p: Place): Landmark => { const s = shift(p.at), near = p.near.map(s), close = p.close.map(s), far = p.far.map(s); return { id: p.id, name: p.name, at: p.at, r: p.r, reach: p.reach, closeReach: p.closeReach, far(m, ctx, y) { for (const f of far) f(m, ctx, y) }, near: near[0], parts: near.slice(1), close: close[0], closeParts: close.slice(1), solids(so, ctx) { for (const f of p.solids) f(so, ctx) } } }
export const each: Landmark[] = PLACES.map(make)
const all = <K extends 'far' | 'near' | 'close' | 'solids'>(k: K) => PLACES.flatMap(p => p[k] as Place[K][number][]) as Place[K]
export default make({ ...PLACES[0], far: all('far'), near: all('near'), close: all('close'), solids: all('solids') })
