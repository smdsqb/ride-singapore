// Sattva Knowledge City from Inorbit Mall Road: JPMorgan block, Octave, Elixir, both gate portals and the whole front.
// The blocks to the west (Novartis, Orwell, twin block) live in knowledge-city-west. Dossier: docs/research/landmarks/knowledge-city.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { court } from './court'
import { AT, type Piece } from './frame'
import { forecourt, front, portals } from './front'
import { solids } from './walls'
import { canopy } from './canopy'
import { greens } from './green'
import { elixir, elixirBody, elixirTop, gates, guitar } from './elixir'
import { roofs } from './roofs'
import { detail, jpm, octave, plants, shops } from './towers'
import { west } from './west'
const world = (m: Mesher, y: number, f: () => void) => { m.push().move(-AT[0], -y, -AT[1]); f(); m.pop() }
/** Each piece draws in world metres and says itself how fine it is, because far() of another landmark may run between two pieces. */
const part = (f: Piece): Part => (m, ctx, y) => world(m, y, () => { detail(true); f(m, ctx, true) })
const MASS: readonly Piece[] = [...jpm, ...octave, ...west, ...roofs, elixir, elixirBody, elixirTop, ...canopy, plants, ...portals], NEAR = [...MASS, ...front, ...greens].map(part), CLOSE = [...forecourt, ...court, ...shops, guitar, gates].map(part)
const l: Landmark = {
  id: 'knowledge-city', name: 'Sattva Knowledge City', at: AT, r: 185,
  far(m, ctx, y) { detail(false); try { world(m, y, () => { for (const f of MASS) f(m, ctx, false) }) } finally { detail(true) } },
  near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids,
}
export default l
