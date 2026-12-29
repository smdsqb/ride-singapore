// CapitaLand International Tech Park Hyderabad, Block A, on Inorbit Mall Road opposite Sattva Knowledge City; the ride starts beside it.
// Dossier: docs/research/landmarks/tech-park.md. The outline is the corrected one, see frame.ts.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { back, bondA, bondB, boxesA, boxesB, detail, endNW, ends, endSE, terraces, vents } from './facade'
import { endsFoot, endsFootFar, foot, footFar, garage, hall } from './foot'
import { beds, boards, boxes, portal, steps, strip, tents, things, wall } from './forecourt'
import { AT } from './frame'
import { roofFar, roofs } from './roof'
import { signs } from './signs'
import { solids } from './walls'
const world = (f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
/** In order, one a frame (docs: src/landmarks/README.md). */
const NEAR = [boxesA, boxesB, bondA, bondB, endSE, endNW, terraces, back, ...roofs, vents, signs, ...foot, garage, (m: Mesher) => hall(m), ...endsFoot, steps, boxes, (m: Mesher, ctx: Ctx) => wall(m, ctx), tents, (m: Mesher, ctx: Ctx) => portal(m, ctx), strip].map(world), CLOSE = [...boards, ...things, ...beds].map(world)
const FAR = world((m, ctx) => { detail(false); try { for (const f of [boxesA, boxesB, bondA, bondB, ends, terraces, back, roofFar]) f(m); footFar(m, ctx); hall(m, false); endsFootFar(m, ctx); wall(m, ctx, false); portal(m, ctx, false) } finally { detail(true) } })
const l: Landmark = {
  id: 'tech-park', name: 'International Tech Park Hyderabad, Block A', at: AT, r: 125,
  far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids,
}
export default l
