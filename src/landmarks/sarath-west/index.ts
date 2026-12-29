// West and north of Sarath City Capital Mall, in three groups that load on their own: Asian Sun City's south row, its single tower and the tennis court; its north group with the club house; the dark glass office with Block D.
// Dossier: docs/research/landmarks/sarath-west.md. Modelled in world metres with the drawing helpers of kc-around.
import type { Landmark, Part } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { detail, type P } from '../kc-around/frame'
import { CLUB, DE, DF, DRUM, DT, DW, LANE, OFFICE, club, flat, flatRoof, ground, office, officeRoof } from './blocks'
import { COURT, LEVEL, court } from './court'
import { MIDDLE, NORTH, SOUTH, TOP, pieces } from './suncity'
type F = (m: Mesher, ctx: Ctx) => void
const world = (at: P, f: F): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, ctx) } finally { m.pop() } }
const ring = (s: Solids, p: readonly P[], y0: number, y1: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) })
function group(id: string, name: string, at: P, r: number, near: readonly F[], solids: (s: Solids) => void): Landmark {
  const parts = near.map(f => world(at, f)); return { id, name, at: [at[0], at[1]], r, reach: 330, near: parts[0], parts: parts.slice(1), far: world(at, (m, ctx) => { detail(false); try { for (const f of near) f(m, ctx) } finally { detail(true) } }), solids }
}
const lots = (r: typeof DE, west: boolean, n: number): F[] => [...Array.from({ length: Math.ceil(r.edges.length / n) }, (_, k): F => m => { for (let i = k * n; i < Math.min(r.edges.length, k * n + n); i++) flat(m, r.edges[i], i) }), m => ground(m, west), m => flatRoof(m, west)]
const S: readonly F[] = [...pieces(SOUTH, 2), ...pieces(MIDDLE, 2), court], N: readonly F[] = [...pieces(NORTH, 2), club]
const O: readonly F[] = [m => { for (let i = 0; i < 3; i++) office(m, i) }, m => { for (let i = 3; i < OFFICE.length; i++) office(m, i) }, officeRoof, ...lots(DE, false, 12), ...lots(DW, true, 12)]
const south = (s: Solids) => { ring(s, SOUTH.ring, 32, TOP + 1); ring(s, MIDDLE.ring, 32, TOP + 1); ring(s, COURT, 32.5, LEVEL + 3.4) }
const north = (s: Solids) => { ring(s, NORTH.ring, 31, TOP + 1); ring(s, CLUB, 31, 52); ring(s, DRUM, 31, 45.6) }
const east = (s: Solids) => {
  ring(s, OFFICE, 32, 80); ring(s, DE.ring, 32, DT + 1); ring(s, DW.ring, DF - 0.4, DT + 1)
  const [a, b] = LANE; ring(s, [[-2048.6, -2286.4], [a[0] - 3.7, -2286.4], [b[0] - 3.1, -2326.6], [-2048.6, -2326.6]], 32, DF - 0.4); ring(s, [[a[0] + 3.1, -2286.4], [-2023.4, -2286.4], [-2023.4, -2326.6], [b[0] + 3.7, -2326.6]], 32, DF - 0.4)
}
export const each: Landmark[] = [
  group('sarath-west', 'Asian Sun City, south row', [-2188, -2165], 95, S, south),
  group('sarath-west-north', 'Asian Sun City, north row and club house', [-2190, -2332], 80, N, north),
  group('sarath-west-east', 'Glass office and Block D', [-2057, -2302], 88, O, east),
]
/** All of them as one place: for the checks in tests/ and tools/accuracy.mjs, which read the default export only (its limits hold for each group, not for this sum). */
const all = group('sarath-west', 'West and north of Sarath City Capital Mall', [-2110, -2250], 240, [...S, ...N, ...O], s => { south(s); north(s); east(s) })
export default all
