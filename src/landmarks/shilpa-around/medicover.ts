import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { fine, ground, on, type P, parapet, q, slab } from './frame'
import { cooler, room } from './kit'
/** Medicover Hospitals, main block in the lanes behind Cyber Towers (OpenStreetMap way 626551304: name, outline). Height from the raster (18 m, five storeys). No picture of it was found, so all of its face is a guess: white panels with
 * blue-green window bands like the cancer institute of the same house, a glazed entrance with a canopy on the south side, a blue name band. */
export const MED: readonly P[] = [[-331.8, -979.4], [-339.9, -946.3], [-276.4, -930.8], [-268.3, -963.9]]
export const Y1 = 33.6
const G = 17.1, FH = 3.6, S = Y1 - 4 * FH + 0.6
export function wall(m: Mesher, ctx: Ctx, i: number) {
  const A = MED[i], B = MED[(i + 1) % 4], lo = Math.min(...[A, B].map(p => ground(ctx, p))) - 1, white = () => { m.look({ tex: 23, col: 0xe3e4e1, rough: 0.5, metal: 0.1, age: 0.5 }) }
  on(m, A, B, L => { const D = fine() ? -0.3 : 0.02, n = Math.round(L / 8), p = L / n
    m.look({ tex: 22, col: 0x6d6f70, rough: 0.6, age: 0.6 }); q(m, 0, L, lo, G, 0.05, 0, lo); m.glass(...PANE.greyGreen, 0.85, 40 + i, { rooms: ROOMS.lobby, joints: 1, spandrel: 0.1 }); q(m, 0, L, G, S, D, 0, 0, Math.round(L / 1.6), 1); m.glass(...PANE.ribbon, 0.7, 44 + i, { rooms: ROOMS.office, joints: 1, spandrel: 0 }); for (let f = 0; f < 4; f++) q(m, 0, L, S + f * FH + 1, S + f * FH + 2.8, D, 0, f, Math.round(L / 1.5), f + 0.9)
    white(); for (let f = 0; f <= 4; f++) { const a = f ? S + (f - 1) * FH + 2.8 : S - 0.5, b = f === 4 ? Y1 + 1.1 : S + f * FH + 1; q(m, 0, L, a, b, 0, 0, a); if (fine() && f < 4) m.quad([0, b, 0], [L, b, 0], [L, b, D], [0, b, D]); if (fine()) m.quad([0, a, D], [L, a, D], [L, a, 0], [0, a, 0]) }
    for (let k = 0; k <= n; k++) { const x = k * p; slab(m, Math.max(0, x - 0.45), Math.min(L, x + 0.45), fine() ? lo : G, Y1 + 0.5, D, 0.2, 'nb') } if (!fine()) return
    m.look({ col: 0xc3c8c9, rough: 0.4, metal: 0.5 }); for (let k = 0; k < n; k++) for (const t of [0.35, 0.65]) for (let f = 0; f < 4; f++) slab(m, (k + t) * p - 0.03, (k + t) * p + 0.03, S + f * FH + 1, S + f * FH + 2.8, D, D + 0.07, 'nb')
    if (i === 1 || i === 3) { m.look({ tex: 23, col: 0x1f4f93, rough: 0.45, age: 0.3 }); slab(m, L / 2 - 11.5, L / 2 + 11.5, Y1 - 0.75, Y1 + 0.95, 0.2, 0.34, 'n'); m.look({ col: 0xf6f8fa, glow: 0.85, rough: 0.5, age: 0 }); words(m, 'MEDICOVER HOSPITALS', L / 2, Y1 - 0.35, 0.35, 0.95, { w: 0.15, d: 0.05, mid: true }) }
    if (i === 1) { const c = L / 2; m.look({ tex: 23, col: 0xd4d7d6, rough: 0.5, metal: 0.2, age: 0.4 }); slab(m, c - 6, c + 6, S - 0.9, S - 0.55, 0.2, 2.6, 'n'); m.look({ col: 0xc62f2a, glow: 0.8, rough: 0.5, age: 0 }); words(m, 'EMERGENCY', c, S - 0.42, 2.45, 0.5, { w: 0.15, d: 0.06, mid: true }); m.look({ col: 0x9aa1a4, rough: 0.35, metal: 0.6 }); for (const e of [-1, 1]) m.bar([c + e * 5.4, S + 1.1, 0.2], [c + e * 5.4, S - 0.55, 2.4], 0.03, 0.03, 5) } })
}
export function roof(m: Mesher) {
  parapet(m, MED, Y1, Y1 + 1.1, 0.25, 0xcfd0cc, 0x9b978e, 0xd9dad6); on(m, MED[1], MED[2], L => { room(m, L * 0.3, Y1, -14, 9, 3.4, 6, 0xd2d1cb); room(m, L * 0.72, Y1, -20, 6, 3, 5, 0xc6c4bc); for (let k = 0; k < (fine() ? 4 : 2); k++) { m.push().move(L * 0.42 + k * 4.4, Y1, -24); cooler(m, 3.6, 2.4, 2.8, 2, 0xb4bab6); m.pop() }
    if (fine()) { m.look({ tex: 28, col: 0xa9aeb0, rough: 0.4, metal: 0.6 }); slab(m, L * 0.36, L * 0.42 + 14, Y1 + 0.5, Y1 + 1.1, -21.8, -21, '') } })
}
