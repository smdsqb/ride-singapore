import type { Mesher } from '../../core/mesh'
import { coolers, type Draw, down, every, grid, hut, ledge, near, on, type P, paint, pane, pier, ring, sheet, slot, top, wallOf } from './frame'
/**
 * Block 6 and its twin (Value Momentum, IBM, Concentrix: labels on the owner's aerial and OpenStreetMap), way/771251606 and way/356275103: white walls with small square windows, tall panels of dark
 * glass, a cornice two thirds up, a grey base with slits, white shafts. Kinds of parts counted on the north and east sides; which wall has a panel elsewhere is a guess.
 */
interface Six { r: P[]; y0: number; yT: number; rows: number }
export const SIX: Six[] = [{ r: ring('w771251606'), y0: 6, yT: 88, rows: 13 }, { r: ring('w356275103'), y0: 12.8, yT: 79.8, rows: 11 }]
const wall = (m: Mesher, k: Six, L: number, i: number) => {
  const w = () => { paint.white(m) }, d = () => { slot(m, 100 + i, 0.42) }, rows = down(k.yT - 3.2, 4.1, k.rows, 1.5), low = rows[k.rows - 1][0] - 2, step = k.yT - 17.5, part = (a: number, b: number) => near() ? grid(m, a, b, low, k.yT, every(a, b, 3.7, 1.35), rows, w, d, 3.7, 4.1) : (w(), sheet(m, a, b, low, k.yT))
  const slits = down(low - 2.2, 3.5, Math.max(1, Math.floor((low - k.y0 - 2.5) / 3.5)), 1); grid(m, 0, L, k.y0, low, near() && L > 9 ? every(0, L, 8, 5) : [], slits, () => { paint.base(m) }, () => { paint.dark(m) })
  if (L < 17) return part(0, L)
  const a = L * 0.56, b = Math.min(L - 3, a + 13); part(0, a); part(b, L); w(); for (const [y0, y1] of [[low, low + 2.2], [step - 2.6, step + 0.6], [k.yT - 2.4, k.yT]]) sheet(m, a, b, y0, y1); d(); for (const [y0, y1] of [[low + 2.2, step - 2.6], [step + 0.6, k.yT - 2.4]]) pane(m, a, b, y0, y1, near() ? -0.3 : 0, 1.5, low, 4.1)
  if (near()) { w(); for (const [y0, y1] of [[low + 2.2, step - 2.6], [step + 0.6, k.yT - 2.4]]) m.quad([a, y0, 0], [b, y0, 0], [b, y0, -0.3], [a, y0, -0.3]).quad([a, y0, 0], [a, y0, -0.3], [a, y1, -0.3], [a, y1, 0]).quad([b, y0, -0.3], [b, y0, 0], [b, y1, 0], [b, y1, -0.3]).quad([a, y1, -0.3], [b, y1, -0.3], [b, y1, 0], [a, y1, 0]) }
  w(); ledge(m, a - 3.4, L, step - 0.7, step, 0.9, 0, true); pier(m, a - 4.6, a - 0.6, k.y0, k.yT + 1.4, 0.55, 0, true)
}
export const six: Draw[] = SIX.flatMap(k => [...[0, 1, 2].map((q): Draw => m => k.r.forEach((_, i) => { if (Math.floor(i * 3 / k.r.length) === q) on(m, ...wallOf(k.r, i), L => wall(m, k, L, i)) })),
  (m => { top(m, k.r, k.yT, () => { paint.white(m) }); let n = 0; k.r.forEach((_, i) => { const [a, b] = wallOf(k.r, i), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 30 || n > 3) return; n++; const w = () => { paint.white(m) }, y = k.yT - 1.2; hut(m, a, b, L * 0.3, 11, y, 9, 8, 7, w); hut(m, a, b, L * 0.7, 13, y, 13, 9, 4.4, w); coolers(m, a, b, L * 0.4, 9, y, 3) }) }) as Draw])
