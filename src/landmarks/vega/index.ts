// Three blocks of International Tech Park Hyderabad (Vega, Atria, Capella), the empty plot of Orion on Inorbit Mall Road, and E of Inorbit Mall NCC House and
// the flats of Sumukhi Orbit. Dossier: docs/research/landmarks/vega.md. Two places, because 250 m lie between them: each is built only when one comes near it.
import type { Landmark, Part } from '..'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { atria } from './atria'
import { capella } from './capella'
import type { Draw } from './frame'
import { front } from './front'
import { ncc } from './ncc'
import { orbit } from './orbit'
import { plot } from './plot'
import { vega } from './vega'
import { east, west } from './walls'
type Piece = readonly [string, Draw]
/** World metres to metres round `at`. */
const part = (at: readonly [number, number], f: Draw, near: boolean): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx, near); m.pop() }
const place = (id: string, name: string, at: [number, number], r: number, pieces: readonly Piece[], solids: (s: Solids, ctx: Ctx) => void): Landmark => {
  const near = pieces.map(([, f]) => part(at, f, true)), far = pieces.map(([, f]) => part(at, f, false)); return { id, name, at, r, reach: 380, far: (m, ctx, y) => { for (const f of far) f(m, ctx, y) }, near: near[0], parts: near.slice(1), solids }
}
export const WEST: readonly Piece[] = [...vega, ...front, ...plot, ...atria, ...capella], EAST: readonly Piece[] = [...ncc, ...orbit]
/** What the game loads: two places. */
export const each = [place('vega', 'International Tech Park Hyderabad: Vega, Atria, Capella', [262, 330], 170, WEST, west), place('vega-ncc', 'NCC House and Sumukhi Orbit', [492, 158], 85, EAST, east)]
/** All of it in one, for `npm run accuracy` and the other checks. */
const all: Landmark = place('vega', 'International Tech Park Hyderabad: Vega, Atria, Capella; NCC House', [380, 290], 265, [...WEST, ...EAST], (s, ctx) => { west(s, ctx); east(s, ctx) })
export default all
