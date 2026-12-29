import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { C } from './frame'
/** Paints and shapes for the club, the temple and the grounds. The towers have their own set in tower.ts: two builders, so that a change on one side does not break the other. */
export const wall = (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: C.wall, rough: 0.9, bump: 0.6, age: 0.42 }), stone = (m: Mesher) => m.look({ tex: TEX.granite_clad, col: C.stone, rough: 0.8, bump: 0.5, age: 0.4 }), plain = (m: Mesher, col: number, rough = 0.8, age = 0.3) => m.look({ col, rough, age }), tan = (m: Mesher) => plain(m, C.ledge, 0.85, 0.35)
export const quad = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], x0, y0, x1, y1)
/** Wall over a round arch between x0 and x1 up to `top`, whose crown lies at `peak`; its soffit, the raised band round it and the blocks it springs from. */
export function arch(m: Mesher, x0: number, x1: number, peak: number, top: number, n: number, o: { soffit?: number; band?: number; blocks?: number; mat?: (m: Mesher) => unknown; z?: number } = {}) {
  const r = (x1 - x0) / 2, cx = (x0 + x1) / 2, s = peak - r, z = o.z ?? 0, at = (i: number, k = r): [number, number] => { const a = Math.PI * (1 - i / n); return [cx + k * Math.cos(a), s + k * Math.sin(a)] }; (o.mat ?? wall)(m); let a0 = 0, b0 = 0
  for (let i = 0; i <= n; i++) { const [x, y] = at(i), a = m.v(x, y, z, 0, 0, 1, x, y, top - y), b = m.v(x, top, z, 0, 0, 1, x, top, 0); if (i) m.tri(a0, a, b).tri(a0, b, b0); a0 = a; b0 = b }
  if (o.soffit) for (let i = 0; i <= n; i++) { const [x, y] = at(i), w = Math.PI * (1 - i / n), a = m.v(x, y, z, -Math.cos(w), -Math.sin(w), 0, i * 0.5, 0), b = m.v(x, y, z - o.soffit, -Math.cos(w), -Math.sin(w), 0, i * 0.5, o.soffit); if (i) m.tri(a0, b0, b).tri(a0, b, a); a0 = a; b0 = b }
  if (o.band) { tan(m); for (let i = 0; i <= n; i++) { const [x, y] = at(i), [X, Y] = at(i, r + o.band), a = m.v(x, y, z + 0.06, 0, 0, 1, 0, i), b = m.v(X, Y, z + 0.06, 0, 0, 1, 1, i); if (i) m.tri(a0, a, b).tri(a0, b, b0); a0 = a; b0 = b } }
  if (o.blocks) { tan(m); for (const [u, w] of [[x0 - o.blocks, x0], [x1, x1 + o.blocks]]) quad(m, u, w, s - 0.35, s + 0.1, z + 0.07) }
}
