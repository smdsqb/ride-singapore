// Plain neighbours of Shilpakala Vedika, Cyber Towers and Trident that a rider sees from the road, in four groups, each loaded for itself: service block of Cyber Towers with its sheds, the building site beside Hotel Maritan,
// Hotel Supraja Cyber View, Medicover's main block. Dossier: docs/research/landmarks/shilpa-around.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { detail, type P } from './frame'
import { MED, Y1 as MEDTOP, roof as medRoof, wall } from './medicover'
import { NET, TOP, frame, nets } from './nets'
import { BLOCK, CABINS, TENT, cabins, sheds, tent, walls } from './service'
import { HOTEL, Y1 as HOTELTOP, hotel, terrace } from './supraja'
type F = (m: Mesher, ctx: Ctx) => void
const world = (at: P, f: F): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, ctx) } finally { m.pop() } }
const ring = (s: Solids, p: readonly P[], y0: number, y1: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) })
function group(id: string, name: string, at: P, r: number, near: readonly F[], solids: (s: Solids) => void): Landmark {
  const parts = near.map(f => world(at, f)); return { id, name, at: [at[0], at[1]], r, reach: 300, near: parts[0], parts: parts.slice(1), far: world(at, (m, ctx) => { detail(false); try { for (const f of near) f(m, ctx) } finally { detail(true) } }), solids }
}
const SERVICE: readonly F[] = [walls, sheds, cabins, tent], SITE: readonly F[] = [frame, nets], INN: readonly F[] = [...[0, 1, 2, 3].map((i): F => (m, c) => hotel(m, c, i)), terrace], CLINIC: readonly F[] = [...[0, 1, 2, 3].map((i): F => (m, c) => wall(m, c, i)), medRoof]
const service = (s: Solids) => { ring(s, BLOCK, 23, 32.1); ring(s, CABINS, 24, 32.5); ring(s, TENT, 24, 35.5) }, site = (s: Solids) => ring(s, NET, 24, TOP), inn = (s: Solids) => ring(s, HOTEL, 21, HOTELTOP), clinic = (s: Solids) => ring(s, MED, 12, MEDTOP)
export const each: Landmark[] = [
  group('shilpa-around', 'Service block of Cyber Towers', [-333, -1346], 48, SERVICE, service),
  group('sa-site', 'Building site beside Hotel Maritan', [-372, -1197], 17, SITE, site),
  group('sa-supraja', 'Hotel Supraja Cyber View', [-235, -1587], 24, INN, inn),
  group('sa-medicover', 'Medicover Hospitals', [-304, -955], 40, CLINIC, clinic),
]
/** All of them as one place, for the checks in tests/ and tools/accuracy.mjs, which read the default export only. */
export default group('shilpa-around', 'Round Shilpakala Vedika', [-304, -1270], 345, [...SERVICE, ...SITE, ...INN, ...CLINIC], s => { service(s); site(s); inn(s); clinic(s) })
