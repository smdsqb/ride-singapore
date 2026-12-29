// Sarath City Capital Mall, Kondapur: south front to the lane, east front to the road and the flyover, roof as seen from it.
// Dossier: docs/research/landmarks/sarath-city.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { AT } from './frame'
import { corner, entrance, foot, frames, parking, patches, relief, shelves, whiteEnd } from './facade'
import { deck, plant, sides, skylights } from './roof'
import { pictures } from './art'
import { beds, stripes, things } from './court'
import { name, signs } from './signs'
import { solids } from './solids'
type F = (m: Mesher, ctx: Ctx) => void
const world = (f: F): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
/** In order, one a frame (src/landmarks/README.md). */
const NEAR = ([patches, m => corner(m, false, true), m => corner(m, true, true), m => shelves(m, false, true), m => shelves(m, true, true), m => { frames(m, false, true); frames(m, true, true) }, (m, c) => foot(m, c, false, true), (m, c) => foot(m, c, true, true), (m, c) => entrance(m, c, false, true), (m, c) => entrance(m, c, true, true), m => parking(m, true), (m, c) => whiteEnd(m, c, true), m => deck(m, true), m => skylights(m, true), plant, m => sides(m, true), name, m => signs(m, false), m => signs(m, true), stripes, beds, things] as F[]).map(world)
const CLOSE = ([m => relief(m, false), m => relief(m, true)] as F[]).map(world)
const FAR = world((m, ctx) => { patches(m); for (const south of [false, true]) { corner(m, south, false); shelves(m, south, false); frames(m, south, false); foot(m, ctx, south, false); entrance(m, ctx, south, false) } parking(m, false); whiteEnd(m, ctx, false); deck(m, false); skylights(m, false); sides(m, false) })
const l: Landmark = { id: 'sarath-city', name: 'Sarath City Capital Mall', at: AT, r: 125, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), extra: pictures, solids }
export default l
