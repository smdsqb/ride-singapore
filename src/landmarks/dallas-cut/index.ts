// The cutting of Dallas Centre Road at its junction with Prof CR Rao Road: granite faces on both sides, corner wall and booth, foot bridge and sign gantry over the main road.
// Dossier: docs/research/landmarks/dallas-cut.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '..'
import { AT, type Piece } from './frame'
import { cracks, farRock, rock } from './rock'
import { solids } from './solids'
import { boulders, plot } from './stones'
import { street } from './street'
const part = (f: Piece, near: boolean): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); try { f(m, ctx, near) } finally { m.pop() } }
/** In order, one a frame (src/landmarks/README.md). */
const NEAR = [...rock, ...street, ...boulders, ...plot].map(f => part(f, true)), CLOSE = cracks.map(f => part(f, true)), FAR = [farRock, ...street, ...boulders, ...plot].map(f => part(f, false))
const l: Landmark = { id: 'dallas-cut', name: 'Dallas Centre Road, rock cutting', at: AT, r: 235, far: (m, ctx, y) => { for (const f of FAR) f(m, ctx, y) }, near: NEAR[0], parts: NEAR.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default l
