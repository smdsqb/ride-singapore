// Deloitte's campus on Shilpa Layout Road and Mindspace Road: towers 1 and 2 (Meenakshi Tech Park) with the skywalk, the white-framed tower 3 (Pride Rock phase III), Phenom's building and the bare concrete frame.
// Dossier: docs/research/landmarks/deloitte.md.
import type { Landmark, Part } from '..'
import { bridge } from './bridge'
import { AT, detail, type Piece } from './frame'
import { CONCRETE, PHENOM, PHENOMROOF } from './other'
import { SITE, SITEFAR } from './site'
import { PLANT, TOWERS } from './tower'
import { solids } from './walls'
import { WHITEBLOCK, WHITEPLANT } from './white'
/** Each piece draws in world metres and says itself how fine it is, because far() of another landmark may run between two pieces. */
const part = (f: Piece, fine = true): Part => (m, ctx, y) => { detail(fine); m.push().move(-AT[0], -y, -AT[1]); try { f(m, ctx) } finally { m.pop(); detail(true) } }
const MASS: readonly Piece[] = [...TOWERS, bridge, ...WHITEBLOCK, ...PHENOM, ...CONCRETE], NEAR = [...MASS, ...PLANT, ...WHITEPLANT, ...PHENOMROOF, ...SITE].map(f => part(f)), FAR = [...MASS, ...SITEFAR].map(f => part(f, false))
const l: Landmark = { id: 'deloitte', name: 'Deloitte, Meenakshi Tech Park', at: AT, r: 260, far(m, ctx, y) { for (const f of FAR) f(m, ctx, y) }, near: NEAR[0], parts: NEAR.slice(1), solids }
export default l
