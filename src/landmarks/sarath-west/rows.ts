import type { P } from '../kc-around/frame'
/** One wall of a plan. kind: front = projecting bay, side = return of a bay, back = bottom of a recess, wide = bay with balconies from end to end. */
export interface Edge { a: P; b: P; kind: 'front' | 'side' | 'back' | 'wide'; n: number }
/**
 * Stepped plan of a row of towers from its projecting bays, given in order with the outside on the right of travel. Between two bays in one line lies a recess `dep` metres deep; round a corner the ends are joined.
 */
export function row(fronts: readonly (readonly [number, number, number, number, 'wide'?])[], dep: number): { ring: P[]; edges: Edge[] } {
  const ring: P[] = [], edges: Edge[] = [], add = (a: P, b: P, kind: Edge['kind'], n: number) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.05) { ring.push(a); edges.push({ a, b, kind, n }) } }
  fronts.forEach((f, i) => {
    const g = fronts[(i + 1) % fronts.length], A: P = [f[0], f[1]], B: P = [f[2], f[3]], C: P = [g[0], g[1]], D: P = [g[2], g[3]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), M = Math.hypot(D[0] - C[0], D[1] - C[1])
    const u: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], w: P = [(D[0] - C[0]) / M, (D[1] - C[1]) / M]
    add(A, B, f[4] ?? 'front', i)
    if (u[0] * w[0] + u[1] * w[1] > 0.97) {
      // both recess corners at one depth, measured from the inner of the two fronts
      const off = (C[0] - B[0]) * -u[1] + (C[1] - B[1]) * u[0], p: P = [B[0] + u[1] * (dep - Math.min(0, off)), B[1] - u[0] * (dep - Math.min(0, off))], s = (C[0] - B[0]) * u[0] + (C[1] - B[1]) * u[1], q: P = [p[0] + u[0] * s, p[1] + u[1] * s]
      add(B, p, 'side', i); add(p, q, 'back', i); add(q, C, 'side', i)
    } else add(B, C, 'side', i)
  })
  return { ring, edges }
}
