// The Phoenix Avance office campus, HITEC City Phase 2: three black glass towers on an open car park, the white wavy house beside them, H04 (Cognizant), H02, H01A, Avance Business Hub, Quest Diagnostics, Optum, Technip and the
// white Tech Mahindra house at the gate. Five groups of neighbours, each loaded for itself. Facts and sources: docs/research/landmarks/avance.json. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { detail, type P } from './frame'
import { LEAF, STOREYS, garden, storey } from './leaf'
import { H01, H02, H04, HUB, OPTUM, QUEST, TECHM, TECHNIP, WING, body, h01, h02, h04, h04roof } from './offices'
import { POSTS, gate, rubble } from './site'
import { DECK, EAST, POD, SOUTH, TOP, WEST, crown, deck, podium, shaft, sign } from './towers'
type F = (m: Mesher, ctx: Ctx) => void
const world = (at: P, f: F): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, ctx) } finally { m.pop() } }
const ring = (s: Solids, p: readonly P[], y0: number, y1: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) })
function group(id: string, name: string, at: P, r: number, list: readonly F[], solids: (s: Solids, ctx: Ctx) => void): Landmark {
  const parts = list.map(f => world(at, f)); return { id, name, at: [at[0], at[1]], r, reach: 420, near: parts[0], parts: parts.slice(1), far: world(at, (m, ctx) => { detail(false); try { for (const f of list) f(m, ctx) } finally { detail(true) } }), solids }
}
const four = [0, 1, 2, 3], T = [SOUTH, EAST, WEST]
const TOWERS: readonly F[] = [deck, ...POD.map((_, i): F => (m, c) => podium(m, c, i, i + 1)), ...T.flatMap(t => [...four.map((i): F => m => shaft(m, t, i)), (m: Mesher) => crown(m, t)]), sign, ...Array.from({ length: STOREYS }, (_, k): F => m => storey(m, k)), garden, rubble]
const COG: readonly F[] = [...four.map((i): F => m => h04(m, i)), h04roof], MID: readonly F[] = [h02, h01, m => body(m, HUB)], NORTH: readonly F[] = [QUEST, OPTUM, WING, TECHNIP].map((b): F => m => body(m, b)), DOOR: readonly F[] = [m => body(m, TECHM), gate]
const towers = (s: Solids) => { ring(s, POD, 32, DECK + 1); for (const t of T) ring(s, t.ring, t.y0 - 2, TOP); ring(s, LEAF, 40, 68) }, cog = (s: Solids) => ring(s, H04, 34, 84)
const mid = (s: Solids) => { ring(s, H02, 42, 78); ring(s, H01, 38, 80); ring(s, HUB.ring, 40, 84) }, north = (s: Solids) => { for (const b of [QUEST, OPTUM, WING, TECHNIP]) ring(s, b.ring, b.y0, b.top) }
const door = (s: Solids) => { ring(s, TECHM.ring, 44, 84); for (const [x, z] of POSTS) s.addCircle(x, z, 0.28, 44, 54) }
export const each: Landmark[] = [
  group('avance', 'Phoenix Avance towers', [-1060, -890], 125, TOWERS, towers), group('avance-h04', 'H04, Cognizant', [-1307, -875], 62, COG, cog), group('avance-mid', 'H02, H01A and Avance Business Hub', [-1240, -1005], 95, MID, mid),
  group('avance-north', 'Quest Diagnostics, Optum and Technip', [-1355, -1065], 160, NORTH, north), group('avance-gate', 'Tech Mahindra and the campus gate', [-1097, -1080], 82, DOOR, door),
]
/** All of them as one place, for the checks in tests/ and tools/accuracy.mjs (the limits of 3k and 45k triangles hold for each group, not for this sum). */
export default group('avance', 'Phoenix Avance', [-1200, -960], 330, [...TOWERS, ...COG, ...MID, ...NORTH, ...DOOR], s => { towers(s); cog(s); mid(s); north(s); door(s) })
