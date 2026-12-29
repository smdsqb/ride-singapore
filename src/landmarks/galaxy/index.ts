// Galaxy by Auro Realty (Aurobindo Galaxy) and the pale tower beside it (LTIMindtree, now signed LTM), Hitech City Main Road.
// Dossier: docs/research/landmarks/galaxy.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { foot } from './base'
import { AT, L, mode } from './frame'
import { paleEast, palePark, paleSouth, paleTop, paleWest } from './pale'
import { signs } from './signs'
import { solids } from './solids'
import { canopy, fence, name, park, shed, white } from './street'
import { eastGlass, eastNet, ends, roof, westDark, westStrips } from './tower'
const world = (f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
/** In order, one a frame (docs: src/landmarks/README.md). */
const NEAR = [westDark(0), westDark(1), westDark(2), westStrips, eastGlass(0, 65), eastGlass(65, 130), eastGlass(130, L), eastNet, ends, roof, foot, signs, paleEast, paleWest, paleSouth, paleTop, palePark, canopy, name, fence(0), fence(1), (m: Mesher, ctx: Ctx) => { for (const i of [2, 3, 4]) fence(i)(m, ctx) }, park, shed, white].map(world)
const FAR = world((m, ctx) => { mode.near = false; try { for (const f of [westDark(0), westDark(1), westDark(2), westStrips, eastGlass(0, L), eastNet, ends, roof, foot, paleEast, paleWest, paleSouth, paleTop, palePark]) f(m, ctx) } finally { mode.near = true } })
const l: Landmark = { id: 'galaxy', name: 'Galaxy and LTIMindtree', at: AT, r: 232, far: FAR, near: NEAR[0], parts: NEAR.slice(1), solids }
export default l
