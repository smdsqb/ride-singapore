import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { PANE } from '../../core/glass'
import { letters } from '../../build/letters'
import { FH, O0, OCT, on, OR, type P, type Piece } from './frame'
import { curtain, dashes, panels, rows, type Skin } from './towers'
/**
 * North-west wall of Octave, 208 m long, metres from the north corner. Read off the owner's aerial pictures 25 and 26 with solved cameras (facts only; docs/research/apple-views.md; both agree within 1.5 m along the wall):
 * glass with two rows of pale strokes | grey panel wall with two dark strips and two columns of small recesses | glass with two rows of strokes | grey pier, a slot 27 m wide and 7 m deep with open terraces, grey pier |
 * glass with two rows of strokes. The street view of April 2026 shows the same order. guess: that the storeys of the slot follow those of the front (the pictures give a step of 16 to 17 m, four storeys are 15.6 m),
 * what stands on the terraces, how far they reach behind the glass, and the lowest one.
 */
export const SLOT = { x0: 119.3, x1: 146.2, d: 7 }
const PANEL = [46.5, 86.7] as const
export const PIERS = [[114.8, SLOT.x0], [SLOT.x1, 151.6]] as const, FRONT = 0.62; const STROKES = [31.2, 40, 92.2, 111.4, 156.4, 165.5], N = 16, TOP = OR + 2.5, BACK = -10.6
const CONC = { tex: TEX.plaster_clean, col: 0xb2b0a9, rough: 0.8, age: 0.4 }, EDGE = { col: 0xc9c8c2, rough: 0.7, age: 0.4 }, DARK = { col: 0x15191c, rough: 0.7, age: 0 }
/** Outline of Octave's roof with the slot cut out of it. */
export const ROOF: readonly P[] = (() => { const A = OCT[1], B = OCT[2], L = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], at = (x: number, d: number): P => [A[0] + e[0] * x + e[1] * d, A[1] + e[1] * x - e[0] * d]
  return [OCT[0], A, at(SLOT.x0, 0), at(SLOT.x0, SLOT.d), at(SLOT.x1, SLOT.d), at(SLOT.x1, 0), ...OCT.slice(2)] })()
const wall = (f: (m: Mesher, L: number, near: boolean, ctx: Ctx) => void): Piece => (m, ctx, near) => on(m, OCT[1], OCT[2], L => f(m, L, near, ctx))
const glassOf = (s: Skin, a: number, b: number): Skin => ({ ...s, bay: (b - a) / Math.round((b - a) / 1.02) })
const skin = (): Skin => ({ vis: PANE.petrol[0], mir: 0.5, sp: 0x15303f, bay: 1, seed: 23, line: 0x33454d })
const part = (a: number, b: number) => wall((m, L, near) => { const s = glassOf(skin(), a, Math.min(b, L)); b = Math.min(b, L); curtain(m, a, b, O0, N, s); rows(m, a, b, [O0 + N * FH, OR], { ...s, vis: s.sp }); if (near) for (const x of STROKES) if (x > a && x < b) dashes(m, x, O0, 15) })
/** Terraces: floors every four storeys, two storeys open, the rest dark glass that hangs over them. */
const FLOORS = [0, 4, 8, 12].map(k => O0 + k * FH), OPEN = 2 * FH
const terrace = (k: number): Piece => wall((m, _, near) => {
  const { x0, x1, d } = SLOT, c = (x0 + x1) / 2, w = x1 - x0, F = FLOORS[k], T = F + OPEN, U = k < 3 ? FLOORS[k + 1] - 1.2 : OR, q = (a: number, b: number, y0: number, y1: number, z: number) => m.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z])
  m.glass(0x142a36, 0.48, 0.4, 90 + k, { spandrel: 0.24, joints: 1 }).quad([x0, T, -d], [x1, T, -d], [x1, U, -d], [x0, U, -d], 0, 0, 26, (U - T) / FH)
  if (!near) { m.look({ col: 0x2f3331, rough: 0.8, age: 0 }); q(x0, x1, F, T, -d); if (k) m.look(EDGE).box(c, F - 1.2, -(3.6 + d) / 2, w, 1.2, d - 3.6, 'newb'); else m.look(EDGE).quad([x0, F, 0], [x1, F, 0], [x1, F, -d], [x0, F, -d]); return }
  // floor with its pale edge, back wall of glass, side walls, ceiling
  const f = k ? 3.6 : 1.2; m.look(EDGE).box(c, F - 1.2, -(f + d) / 2, w, 1.2, d - f, 'new'); m.look({ tex: TEX.footpath_tile, col: 0x8f8a80, rough: 0.8, age: 0.3 }).quad([x0, F + 0.01, -f - 0.3], [x1, F + 0.01, -f - 0.3], [x1, F + 0.01, BACK], [x0, F + 0.01, BACK])
  m.glass(0x33434a, 0.35, 0.7, 80 + k, { spandrel: 0.06, joints: 2, rooms: ROOMS.lobby }).quad([x0, F, BACK], [x1, F, BACK], [x1, T, BACK], [x0, T, BACK], 0, 0, 14, 2)
  m.look({ tex: TEX.plaster_clean, col: 0x9a968c, rough: 0.85, age: 0.3 }).quad([x0, F, -d], [x0, F, BACK], [x0, T, BACK], [x0, T, -d]).quad([x1, F, BACK], [x1, F, -d], [x1, T, -d], [x1, T, BACK]); m.look({ col: 0x6d6e6c, rough: 0.85 }).quad([x0, T, BACK], [x1, T, BACK], [x1, T, -d], [x0, T, -d])
  m.look(EDGE).box(c, T - 0.25, -d + 0.1, w, 0.3, 0.3, 'new'); m.look(CONC).box(x0 + w * 0.27, F, -d - 0.6, 1.9, OPEN, 0.9, 'bt').box(x0 + w * 0.74, F, -d - 0.6, 0.9, OPEN, 0.9, 'bt')
  // pale lines at the storeys of the hanging glass
  m.look({ col: 0x4a5a61, rough: 0.6 }); for (let y = T + FH; y < U - 0.5; y += FH) q(x0, x1, y - 0.06, y + 0.06, -d + 0.03)
  // rail and planting
  m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.3, col: 0x7e878b, rough: 0.5 }, BUCKET.CUT); q(x0, x1, F + 0.05, F + 1.1, -f - 0.12); m.look({ col: 0xa9b0b2, rough: 0.4, metal: 0.4 }).box(c, F + 1.1, -f - 0.12, w, 0.07, 0.09, 'ew')
  m.look({ tex: TEX.concrete, col: 0x8f8c85, rough: 0.8 }).box(x0 + 3.2, F, -d + 1.6, 5.6, 0.6, 1.1, 'b'); m.look({ tex: TEX.leaf_litter, tri: true, col: 0x5b7434, rough: 0.9, age: 0 }); for (let i = 0; i < 4; i++) m.lathe(x0 + 1.2 + i * 1.35, F + 0.5, -d + 1.6, [[0.35, 0], [0.75 + 0.12 * (i % 2), 0.6 + 0.3 * (i % 3)], [0.4, 1.3 + 0.35 * (i % 2)], [0.02, 1.7 + 0.35 * (i % 2)]], 7)
})
export const west: readonly Piece[] = [
  part(0, PANEL[0]), part(PANEL[1], PIERS[0][0]), part(PIERS[1][1], 999),
  wall((m, _, near) => { // panel wall: two dark strips cut into it, two columns of small recesses with a shelf under each
    panels(m, PANEL[0], PANEL[1], O0, OR + 0.3, [[59.7, 64, 95.5], [69.5, 73.4, 95.5]], 0xb3b0a8, 0.3); if (!near) return; const Z = 0.4
    for (const [a, b] of [[51.6, 56.9], [76.2, 81.5]] as const) { const c = (a + b) / 2, w = b - a - 1.2; m.look({ tex: TEX.acp_panel, col: 0x8f8d86, rough: 0.6, age: 0.3 }).quad([a, O0, Z + 0.015], [b, O0, Z + 0.015], [b, 95.5, Z + 0.015], [a, 95.5, Z + 0.015])
      for (let k = 0; k < 14; k++) { const y = O0 + k * FH + 1.1; m.look({ tex: TEX.shutter, col: 0x3b4144, rough: 0.7 }).quad([c - w / 2, y, Z + 0.03], [c + w / 2, y, Z + 0.03], [c + w / 2, y + 2, Z + 0.03], [c - w / 2, y + 2, Z + 0.03]); m.look({ col: 0xbfbdb6, rough: 0.7, age: 0.3 }).box(c, y - 0.16, Z + 0.2, w + 0.5, 0.16, 0.42, 'n').box(c, y + 2, Z + 0.14, w + 0.5, 0.12, 0.3, 'n') } }
  }),
  wall((m, _, near, ctx) => { // piers, from the ground to 2.5 m over the roof edge; their inner sides are the side walls of the slot
    const g = Math.min(ctx.ground.base(OCT[1][0], OCT[1][1]), ctx.ground.base(OCT[2][0], OCT[2][1])) - 3, z = FRONT; for (const [a, b] of PIERS) { const c = (a + b) / 2; m.look(CONC).box(c, g, (z - SLOT.d) / 2, b - a, TOP - g, z + SLOT.d, near ? 'b' : 'bn'); m.look(DARK).quad([c - 0.55, O0 + 1, z + 0.015], [c + 0.15, O0 + 1, z + 0.015], [c + 0.15, 95, z + 0.015], [c - 0.55, 95, z + 0.015])
      if (near) { m.look({ col: 0x8b8983, rough: 0.8, age: 0 }); for (let k = 1; k <= N; k++) m.quad([a, O0 + k * FH - 0.02, z + 0.01], [b, O0 + k * FH - 0.02, z + 0.01], [b, O0 + k * FH + 0.02, z + 0.01], [a, O0 + k * FH + 0.02, z + 0.01]); m.look(EDGE).box(c - 0.62, O0 + 1, z + 0.05, 0.12, 94 - O0, 0.12, 'nbt').box(c + 0.22, O0 + 1, z + 0.05, 0.12, 94 - O0, 0.12, 'nbt') } }
  }),
  ...FLOORS.map((_, k) => terrace(k)),
  wall((m, _, near) => { // name at the north corner, letters 1.8 m high under the four bars; and the board on the roof, 19.4 x 6.6 m, on raking steel struts, seen from behind in 01 and 02
    m.look({ col: 0xffffff, rough: 0.4, glow: 1, age: 0 }); if (near) letters(m, 'SATTVA', 7.4, 94.2, 0.12, 1.8, 0.16, 0.2); else m.quad([3.2, 94.5, 0.15], [11.6, 94.5, 0.15], [11.6, 95.6, 0.15], [3.2, 95.6, 0.15])
    ;[0x2b6fc2, 0x46a84a, 0xe98a22, 0xd4392e].forEach((col, i) => m.look({ col, rough: 0.4, glow: 0.8, age: 0 }).box(6.4 + i * 0.66, 96.5, 0.2, 0.5, 0.7 + i * 0.6, 0.16, near ? 'n' : 'newtb'))
    const a = 54.6, b = 74, c = (a + b) / 2, y0 = 104.3, y1 = 110.9, z = -6, R = OR - 3.4; m.look({ tex: TEX.acp_panel, col: 0xb6b9ba, rough: 0.5, glow: 0.12, age: 0.3 }).box(c, y0, z, b - a, y1 - y0, 0.35, near ? '' : 'bew'); m.look({ col: 0x23262a, rough: 0.5, glow: 0.05, age: 0 }); if (near) letters(m, 'AMD', c, y0 + 1.5, z + 0.2, 3.6, 0.12, 0.24); else m.box(c, y0 + 1.6, z + 0.22, 9.5, 3.2, 0.06, 'newtb')
    if (!near) return; m.look({ col: 0xa9a59b, rough: 0.6, metal: 0.3, age: 0.4 }); for (let i = 0; i < 6; i++) { const x = a + 0.4 + (b - a - 0.8) * i / 5; m.bar([x, R, z - 0.3], [x, y1 - 0.3, z - 0.3], 0.09, 0.09, 4).bar([x, y1 - 0.6, z - 0.35], [x, R, z - 6.2], 0.08, 0.08, 4).bar([x, y0 + 0.4, z - 0.35], [x, R, z - 3], 0.07, 0.07, 4) } for (const [y, k] of [[y1 - 1.2, 0.5], [y0 + 0.6, 0.35], [103, 0.4]] as const) m.bar([a, y, z - k], [b, y, z - k], 0.07, 0.07, 4); m.bar([a + 0.4, R + 3.4, z - 4.1], [b - 0.4, R + 3.4, z - 4.1], 0.07, 0.07, 4)
  }),
]
