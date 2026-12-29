// The houses between Inorbit Mall and Durgam Cheruvu along Inorbit Mall Road (Software Units Layout): Akan, the new glass house with Kshana Coffee, A&A LakeFront, Varma Steels, Tanvi Towers, Warehouse and their neighbours.
// Dossier: docs/research/landmarks/inorbit-east.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import * as akan from './akan'
import * as brown from './brown'
import { curved, palazzo, white } from './flats'
import { AT, detail } from './frame'
import { parking, paving, plot, walls } from './grounds'
import * as kshana from './kshana'
import { grey, lakefront, varma, varmaTop, warehouse } from './offices'
import { solids } from './solids'
import * as tanvi from './tanvi'
type F = (m: Mesher, ctx: Ctx) => void
const world = (f: F): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
/** In order, one a frame (src/landmarks/README.md). */
const NEAR = ([tanvi.east, tanvi.south, tanvi.back, tanvi.roof, akan.arcade, akan.terraces, akan.tower, akan.roofs, akan.hind, kshana.east, kshana.rest, kshana.roof, kshana.hut, brown.east, brown.sides, brown.roof, lakefront, varma, varmaTop, grey, warehouse, white, palazzo, curved, akan.court, kshana.edge, paving, parking, plot, walls] as F[]).map(world)
const FAR = world((m, ctx) => { detail(false); try { for (const f of [tanvi.east, tanvi.south, tanvi.back, tanvi.roof, akan.arcade, akan.terraces, akan.tower, akan.roofs, akan.hind, kshana.east, kshana.rest, kshana.roof, kshana.hut, brown.east, brown.sides, brown.roof, lakefront, varma, varmaTop, grey, warehouse, white, palazzo, curved] as F[]) f(m, ctx) } finally { detail(true) } })
const l: Landmark = { id: 'inorbit-east', name: 'Houses east of Inorbit Mall', at: AT, r: 125, far: FAR, near: NEAR[0], parts: NEAR.slice(1), solids }
export default l
