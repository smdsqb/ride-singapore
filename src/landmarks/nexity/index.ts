// RMZ Nexity towers 10, 20 and 30 and Gowra Palladium between Knowledge City Road and Kandukuri Road. Dossier: docs/research/landmarks/nexity.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { AT } from './frame'
import { base, base20 } from './foot'
import { garden } from './garden'
import { portal } from './portal'
import * as pal from './palladium'
import { roofTen, roofThirty, roofTwenty } from './roof'
import { CLOSESITE, NEARSITE } from './site'
import { solids } from './solids'
import { lids, plaza, rear, street, streetFins, streetWindows, TEN, THIRTY, type Tower, twenty, twentyWindows, walls } from './tower'
const world = (f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
const tower = (t: Tower) => [
  (m: Mesher) => { const w = walls(m, t); street(m, t, w, 0, true); street(m, t, w, 1, true); plaza(m, t, w, true); rear(m, t, w, true) },
  (m: Mesher) => streetFins(m, t, walls(m, t), 0), (m: Mesher) => streetFins(m, t, walls(m, t), 1), (m: Mesher) => streetWindows(m, t, walls(m, t)), (m: Mesher) => lids(m, t, walls(m, t), true)]
const NEAR = [...tower(TEN), ...tower(THIRTY), (m: Mesher) => twenty(m, true), twentyWindows, (m: Mesher) => pal.body(m, true), (m: Mesher) => { roofTen(m, true); roofThirty(m, true) }, (m: Mesher) => { roofTwenty(m, true); pal.roof(m, true) }, (m: Mesher, ctx: Ctx) => pal.foot(m, ctx, true), (m: Mesher, ctx: Ctx) => base(m, ctx, TEN, true), (m: Mesher, ctx: Ctx) => base(m, ctx, THIRTY, true), (m: Mesher, ctx: Ctx) => base20(m, ctx, true), garden, portal, ...NEARSITE].map(world), CLOSE = CLOSESITE.map(world)
const FAR = world((m, ctx) => {
  for (const t of [TEN, THIRTY]) { const w = walls(m, t); street(m, t, w, 0, false); street(m, t, w, 1, false); plaza(m, t, w, false); rear(m, t, w, false); lids(m, t, w, false); base(m, ctx, t, false) }
  twenty(m, false); base20(m, ctx, false); pal.body(m, false); pal.foot(m, ctx, false); roofTen(m, false); roofThirty(m, false); roofTwenty(m, false); pal.roof(m, false)
})
const l: Landmark = { id: 'nexity', name: 'RMZ Nexity and Gowra Palladium', at: AT, r: 180, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default l
