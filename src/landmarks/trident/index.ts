// Trident hotel with the unfinished building south of it, Hotel Maritan across the road, and Medicover's cancer institute on HITEC City Main Road.
// Dossier: docs/research/landmarks/trident.md. The hotel is modelled in its own frame (frame.ts), the institute in world metres. The two stand 330 m apart, so each loads for itself (`each`).
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { AT, detail } from './frame'
import { beds, boards, gatehouse, mouth, switchyard, wall } from './grounds'
import { maritan, maritanFront } from './maritan'
import { front, names, shops, sides } from './medicover'
import { boxN, boxS, boxW, doors, foot1, foot2, garden } from './podium'
import { clinicSolids, hotelSolids } from './solids'
import { courses, crown, eastN, eastS, frame, grassE1, grassE2, grassW, north, plant, south, step, westN, westS } from './tower'
import { back3, pavilion, pergola, podium3, ramp, slab3 } from './wing'
type F = (m: Mesher, ctx: Ctx) => void
const MED: [number, number] = [-504, -962]
const world = (at: [number, number]) => (f: F): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx); m.pop() }
const plain = (l: F[]): F => (m, ctx) => { detail(false); try { for (const f of l) f(m, ctx) } finally { detail(true) } }
/** In order, one a frame (src/landmarks/README.md). */
const NEAR: F[] = [eastN, eastS, step, north, foot1, foot2, boxN, boxS, doors, westN, westS, south, boxW, garden, crown, frame, plant, slab3, back3, podium3, ramp, pergola, pavilion, wall, beds, gatehouse, switchyard, boards, mouth, maritan, maritanFront, grassE1, grassE2, grassW], CLOSE: F[] = [courses]
const FAR = plain([eastN, eastS, step, north, foot1, foot2, boxN, boxS, westN, westS, south, boxW, garden, crown, slab3, back3, podium3, ramp, pergola, pavilion, wall, maritan, maritanFront])
const MNEAR: F[] = [front, sides, shops, names], MFAR = plain([front, sides])
const h = world(AT), c = world(MED), hn = NEAR.map(h), hc = CLOSE.map(h), cn = MNEAR.map(c)
const hotel: Landmark = { id: 'trident', name: 'Trident', at: AT, r: 165, far: h(FAR), near: hn[0], parts: hn.slice(1), close: hc[0], closeParts: hc.slice(1), solids: hotelSolids }
const clinic: Landmark = { id: 'trident-medicover', name: 'Medicover Cancer Institute', at: MED, r: 30, far: c(MFAR), near: cn[0], parts: cn.slice(1), solids: clinicSolids }
export const each: Landmark[] = [hotel, clinic]
const all = [...hn, ...MNEAR.map(h)]
/** Both in one, for the checking tools. */
const l: Landmark = { id: 'trident', name: 'Trident and Medicover Cancer Institute', at: AT, r: 340, far: h((m, ctx) => { FAR(m, ctx); MFAR(m, ctx) }), near: all[0], parts: all.slice(1), close: hc[0], closeParts: hc.slice(1), solids: (s, ctx) => { hotelSolids(s, ctx); clinicSolids(s, ctx) } }
export default l
