// RMZ Spire and My Home Abhra, next to each other on Inorbit Mall Road, opposite the tech park and by the blue tube bridge. Dossier: docs/research/landmarks/spire-abhra.md
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { base, hats, roof as abhraRoof, SIDES, things, trims, wall } from './abhra'
import { AT, BAND, detail, T100, T110 } from './frame'
import { cabin, island, paving, small, waves } from './garden'
import { compound, entry, house, leaves, shrine } from './gate'
import { hanging, letters, names, planted, terraces } from './signs'
import { solids } from './walls'
import { back, boxes, brackets, bridge, decks, flat, foot, front, NW100, NW110, plant, relief, roofs, SE100, SE110, skin } from './spire'
const world = (f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
const LOW = 25
const bandsOf = (f: typeof SE100, roof: number) => { const out: ((m: Mesher) => void)[] = []; for (let y = BAND; y < roof - 1; y += 32) out.push(m => relief(m, f, y, y + 32)); return out }
const NEAR = [front, (m: Mesher) => { skin(m, SE100); skin(m, SE110) }, (m: Mesher) => back(m, NW100), (m: Mesher) => { back(m, NW110); bridge(m) }, flat, decks, (m: Mesher) => foot(m, LOW), roofs, plant, ...bandsOf(SE100, T100.roof), ...bandsOf(SE110, T110.roof), ...SIDES.map(wall), base, abhraRoof, hats, things, names, terraces, (m: Mesher) => { boxes(m); planted(m) }, paving, island, waves, cabin, house, compound, entry, shrine].map(world), CLOSE = [small, letters, leaves, hanging, ...[0, 6, 12].flatMap(k => [trims(0, k, k + 6), trims(7, k, k + 6)]), ...[0, 1].map(i => (m: Mesher) => brackets(m, SE100, BAND + i * 40, BAND + i * 40 + 40)), (m: Mesher) => brackets(m, SE110, BAND, BAND + 32)].map(world)
const FAR = world(m => { detail(false); try { front(m); for (const f of [SE100, SE110]) skin(m, f); for (const f of [NW100, NW110]) back(m, f); flat(m); decks(m); foot(m, LOW); roofs(m); plant(m); for (const s of SIDES) wall(s)(m); abhraRoof(m); hats(m) } finally { detail(true) } })
const l: Landmark = { id: 'spire-abhra', name: 'RMZ Spire and My Home Abhra', at: AT, r: 135, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default l
