// Rear half of Sattva Knowledge City: Novartis, Orwell, Argus (the twin block), the new block, and Knowledge City Road
// with its gates, terraces, cut rock and hoarding. The front half lives in knowledge-city. Dossier: docs/research/landmarks/knowledge-city.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { boards, fresh, nova, orwell, twin, type Piece } from './blocks'
import { AT } from './frame'
import { cracks, net, rock, street } from './rock'
import { edge, garden, gates, sheds } from './site'
import { solids } from './walls'
/** Pieces are drawn in world metres; each sets and restores its own frame, so a loader may build them one at a time. */
const run = (list: readonly Piece[], near: boolean) => (m: Mesher, ctx: Ctx, y: number) => { for (const f of list) { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx, near); m.pop() } }
const BLOCKS: readonly Piece[] = [...nova, ...orwell, ...twin, ...fresh, ...rock, ...sheds]
const pieces = (list: readonly Piece[]): Part[] => list.map(f => run([f], true)), NEAR = pieces([...BLOCKS, ...street, ...edge]), CLOSE = pieces([...cracks, ...net, ...boards, ...gates, ...garden])
const l: Landmark = {
  id: 'knowledge-city-west', name: 'Sattva Knowledge City, rear blocks', at: AT, r: 302, reach: 380, closeReach: 40,
  far: run(BLOCKS, false), near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1),
  solids,
}
export default l
