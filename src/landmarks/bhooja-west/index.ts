// The row across HITEC City Main Road, west of My Home Bhooja: Ishtaa's block, Lux Hospitals and the showroom beside it, EuroSchool, Damro, the houses of Lumbini Avenue, the clad hall, Quality Inn, the clinic house, Preston Prime Mall.
// Dossier: docs/research/landmarks/bhooja-west.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import { AT, detail } from './frame'
import { blue, corner, damro, hotel, office, rose, row1, row1b, row2, row2b } from './middle'
import { arch, ishtaa, low, lux, perf, school, showroom } from './north'
import { solids } from './solids'
import { clinic, hall, inn, mallFront, mallNames, mallRoof, mallSides } from './south'
type F = (m: Mesher) => void
const world = (f: F): Part => (m, _ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m); m.pop() }
/** In order, one a frame (src/landmarks/README.md). */
const ALL: F[] = [lux, arch, showroom, perf, low, damro, corner, hall, inn, mallFront, mallNames, mallSides, mallRoof, clinic, ishtaa, school, blue, rose, hotel, row1, row1b, row2, row2b, office], NEAR = ALL.map(world)
const FAR = world(m => { detail(false); try { for (const f of ALL) f(m) } finally { detail(true) } })
const l: Landmark = { id: 'bhooja-west', name: 'Lumbini Avenue row, Lux Hospitals and Preston Prime Mall', at: AT, r: 285, far: FAR, near: NEAR[0], parts: NEAR.slice(1), solids }
export default l
