// The smaller houses north of Sarath City Capital Mall, in two groups that load on their own: the double house of Sameer Clinic and Sachdev Sports with its neighbours, and the flats round the next lane.
// Dossier: docs/research/landmarks/sarath-north.md. Modelled in world metres with the drawing helpers of kc-around.
import type { Landmark, Part } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { detail, type P } from '../kc-around/frame'
import { DOUBLE, H, Y, clinic, house, sports } from './draw'
import { HOUSES } from './houses'
type F = (m: Mesher, ctx: Ctx) => void
const world = (at: P, f: F): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, ctx) } finally { m.pop() } }
const ring = (s: Solids, p: readonly P[], y0: number, y1: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) })
function group(id: string, name: string, at: P, r: number, near: readonly F[], solids: (s: Solids) => void): Landmark {
  const parts = near.map(f => world(at, f)); return { id, name, at: [at[0], at[1]], r, reach: 260, near: parts[0], parts: parts.slice(1), far: world(at, (m, ctx) => { detail(false); try { for (const f of near) f(m, ctx) } finally { detail(true) } }), solids }
}
const of = (g: 'S' | 'N'): F[] => HOUSES.flatMap((h, k) => h.g === g ? [(m: Mesher) => house(m, h, k)] : []), walls = (s: Solids, g: 'S' | 'N') => { for (const h of HOUSES) if (h.g === g) ring(s, h.p, h.y - 1, h.y + h.h + 0.9) }
const S: readonly F[] = [clinic, sports, ...of('S')], N = of('N')
const south = (s: Solids) => { ring(s, DOUBLE, Y - 1, Y + H + 0.9); walls(s, 'S') }, north = (s: Solids) => walls(s, 'N')
export const each: Landmark[] = [
  group('sarath-north', 'Sachdev Sports, Sameer Clinic and neighbours', [-1877, -2217], 56, S, south),
  group('sarath-north-lane', 'Houses round the lane north of Sachdev Sports', [-1857, -2282], 52, N, north),
]
/** Both as one place: for the checks in tests/ and tools/accuracy.mjs, which read the default export only. */
const all = group('sarath-north', 'Houses north of Sarath City Capital Mall', [-1868, -2245], 90, [...S, ...N], s => { south(s); north(s) })
export default all
