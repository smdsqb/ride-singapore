// Prints where the game asks the rider to stop for a customer, [[x, z], ...], so that no stall is put there. Uses the game's own code on roads.json.
import { readFileSync } from 'node:fs'
Object.defineProperty(globalThis, 'self', { value: { name: 'hyd:miyapur' }, configurable: true })
const src = p => import(new URL('../../src/' + p, import.meta.url).href)
const { RoadGraph } = await src('core/roads.ts'), { Atlas } = await src('game/atlas.ts'), { Router } = await src('game/route.ts')
const roads = new RoadGraph(); roads.load(JSON.parse(readFileSync(new URL('../../public/miyapur/world/roads.json', import.meta.url), 'utf8')))
console.log(JSON.stringify([...Atlas.of(roads, new Router(roads)).halts.values()].map(h => [+h.mx.toFixed(2), +h.mz.toFixed(2)])))
