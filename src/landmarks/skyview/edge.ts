// Where the podium meets the eye and the ground: plinth, piers and coping round the plain walls, paving under the drop-off canopies, door leaves, green over the south end.
// Seen: trees and a hedge over the south end (KartaView 4379673, frames 376 and 381). guess: plinth, coping and piers of the walls nobody photographed (they repeat the 10.8 m of the
// front), which panes of the entrances open, the paving (the ground data has a bare strip there).
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { block, COL, flat, ground, on, type P, site, T20, TERRACE, tone, type Tower } from './frame'
import { bays, CANOPY, crown, DEPTH, drape, rim } from './site'
const BAY = 10.8, TOP = TERRACE + 0.35
/** Plinth in steps with the slope, a pier at every joint of it, coping. Walls i0..i1-1 of the plain ones: gap, south, east (343 m), north. */
export function course(m: Mesher, ctx: Ctx, i0: number, i1: number, from = 0, to = 1) {
  const R = rim(), W: readonly (readonly [P, P])[] = [[R[1], R[2]], [R[3], R[4]], [R[4], R[5]], [R[5], R[0]]]
  for (const [A, B] of W.slice(i0, i1)) on(m, A, B, () => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / BAY)), w = L / n, g = (x: number) => ctx.ground.base(A[0] + (B[0] - A[0]) * x / L, A[1] + (B[1] - A[1]) * x / L)
    for (let i = Math.round(from * n); i < Math.round(to * n); i++) { const a = i * w, b = a + w, G = [0, 0.25, 0.5, 0.75, 1].map(k => g(a + k * w)), lo = Math.min(...G) - 0.3, hi = Math.min(TOP - 0.7, Math.max(...G) + 0.45)
      m.look({ tex: TEX.granite_clad, col: tone(COL.granite, 0.62), rough: 0.5, age: 0.5 }); block(m, a, b, lo, hi, 0, 0.09, 'bn')
      m.look({ tex: TEX.granite_clad, col: tone(COL.granite, 0.95), rough: 0.45, age: 0.35 }); block(m, a, a + 0.7, hi, TOP, 0, 0.07, 'nbt')
      m.look({ tex: TEX.granite_clad, col: COL.graniteGrey, rough: 0.45, age: 0.4 }); block(m, a, b, TOP, TOP + 0.12, -0.4, 0.13, 'new') }
  })
}
/** Paving under the canopy from the podium to the lane, laid on the ground as it slopes, with a darker edge. */
const APRON = { 10: 3.4, 20: 1.3 } as const
export function apron(m: Mesher, ctx: Ctx, t: Tower) {
  site(m, t, () => { const [a, b] = CANOPY, n = 25, w = (b - a) / n, z0 = t.front + 0.13, z1 = t.front + APRON[t.id], ze = z1 - 0.35, y = (x: number, z: number) => ground(ctx, t, x, z) + 0.025
    for (let i = 0; i < n; i++) { const p = a + i * w, q = p + w; for (const [c, d, col] of [[z0, ze, i & 1 ? 0x8f8a85 : 0x9b9691], [ze, z1, 0x5e5a57]] as const) { m.look({ tex: TEX.granite_clad, col, rough: 0.6, age: 0.6 }); m.quad([p, y(p, d), d], [q, y(q, d), d], [q, y(q, c), c], [p, y(p, c), c], p, -d, q, -c) } } })
}
/** Entrances in the podium: a pair of glazed leaves in a steel portal, pull bars, mat; stone lip where the floor of the porch meets the paving. */
export function doors(m: Mesher, ctx: Ctx, t: Tower) {
  site(m, t, () => { for (const { k, a, b } of bays(t)) { if (k !== 'door') continue
    const zf = t.front, d = zf - DEPTH.door, g = Math.max(ground(ctx, t, a, zf), ground(ctx, t, b, zf)), lo = Math.min(ground(ctx, t, a, zf), ground(ctx, t, b, zf)) - 0.25, c = (a + b) / 2, w = (b - a) / 6, h = 2.35
    m.look({ tex: TEX.granite_clad, col: 0x76716c, rough: 0.5, age: 0.4 }); block(m, a, b, lo, g + 0.05, zf - 0.3, zf + 0.02, 'bnew')
    m.look({ col: 0xb4b7b8, rough: 0.3, metal: 0.8 }); for (const s of [-1, 1]) block(m, c + s * (w + 0.09) - 0.09, c + s * (w + 0.09) + 0.09, g, g + h + 0.3, d, d + 0.42, 'nbt'); block(m, c - w - 0.18, c + w + 0.18, g + h, g + h + 0.3, d, d + 0.44, 'n')
    for (const s of [-1, 1]) { const p = s < 0 ? c - w : c, q = p + w; for (const [y0, y1] of [[0.02, 0.16], [h - 0.1, h]] as const) block(m, p + 0.01, q - 0.01, g + y0, g + y1, d + 0.12, d + 0.18, 'new'); for (const x of [p + 0.01, q - 0.07]) block(m, x, x + 0.06, g + 0.16, g + h - 0.1, d + 0.12, d + 0.18, 'nbt'); m.bar([c + s * 0.14, g + 0.75, d + 0.25], [c + s * 0.14, g + 1.65, d + 0.25], 0.018, 0.018, 5) }
    m.look({ col: 0x2a2827, rough: 1 }); flat(m, c - w + 0.05, c + w - 0.05, d + 0.6, d + 2, g + 0.045) } })
}
/** Hedge and hanging green along the south end of the podium. */
export function southHedge(m: Mesher) { const R = rim(); on(m, R[3], R[4], () => drape(m, Math.hypot(R[4][0] - R[3][0], R[4][1] - R[3][1]), 0, 0.72, 41)) }
/** The trees behind that hedge. guess: their number; the frames show an unbroken row about as high as the lobby. */
export function southTrees(m: Mesher) { site(m, T20, () => { for (let i = 0; i < 10; i++) crown(m, 153.6 + (i & 1) * 0.9, 9 - i * 5.1, 3.4, i * 1.7 + 60) }) }
