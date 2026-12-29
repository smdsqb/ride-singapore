import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { ABHRA, ABHRA_ROOF, FOOT, gate, len, type P, pt, T100, T110, uo } from './frame'
import { ENTRY, PIERS, SHRINE, WALL, Z } from './gate'
import { LETTERS } from './signs'
import { COLS } from './spire'
/** What stops a rider, as it is drawn: columns and glass of the Spire's ground floor, beds, cabin and ramps, Abhra's walls, gatehouse piers and compound wall. The drives, the lanes round both buildings, the arcade behind the columns and the three gate lanes stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const line = (p: readonly P[], lo: number, hi: number) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], lo, hi) }, ring = (p: readonly P[], lo: number, hi: number) => line([...p, p[0]], lo, hi), lo = 24.5
  const box = (at: (a: number, b: number) => P, a0: number, a1: number, b0: number, b1: number, y0: number, y1: number) => ring([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y0, y1), g = (p: P) => ctx.ground.base(p[0], p[1])
  // Spire: glass of the ground floor lies behind the columns, the floors above come out to the outline.
  const runs = [[T110.s, T100.e, 13], [T100.e, T100.n, 4], [T100.n, T110.w, 13], [T110.w, T110.s, 4]] as const, B = COLS.back
  for (const [a, b, n] of runs) { const L = len(a, b); line([pt(a, b, B, -B), pt(a, b, L - B, -B)], lo, T100.roof); for (let i = 0; i <= n; i++) { const x = COLS.size / 2 + (L - COLS.size) * i / n; box((q, z) => pt(a, b, q, z), x - COLS.size / 2, x + COLS.size / 2, -COLS.size, 0, lo, FOOT) } }
  ring([T100.e, T100.n, T110.w, T110.s], FOOT - 0.4, T110.roof)
  { const L = len(T110.s, T100.e), x = L - LETTERS.x; box((q, z) => pt(T110.s, T100.e, q, z), x - LETTERS.w / 2, x + LETTERS.w / 2, LETTERS.z0, LETTERS.z1, lo, g(pt(T110.s, T100.e, x, 0.85)) + 0.5) }
  // Forecourt: low kerbs of the beds stop a wheel, the raised beds and walls stop the bike.
  const bed = (p: [number, number][], h: number) => { const w = p.map(q => uo(q[0], q[1])), y = g(w[0]); ring(w, y - 0.4, y + h) }
  bed([[-1.2, 36], [16.8, 36], [17.4, 26], [17.4, 17], [16, 13], [12.5, 10.8], [8, 10.2], [3.5, 11.2], [0.5, 14], [-0.9, 19], [-1.3, 27]], 0.55); bed([[-0.7, 37], [16.7, 37], [16.7, 42.6], [-0.7, 42.6]], 0.7); bed([[3.4, 42.6], [13, 42.6], [13, 43.1], [3.4, 43.1]], 1.15)
  bed([[29.2, 13], [40.4, 13], [40.4, 20.6], [29.2, 20.6]], 0.6); for (const [u, o, a, b] of [[46.6, 15.6, 2.9, 2], [56.6, 15, 2.2, 1.5], [33, 23.6, 2.4, 1.5], [45, 22, 2.9, 1.8]]) bed([[u - a, o], [u - a / 2, o + b], [u + a / 2, o + b], [u + a, o], [u + a / 2, o - b], [u - a / 2, o - b]], 0.5)
  bed([[28, 25.2], [55, 25.2], [55, 32.4], [28, 32.4]], 0.95); bed([[27, 36.8], [42.6, 36.8], [42.6, 42.6], [27, 42.6]], 0.5); bed([[63.4, 0], [64.8, 0], [64.8, 21], [63.4, 21]], 1.7)
  box(uo, -22, -14, 7, 14, lo, 34.4); box(uo, -20.2, -14.2, 14.2, 19.8, lo, 33.8)
  for (const [u, o0, o1, w] of [[-17, -26, -6, 5.6], [64.6, -40, -8, 5]]) line([uo(u - w / 2, o1), uo(u - w / 2, o0), uo(u + w / 2, o0), uo(u + w / 2, o1)], lo, g(uo(u, o0)) + 1)
  for (const [u, o] of [[7, -2.6], [19, -2.6], [31.5, -2.6], [45, -2.6]]) box(uo, u - 1.2, u + 1.2, o - 0.28, o + 0.28, lo, g(uo(u, o)) + 0.47); for (let i = 0; i < 9; i++) { const p = uo(27.4 + i * 3.9, 11.2); s.addCircle(p[0], p[1], 0.1, lo, g(p) + 0.86) }
  for (const u of [-13.2, -1.6]) { const p = uo(u, 12.6); s.addCircle(p[0], p[1], 0.24, lo, g(p) + 1.05) }
  // Abhra, its gate, wall, entry block and shrine.
  ring(ABHRA, lo, ABHRA_ROOF); for (const x of PIERS) box(gate, x - 0.65, x + 0.65, Z - 0.75, Z + 0.75, lo, 35); for (const [x, w] of [[-3.5, 1.5], [3.5, 1.5], [-11.6, 2.6], [11.6, 2.6]]) box(gate, x - w / 2, x + w / 2, -13.5, -8.5, lo, g(gate(x, -11)) + 0.6)
  box(gate, -14, -11.6, -17.8, -15.4, lo, 33); { const p = gate(-2.3, Z + 2); s.addCircle(p[0], p[1], 0.24, lo, g(p) + 1.05) } line(WALL, lo, 33)
  const [A, C] = ENTRY; for (const x of [0.9, 11.1]) box((q, z) => pt(A, C, q, z), x - 0.9, x + 0.9, -2, 0, lo, 34); { const [x, z] = SHRINE, y = g(SHRINE); ring([[x - 2.6, z - 1.2], [x + 0.2, z - 2.9], [x + 2.8, z + 0.8], [x + 0.2, z + 2.9]], lo, y + 3.4) }
}
