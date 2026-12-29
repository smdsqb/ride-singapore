// Raheja Mindspace, HITEC City, southern row: Buildings 10, 11, 12A, 12B, 12C, 12D, 14, 20 and 22 (The Westin), their gates and forecourts, and the
// granite block wall on the median of the inner road. Facts: docs/research/landmarks/mindspace.md and .json. Each building draws itself (one file or function each).
import type { Landmark, Part } from '../index'
import { AT, type Draw } from './site'
import { b12a, b12c } from './family'
import { b12b } from './b12b'
import { b12d } from './b12d'
import { b14 } from './b14'
import { b20 } from './b20'
import { b11 } from './b11'
import { b10 } from './b10'
import { b22 } from './b22'
import { median } from './median'
import { yard } from './yard'
import { close } from './close'
import { solids } from './walls'
import { only, without } from '../mindspace/late'
/** World metres to metres round `at`; one broken piece must not take the others with it. */
const part = (name: string, f: Draw, near: boolean): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); try { f(m, ctx, near) } catch (e) { console.error(`[mindspace-south ${name}]`, e) } m.pop() }
/** One small piece per block or side, in the order a rider meets them. Used for far() as well. */
export const DRAW: readonly (readonly [string, Draw])[] = [...b12a, ...b12b, ...b12c, ...b12d, ...b14, ...b20, ...b11, ...b10, ...b22, ...median, ...yard]
/** near() in pieces, one or more a frame during the ride. Every piece sets its own look and restores its frame. */
export const PARTS: Part[] = DRAW.map(([n, f]) => part(n, (m, ctx, near) => without(() => f(m, ctx, near)), true))
/** Pieces with small things that wait for close(): door leaves, slats of the gates, what stands in the guard cabins, studs on the median, paving at the foot of the walls, the upper net of 12D. */
const LATE = /gate|median|ribbon|block|foot|front|court|lattice|jali|barriers|rest/
/** close() in pieces: the doors of 11, 12D and 14, the hedge and garden of 12D; then the small things of LATE. */
export const CLOSE: Part[] = [...close.map(([n, f]) => part(n, f, true)), ...DRAW.filter(([n]) => LATE.test(n)).map(([n, f]) => part(n, (m, ctx, near) => only(m, q => f(q, ctx, near)), true))]
const FAR: Part[] = DRAW.map(([n, f]) => part(n, f, false))
const south: Landmark = {
  id: 'mindspace-south', name: 'Mindspace, Buildings 10 to 22', at: AT, r: 372, closeReach: 0,
  far: (m, ctx, y) => { for (const f of FAR) f(m, ctx, y) },
  near: PARTS[0], parts: PARTS.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1),
  solids,
}
export default south
