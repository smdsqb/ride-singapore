// The petrol stations of the area (stations.ts), in six groups of neighbours, and the low sheet roofs beside Inorbit Mall that used to look like one (sheds.ts).
import type { Landmark, Part } from '../index'
import { ALL, GROUPS, type P, type Station } from './stations'
import { station } from './model'
import { AT, shedWalls, sheds } from './sheds'
import { walls } from './walls'
const world = (at: P, f: (m: Parameters<Part>[0], ctx: Parameters<Part>[1]) => void): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, ctx) } finally { m.pop() } }
function group(id: string, name: string, at: P, r: number, list: readonly Station[], yard: boolean): Landmark {
  const parts = list.map(s => world(at, (m, ctx) => station(m, ctx, s, true))); if (yard) parts.push(world(at, (m, ctx) => sheds(m, ctx, true)))
  return { id, name, at: [at[0], at[1]], r, reach: 220, closeReach: 0, near: parts[0], parts: parts.slice(1), far: world(at, (m, ctx) => { for (const s of list) station(m, ctx, s, false); if (yard) sheds(m, ctx, false) }), solids(s, ctx) { for (const t of list) walls(s, ctx, t); if (yard) shedWalls(s, ctx) } }
}
/** What the game loads. The yard beside Inorbit goes with the Madhapur group, whose circle holds it. */
export const each: Landmark[] = GROUPS.map(g => group(g.id, g.name, g.at, g.r, g.list, g.id === 'fuel-madhapur'))
/** All of them as one place: for the checks in tests/, which read the default export only. */
const all: Landmark = group('petrol-stations', 'Petrol stations', [0, 0], 2600, ALL, true)
export default all
