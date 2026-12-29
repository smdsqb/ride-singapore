// ITC Kohenur, the hotel at the corner of Inorbit Mall Road and Durgam Cheruvu Road. Dossier: docs/research/landmarks/itc-kohenur.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { AT, setCoarse } from './frame'
import { foot, roof, solids } from './base'
import { canopies, court, edges, nameSlab, pots } from './forecourt'
import { podium, slats } from './podium'
import { plant, terrace } from './terrace'
import { armN, armS, backE, belly, bendN, bendS, crown, endE, endW, letters, midN, midS, seBays, seEnd, seTop, setFar } from './tower'
type F = (m: Mesher, ctx: Ctx) => void
const world = (f: F): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
const TOWER: F[] = [seBays, seEnd, seTop, bendS, m => midS(m, 0), m => midS(m, 1), m => armS(m, 0), m => armS(m, 1), backE, bendN, m => midN(m, 0), m => midN(m, 1), armN, endE, endW, crown, belly, letters]
const PIECES: F[] = [...TOWER, m => foot(m), (m, c) => podium(m, c), slats, roof, (m, c) => canopies(m, c), (m, c) => edges(m, c), nameSlab, court, (m, c) => terrace(m, c), m => plant(m)], NEAR = PIECES.map(world), CLOSE = [pots].map(world)
const FAR_PIECES: F[] = [seBays, seEnd, seTop, bendS, m => midS(m), m => armS(m), backE, bendN, m => midN(m), armN, endE, endW, crown, letters, m => foot(m, true), (m, c) => podium(m, c, true), roof, (m, c) => canopies(m, c, true), (m, c) => edges(m, c, true), (m, c) => terrace(m, c, true), m => plant(m, true)]
const FAR = world((m, ctx) => { setFar(true); setCoarse(true); try { for (const f of FAR_PIECES) f(m, ctx) } finally { setFar(false); setCoarse(false) } })

const l: Landmark = { id: 'itc-kohenur', name: 'ITC Kohenur', at: AT, r: 135, far: FAR, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default l
