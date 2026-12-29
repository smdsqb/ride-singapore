// DivyaSree Orion, the IT campus south of Old Bombay Highway: Wells Fargo Tower 4 and Tower 3, the curved front, the S&P Global block, Blocks 5 and 6 with their neighbours, the arched gate;
// apart from it G Square by the flyover and the ring of the National Council for Cement. Dossier: docs/research/landmarks/orion.md. Three places: each is built only when one comes near it.
import type { Landmark, Part } from '..'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { block398, block400, block5, block630, block715, tower3 } from './campus'
import { detail, type Draw } from './frame'
import { forecourt } from './forecourt'
import { cement, frame, gate, square } from './site'
import { six } from './six'
import { pieces as tower4 } from './tower4'
import { campusWalls, cementWalls, sixWalls, squareWalls } from './walls'
/** World metres to metres round `at`; far() draws the same pieces without reveals and small things. */
const part = (at: readonly [number, number], f: Draw, near: boolean): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); detail(near); try { f(m, ctx) } finally { detail(true); m.pop() } }
const place = (id: string, name: string, at: [number, number], r: number, reach: number, pieces: readonly Draw[], solids: (s: Solids, ctx: Ctx) => void): Landmark => {
  const near = pieces.map(f => part(at, f, true)), far = pieces.map(f => part(at, f, false)); return { id, name, at, r, reach, far: (m, ctx, y) => { for (const f of far) f(m, ctx, y) }, near: near[0], parts: near.slice(1), solids }
}
export const CAMPUS: readonly Draw[] = [...tower4, gate, ...forecourt, ...block398, ...tower3, ...block400, ...block5, ...block715, ...block630], SIX_: readonly Draw[] = [...six, cement], SQUARE: readonly Draw[] = [square, frame]
export const each = [
  place('orion', 'DivyaSree Orion: Wells Fargo towers, S&P Global', [-545, 1570], 200, 420, CAMPUS, campusWalls),
  place('orion-six', 'DivyaSree Orion: Block 6; National Council for Cement', [-815, 1690], 270, 260, SIX_, (s) => { sixWalls(s); cementWalls(s) }),
  place('orion-square', 'G Square', [-338, 1575], 60, 380, SQUARE, s => squareWalls(s)),
]
/** All of it in one, for `npm run accuracy` and the other checks. */
const all: Landmark = place('orion', 'DivyaSree Orion, G Square, National Council for Cement', [-610, 1620], 390, 420, [...CAMPUS, ...SIX_, ...SQUARE], (s, ctx) => { campusWalls(s, ctx); sixWalls(s); cementWalls(s); squareWalls(s) })
export default all
