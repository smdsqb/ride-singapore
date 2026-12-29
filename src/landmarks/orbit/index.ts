// Orbit, My Home Twitza, Cafe Niloufer and the TG Transco grid station between Dallas Centre Road and HITEC City Main Road.
// Dossier: docs/research/landmarks/orbit.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { AT, detail } from './frame'
import { canopy, garden, gates, lawns, mural, pylon, twitzaPlot, walls } from './grounds'
import { machines, names, niloufer, plantRoom, porch } from './niloufer'
import { plot, slabs } from './plot'
import { signs, twitzaSigns } from './signs'
import { solids } from './solids'
import { annex, block, boards, control, hall, masses, pump, wing } from './station'
import { base, blinds, east, north, recess, roof, sashes, south, west } from './tower'
import { twEast, twNorth, twRoof, twSouth, twWest } from './twitza'
import { bays, buses, firewalls, mast, paving, transformers } from './yard'
type F = (m: Mesher, ctx: Ctx) => void
const world = (f: F): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
/** In order, one a frame (src/landmarks/README.md). */
const NEAR = ([east, south, north, west, recess, base, roof, blinds, signs, twSouth, twNorth, twWest, twEast, twRoof, twitzaSigns, niloufer, plantRoom, machines, names, porch, slabs, plot, control, wing, hall, pump, block, annex, boards, paving, firewalls, transformers, buses, walls, mural, gates, garden, canopy, pylon, twitzaPlot, lawns] as F[]).map(world)
const CLOSE = ([sashes, bays, (m, c) => mast(m, c, 0), (m, c) => mast(m, c, 1)] as F[]).map(world)
const FAR = world((m, ctx) => { detail(false); try { for (const f of [east, south, north, west, recess, base, roof, twSouth, twNorth, twWest, twEast, twRoof, niloufer, plantRoom, walls, masses] as F[]) f(m, ctx) } finally { detail(true) } })
const l: Landmark = { id: 'orbit', name: 'Orbit, My Home Twitza and TG Transco Raidurg', at: AT, r: 190, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default l
