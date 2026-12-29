// The unfinished concrete frame between Trinity and Lemon Tree Premier: closed podium with slab edges, open floors above, red steel deck. No mapped outline.
// Corners, levels and what is closed or open: owner's aerial pictures 19 and 21 (cameras solved, +-3 m). guess: column grid, clutter; its state in December 2026 is not known.
import { TEX } from '../../core/texindex'
import type { Mesher } from '../../core/mesh'
import { decks, grow, order, sides } from '../mindspace/kit'
import { face, G, low, mat, on, type Draw, type P } from './site'
/** Outline with the notch open to the north. */
export const FRAME: readonly P[] = order([[-863, -541.7], [-848.8, -618.6], [-811.8, -615.7], [-817, -585], [-794, -580], [-788.5, -607.9], [-755.2, -598.5], [-772.1, -515.9]])
/** Upper floors: the south side stands eight metres back. */
const UP: readonly P[] = order([[-861.4, -550.2], [-848.8, -618.6], [-811.8, -615.7], [-817, -585], [-794, -580], [-788.5, -607.9], [-755.2, -598.5], [-770.2, -524.7]]), Y1 = 59.5, TOP = 82, FH = 4.5
const IN = grow(UP, -5.5), DEEP = 0x6d6861
const CONC = 0xa39e94, slabTop = (m: Mesher, near: boolean, y: number) => { m.look(mat(near, TEX.concrete, 0xbdbab2, { rough: 0.95, age: 0.55 })).cap(UP, y) }
const podium: Draw = (m, ctx, near) => {
  const g = G(ctx), lo = low(FRAME, g); for (const s of sides(FRAME)) on(m, s.A, s.B, () => { m.look(mat(near, TEX.plaster_old, 0x6f6b64, { rough: 0.95, age: 0.8 })); face(m, 0, s.L, lo, Y1, -0.25); m.look(mat(near, TEX.concrete, 0x7d776e, { rough: 0.95, age: 0.85 })); for (let k = 0; k < 5; k++) { const y = Y1 - k * 4.4; if (near) m.box(s.L / 2, y - 0.7, -0.15, s.L, k ? 0.7 : 0.78, 0.5, 'n'); else if (k % 2 === 0) face(m, 0, s.L, y - 0.7, y, 0) } if (!near) return
    const n = Math.max(1, Math.round(s.L / 8)); for (let i = 0; i <= n; i++) m.box(0.4 + (s.L - 0.8) * i / n, lo, -0.18, 0.7, Y1 - lo, 0.4, 'nbt'); m.look({ col: 0x1f1e1c, rough: 0.95 }); for (let i = 0; i < n; i++) for (let k = 1; k < 5; k++) if ((i * 7 + k * 5 + s.i * 3) % 4) { const x = 1.4 + (s.L - 0.8) * i / n; face(m, x, x + s.L / n - 2.2, Y1 - k * 4.4 + 0.5, Y1 - k * 4.4 + 2.9, -0.22) }
    // pale wall panels of the shafts
    if (s.L > 40) { m.look(mat(true, TEX.concrete, 0xb9b6ae, { rough: 0.9, age: 0.4 })); for (const t of [0.24, 0.56]) m.box(s.L * t, Y1 - 5, 0.06, 5.6, 5, 0.3, 'nb') } })
  m.look(mat(near, TEX.concrete, 0x5f5a53, { rough: 0.95, age: 0.9 })).cap(FRAME, Y1)
}
const upper: Draw = (m, _c, near) => { decks(m, near, IN, Y1 + 0.25, near ? 5 : 3, { fh: near ? FH : FH * 5 / 3, beam: 0.45, col: DEEP, every: 13, deep: 8, column: 0.75, lights: false, seed: 5 }); slabTop(m, near, TOP)
  // the wide deck: thin edge, its underside and the outer row of columns
  m.look(mat(near, TEX.concrete, CONC, { rough: 0.9, age: 0.6 })).wall([...UP, UP[0]], TOP - 1.1, TOP); if (near) { m.look(mat(near, TEX.concrete, 0x5b5751, { rough: 0.95, age: 0.6 })).cap(UP, TOP - 1.1, false); m.look({ tex: TEX.concrete, col: 0x7d776e, rough: 0.95, age: 0.8 }); for (const s of sides(UP)) on(m, s.A, s.B, () => { const n = Math.max(1, Math.round(s.L / 16)); for (let i = 0; i < n; i++) m.box(s.L * (i + 0.5) / n, Y1, -1.6, 0.8, TOP - 1.1 - Y1, 0.8, 'bt') }) } }
const top: Draw = (m, _c, near) => {
  // two grey shafts on the west side, red steel deck on the west wing, bare columns on the east wing
  m.look(mat(near, TEX.concrete, 0xb0ada5, { rough: 0.9, age: 0.5 })); if (near) for (const [x, z] of [[-857.2, -572], [-851.6, -602]]) m.push().move(x, 0, z).turn(-79).box(0, Y1 - 6, 0, 7, TOP - Y1 + 9, 2.4, 'b').pop()
  m.push().move(-832, 0, -596).turn(10.5); m.look(mat(near, TEX.corrugated, 0x7f4a3d, { rough: 0.7, age: 0.7 })).box(0, TOP + 0.05, 0, 33, 0.35, 36, near ? 'b' : 'bne'); m.pop(); m.push().move(-838, 0, -560).turn(10.5).look(mat(near, TEX.corrugated, 0x744034, { rough: 0.7, age: 0.7 })).box(0, TOP + 0.05, 0, 30, 0.35, 18, near ? 'b' : 'bnwe').pop(); if (!near) return
  m.push().move(-786, 0, -562).turn(10.5); m.look({ tex: TEX.concrete, col: CONC, rough: 0.9, age: 0.7 }); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { const x = -12 + i * 8, z = -28 + k * 11; m.box(x, TOP - 0.02, z, 0.7, 1.1 + (i * 3 + k) % 3 * 0.5, 0.7, 'b'); }
  m.box(2, TOP, -4, 9, 3.2, 6, 'b'); m.pop(); m.look({ tex: TEX.plywood, col: 0x9a7a52, rough: 0.9 }); for (const [x, z, h] of [[-800, -560, 20], [-778, -545, 50], [-770, -580, 5]]) m.push().move(x, 0, z).turn(h).box(0, TOP, 0, 4, 0.7, 2.2, 'b').pop()
}
export const frame: readonly (readonly [string, Draw])[] = [['frame, podium', podium], ['frame, open floors', upper], ['frame, top', top]]
