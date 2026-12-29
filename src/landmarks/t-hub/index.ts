// T-Hub 2.0, T-Works, Dallas Center, the Image Tower building site and what lies between them. Dossier: docs/research/landmarks/t-hub.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import { DALLAS_CLOSE, DALLAS_MASS, DALLAS_NEAR } from './dallas'
import { AT, type Piece } from './frame'
import { HUB_CLOSE, HUB_MASS, HUB_NEAR } from './hub'
import { TOWER_CLOSE, TOWER_MASS, TOWER_NEAR } from './tower'
import { HUBSITE_CLOSE, HUBSITE_NEAR } from './hubsite'
import { FAR, NEAR as PLOT_NEAR, plotSolids } from './plot'
import { solids } from './walls'
import { WORKS_CLOSE, WORKS_MASS, WORKS_NEAR } from './works'
const world = (m: Mesher, y: number, f: () => void) => { m.push().move(-AT[0], -y, -AT[1]); f(); m.pop() }
const part = (f: Piece): Part => (m, ctx, y) => world(m, y, () => f(m, ctx, true))
const MASS = [...HUB_MASS, ...WORKS_MASS, ...DALLAS_MASS, ...TOWER_MASS], NEAR = [...HUB_NEAR, ...WORKS_NEAR, ...DALLAS_NEAR, ...TOWER_NEAR, ...HUBSITE_NEAR].map(part), CLOSE = [...HUBSITE_CLOSE, ...WORKS_CLOSE, ...HUB_CLOSE, ...DALLAS_CLOSE, ...TOWER_CLOSE].map(part)
const OPEN: [number, number] = [-399.6, 140.8], there = (f: Piece, near: boolean): Part => (m, ctx, y) => { m.push().move(-OPEN[0], -y, -OPEN[1]); try { f(m, ctx, near) } finally { m.pop() } }, PLOT = PLOT_NEAR.map(f => there(f, true))
/** The open plot north of the building site, loaded for itself. */
export const plot: Landmark = { id: 't-hub-plot', name: 'Open plot, Dallas Centre Road', at: OPEN, r: 155, reach: 320, near: PLOT[0], parts: PLOT.slice(1), far: (m, ctx, y) => { for (const f of FAR) there(f, false)(m, ctx, y) }, solids: plotSolids }
const l: Landmark = {
  // the circle holds Dallas Center in the south and the hoarding on Inorbit Mall Road in the north-east
  id: 't-hub', name: 'T-Hub', at: AT, r: 285, reach: 350, closeReach: 0,
  far: (m, ctx, y) => world(m, y, () => { for (const f of MASS) f(m, ctx, false) }), near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids,
}
export const each: Landmark[] = [l, plot]
export default l
