// Cyber Gateway, HITEC City: twin buildings, each two leaning slabs over an open court with a gate wall at either end; canopies, compound wall, gates, bus stop.
// Facts and sources: docs/research/landmarks/cyber-gateway.md. Frame: frame.ts.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { bird, NORTH, roller, SOUTH } from './canopy'
import { AT, type Block, BLOCKS, EAST, inBlock } from './frame'
import { type Gate, gate, gates } from './gate'
import { mouths, stop, wall } from './site'
import { base, court, crown, drum, glass, pergola, roof } from './slabs'
import { names, stairs } from './stairs'
import { solids } from './walls'
type F = (m: Mesher, ctx: Ctx) => void
const world = (f: F): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
const each = (f: (m: Mesher, ctx: Ctx, b: Block) => void): F[] => BLOCKS.map(b => (m, ctx) => inBlock(m, b, () => f(m, ctx, b)))
const perGate = (f: (m: Mesher, ctx: Ctx, g: Gate) => void): F[] => BLOCKS.flatMap(b => gates(b).map((g): F => (m, ctx) => inBlock(m, b, () => f(m, ctx, g))))
/** The gate to the main road is the one everybody sees. */
const main = (g: Gate) => g.b === EAST && g.d > 0
/** In order, one a frame (src/landmarks/README.md). */
const NEAR: F[] = [...perGate((m, c, g) => gate(m, c, g)), ...each((m, _, b) => glass(m, b)), ...each((m, c, b) => base(m, c, b)), ...each((m, c, b) => { court(m, c, b, 1); court(m, c, b, -1) }), ...each((m, c, b) => { pergola(m); drum(m, c, b) }), ...each((m, _, b) => roof(m, b)),
  ...perGate((m, c, g) => stairs(m, c, g, 'steps')), (m, c) => inBlock(m, EAST, () => { names(m, EAST); crown(m, EAST); stairs(m, c, gates(EAST)[0], 'rails') }), (m, c) => { bird(m, c, SOUTH); bird(m, c, NORTH); roller(m, c) }, (m, c) => wall(m, c), (m, c) => mouths(m, c), (m, c) => stop(m, c)]
const CLOSE: F[] = perGate((m, c, g) => { if (!main(g)) stairs(m, c, g, 'rails') })
const FAR = world((m, ctx) => { for (const b of BLOCKS) inBlock(m, b, () => { for (const g of gates(b)) { gate(m, ctx, g, false); if (main(g)) stairs(m, ctx, g, 'mass') } glass(m, b, false); base(m, ctx, b, false); court(m, ctx, b, 1, false); court(m, ctx, b, -1, false); pergola(m, false); drum(m, ctx, b, false); roof(m, b, false) }); bird(m, ctx, SOUTH); bird(m, ctx, NORTH); stop(m, ctx, false) })
const near = NEAR.map(world), close = CLOSE.map(world)
const l: Landmark = { id: 'cyber-gateway', name: 'Cyber Gateway', at: AT, r: 165, reach: 420, closeReach: 70, far: FAR, near: near[0], parts: near.slice(1), close: close[0], closeParts: close.slice(1), solids }
export default l
