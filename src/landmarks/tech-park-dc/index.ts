// Data centre in CapitaLand's International Tech Park, between Block A and the blue tube footbridge on Inorbit Mall Road. It is on no open map; dossier and measurements: docs/research/landmarks/tech-park-dc.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { AT } from './frame'
import { coolersA, coolersB, deck, plant, roof } from './roof'
import { canopy, fences, hut, solids } from './site'
import { front, rear, southEast } from './walls'
const world = (f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
const NEAR = [(m: Mesher) => front(m), (m: Mesher) => southEast(m), (m: Mesher) => rear(m), (m: Mesher) => roof(m), (m: Mesher) => deck(m), coolersA, coolersB, (m: Mesher) => plant(m), canopy, fences, hut].map(world)
const l: Landmark = {
  id: 'tech-park-dc', name: 'Data centre, International Tech Park Hyderabad', at: AT, r: 78,
  far: world(m => { for (const f of [front, southEast, rear, roof, deck, plant]) f(m, false) }), near: NEAR[0], parts: NEAR.slice(1), solids,
}
export default l
