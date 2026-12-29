// Cyber Towers, the round tower that stands for HITEC City (1998): two half-drums of peach stone behind a white diamond lattice, cut apart by a
// deep slot with curved mirror glass. Facts, counts and solved cameras: docs/research/landmarks/cyber-towers.md and .json.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import { crown, drum, farDrum, floor0, lattice, mullions, net, roof, shopfront } from './drum'
import { POD } from './kit'
import { AT, clutter, fence, gate, ground, lamps, north, pavers, podium, walls, type Gnd } from './site'
import { farSlots, rust, slots } from './slot'
import { square, squareWalls } from './square'
/** Pieces for the loader, in the order they are drawn; each stands on the podium by itself. */
const piece = (f: (m: Mesher, g: Gnd) => void): Part => (m, ctx, y) => { m.push().move(0, POD, 0); f(m, ground(ctx, y)); m.pop() }
const near = [drum, lattice, crown, roof, floor0, slots, podium].map(piece), close = [mullions, shopfront, net, rust, pavers, north, fence, gate, lamps, clutter, square].map(piece)
const cyberTowers: Landmark = {
  id: 'cyber-towers', name: 'Cyber Towers', at: AT, r: 75, closeReach: 130,
  far(m) { m.push().move(0, POD, 0); farDrum(m); farSlots(m); m.pop() },
  near: near[0], parts: near.slice(1), close: close[0], closeParts: close.slice(1),
  solids(s, ctx, y) { const g = ground(ctx, y); walls(s, g, y); squareWalls(s, g, y) },
}
export default cyberTowers
