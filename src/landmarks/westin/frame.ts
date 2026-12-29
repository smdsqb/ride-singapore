import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * World metres and world heights (y 0 = 560 m above sea); index.ts moves everything to the landmark's origin.
 * The hotel is drawn in its own frame: s = metres along the S wall from the SW corner to the E, o = metres in front of that wall (S positive), y = world height.
 * The S wall lies on the S edge of OSM way 89897992, 58 m long, heading 100.4 degrees.
 */
export type P = readonly [number, number]
export const AT: [number, number] = [-155, -530]
const SW: P = [-173.3, -472.9], DX = 0.98346, DZ = 0.18116
export const TURN = Math.atan2(DZ, DX) * 180 / Math.PI
/** Hotel frame to world. */
export const so = (s: number, o: number): P => [SW[0] + DX * s - DZ * o, SW[1] + DZ * s + DX * o]
/** Ground under a point of the hotel frame. */
export const gso = (ctx: Ctx, s: number, o: number) => { const p = so(s, o); return ctx.ground.base(p[0], p[1]) }
/** Draws in the hotel frame: x = s, z = o. */
export function hotel(m: Mesher, f: () => void) { m.push().move(SW[0], 0, SW[1]).turn(TURN); f(); m.pop() }
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y stays. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(Math.hypot(B[0] - A[0], B[1] - A[1])); m.pop() }
/** Upright quad on the current wall. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01) m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1) }
/** Side of a recess: at x, from z0 (back) to z1 (front); `right` looks to +x. */
export const cheek = (m: Mesher, x: number, y0: number, y1: number, z0: number, z1: number, right: boolean) => { if (right) m.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]); else m.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]) }
/** Level strip on the current wall from z0 (back) to z1 (front), seen from above or from below. */
export const shelf = (m: Mesher, x0: number, x1: number, y: number, z0: number, z1: number, up: boolean) => { if (up) m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]); else m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]) }
export type Hole = readonly [x0: number, x1: number, y0: number, y1: number, deep: number]
/** A wall x0..x1, y0..y1 with openings; each opening gets its cheeks, soffit and sill, `deep` metres deep. What stands in it is drawn by the caller. */
export function sheet(m: Mesher, x0: number, x1: number, y0: number, y1: number, holes: readonly Hole[] = [], z = 0) {
  const xs = [...new Set([x0, x1, ...holes.flatMap(h => [h[0], h[1]])])].filter(v => v >= x0 && v <= x1).sort((a, b) => a - b)
  for (let i = 0; i + 1 < xs.length; i++) { // columns, each cut by the openings that cover it
    const a = xs[i], b = xs[i + 1], c = holes.filter(h => h[0] < b - 0.001 && h[1] > a + 0.001).sort((p, q) => p[2] - q[2]); let y = y0
    for (const h of c) { face(m, a, b, y, h[2], z, a, y - y0); y = Math.max(y, h[3]) } face(m, a, b, y, y1, z, a, y - y0)
  }
  for (const [a, b, c, d, t] of holes) if (t > 0) { cheek(m, a, Math.max(c, y0), d, z - t, z, true); cheek(m, b, Math.max(c, y0), d, z - t, z, false); shelf(m, a, b, d, z - t, z, false); if (c > y0) shelf(m, a, b, c, z - t, z, true) }
}
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Colours by eye from the street photos (dossier, section 4) and the owner's picture 17. */
export const COL = {
  render: 0xd2bd99, ledge: 0xdac8a8, wing: 0xc9b28c, recess: 0xc4af8c, ceiling: 0xe6e0d2, frame: 0xc9c6bd, sign: 0xa4a8ac, steel: 0xb4b8ba, louvre: 0x8d8f8c, dark: 0x3a3a38, tile: 0x5a4a3e, deck: 0x9c948a,
  wood: 0x6d4a33, white: 0xe6e5df, green: 0x5f7f6c, blue: 0x3d6d9c, sail: 0xe2b23c,
} as const
/** Heights of the hotel: first guest floor, storey, roof deck, parapet (facts file: 15 rows between y 31 and 77, roof 78). */
export const Y0 = 30.2, FH = 3.05, ROWS = 15, DECK = 76.4, TOP = 78, YP = 30.5
export const TW = 58, TD = 42
/** Wing and podium in the hotel frame: OSM outline of the hotel less the tower. */
export const WING_E = 79.35, WING_N = -36.8, POD_E = 55.34, POD_N = -47.25
