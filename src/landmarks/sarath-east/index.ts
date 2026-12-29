// The row on the east side of the Kothaguda-Kondapur Flyover, opposite Sarath City Capital Mall, and what stands behind it, in four groups that load for themselves: the row of showrooms and restaurants, the west and the
// east half of the white flats, and Trendset Jayabheri. Dossier: docs/research/landmarks/sarath-east.md. Modelled in world metres (frame.ts of kc-around).
import type { Landmark, Part } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { detail, type P } from '../kc-around/frame'
import { CLUB, TOWERS, WALL, club, corners, foot, tower, wall } from './flats'
import * as R from './row'
import * as T from './trendset'
type F = (m: Mesher, ctx: Ctx) => void
const world = (at: P, f: F): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, ctx) } finally { m.pop() } }
const ring = (s: Solids, p: readonly P[], y0: number, y1: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) })
function group(id: string, name: string, at: P, r: number, near: readonly F[], solids: (s: Solids, ctx: Ctx) => void): Landmark {
  const parts = near.map(f => world(at, f)); return { id, name, at: [at[0], at[1]], r, reach: 320, near: parts[0], parts: parts.slice(1), far: world(at, (m, ctx) => { detail(false); try { for (const f of near) f(m, ctx) } finally { detail(true) } }), solids }
}
const towers = (from: number, to: number): F[] => TOWERS.slice(from, to).flatMap((_, i) => [0, 1, 2].map((p): F => (m, c) => tower(m, c, from + i, p)))
const ROW: F[] = [R.silverFront, R.silverSide, R.silverRoof, R.sheds, R.taza, R.glassFront, R.glassBack, R.whiteRow, R.dark], WEST: F[] = [...towers(0, 3), club, wall], EAST: F[] = towers(3, 6), HOUSE: F[] = [T.south, T.southBands, T.east, T.north, T.west, T.roof]
const row = (s: Solids) => { for (const [r, h] of [[R.SILVER, R.H.silver], [R.SHED2, R.H.shed2], [R.SHED1, R.H.shed1], [R.LOW, R.H.low], [R.TAZA, R.H.taza], [R.GLASS, R.H.glass], [R.WHITE, R.H.white], [R.BACK, R.H.back], [R.GREY, R.H.grey], [R.DARK, R.H.dark], [R.BAGARA, 39]] as const) ring(s, r, 26, h) }
const flats = (from: number, to: number) => (s: Solids, ctx: Ctx) => { for (let i = from; i < to; i++) ring(s, corners(i, 0.2), 24, foot(ctx, i) + 58) }
const west = (s: Solids, ctx: Ctx) => { flats(0, 3)(s, ctx); const c = Math.cos(23.9 * Math.PI / 180), d = Math.sin(23.9 * Math.PI / 180); ring(s, [[-12.5, 17], [12.5, 17], [12.5, -17], [-12.5, -17]].map(([x, z]) => [CLUB[0] + x * c - z * d, CLUB[1] + x * d + z * c] as P), 24, 42); s.addWall(WALL[0][0], WALL[0][1], WALL[1][0], WALL[1][1], 26, 34.5) }
const house = (s: Solids) => ring(s, T.RING, 24, T.TOP)
export const each: Landmark[] = [
  group('sarath-east', 'Showrooms and Barbeque Nation, Kothaguda', [-1865, -2090], 130, ROW, row),
  group('sarath-flats-west', 'White flats opposite Sarath City, west row', [-1785, -2065], 85, WEST, west),
  group('sarath-flats-east', 'White flats opposite Sarath City, east row', [-1698, -2042], 85, EAST, flats(3, 6)),
  group('sarath-trendset', 'Trendset Jayabheri', [-1684, -2184], 65, HOUSE, house),
]
/** All of them as one place, for the checks in tests/ and tools/accuracy.mjs, which read the default export only; the limits of triangles hold for each group. */
const all = group('sarath-east', 'East of Sarath City Capital Mall', [-1770, -2090], 210, [...ROW, ...WEST, ...EAST, ...HOUSE], (s, ctx) => { row(s); west(s, ctx); flats(3, 6)(s, ctx); house(s) })
export default all
