import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { COL, face, FOOT, site, TERRACE, TOWERS } from './frame'
import { east, eastFoot, ends } from './ends'
import { canopy, front, podium } from './site'
import { roof } from './roof'
import { screenFar } from './screen'
/** The whole place in under 3,000 triangles. */
export function far(m: Mesher, ctx: Ctx) {
  podium(m, ctx); for (const t of TOWERS) { screenFar(m, t); ends(m, t, 'N', false); ends(m, t, 'S', false); east(m, t, 0, false); eastFoot(m, t, false); roof(m, t, false); front(m, ctx, t, 0, 14, false); canopy(m, t, false)
    site(m, t, () => { m.look({ col: 0x4a4a3c, rough: 0.9 }); face(m, 0, t.L, TERRACE, 17.8, -1.5); m.look({ col: COL.granite, rough: 0.5 }); face(m, 0, t.L, 17.8, FOOT, -0.2) }) }
}
