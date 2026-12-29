import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Everything here is written in world metres and world heights (y 0 = 560 m above sea); index.ts moves it to the landmark's origin.
 * Along the front a road frame is used: a = metres along Inorbit Mall Road towards the north-west, c = metres from the middle of the
 * north-west bound carriageway into the campus. Both were measured with a camera solve on 16 KartaView frames (+-1 m, heights +-0.3 m).
 */
export type P = readonly [number, number]
/** One piece of the model, drawn in one frame (src/landmarks/README.md, "Coming in piece by piece"): sets its own frame and looks. `near` false: the coarse version for far(). */
export type Piece = (m: Mesher, ctx: Ctx, near: boolean) => void
/** Storey, roof edges of JPMorgan and Octave, first floors of both (world heights). */
export const FH = 3.9, JR = 101.6, OR = 102, J0 = 37.3, O0 = 38.1
export const AT: [number, number] = [-40, 400]
/** Road frame to world. */
export const ac = (a: number, c: number): P => [38 - 0.777 * a - 0.629 * c, 358 - 0.629 * a + 0.777 * c]
/** Level of the forecourt; the real plaza lies 1 m above the road. Used for heights, the feet follow the ground. */
export const T = 30.2
export const ground = (ctx: Ctx, a: number, c: number) => { const p = ac(a, c); return ctx.ground.base(p[0], p[1]) }
/** What feet and wheels stand on, for paving that is drawn over it (as in mindspace/site.ts): 0.025 m above the ground with its footpaths. */
export const UNDERFOOT = (ctx: Ctx) => (x: number, z: number) => ctx.ground.at(x, z, ctx.ground.base(x, z) + 0.3).y + 0.025
/** Draws in the road frame: x = a, z = -c, y = world height. Faces that look at +z look at the road. */
export function road(m: Mesher, f: () => void) { m.push().move(38, 0, 358).turn(218.99); f(); m.pop() }
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(Math.hypot(B[0] - A[0], B[1] - A[1])); m.pop() }
// Footprints from OpenStreetMap, way 852979201 and 852979202, corners in order seen from outside, left to right.
// JPMorgan stands 3 to 5 m nearer to the lane than mapped (street view, April 2026, and four aerial pictures of 2026 with solved cameras, each +-1.5 m). Corners: E, N (road end, 28.4 m), the step on the
// court side, 40.7 m from N and 12 m deep, the end of the court side 78 m further on, its blank grey end wall, and the south-west end that stands 8 m further out. The whole block has one height.
export const JPM: readonly P[] = [[47.5, 414], [25.5, 396], [-0.6, 427.2], [-9.8, 419.5], [-59.9, 479.3], [-49.9, 487.7], [-55, 494], [-35, 510]]
/** West and south corner of the south-west end, 25.6 m wide. */
export const JPM_W: P = JPM[6], JPM_S: P = JPM[7]
export const OCT: readonly P[] = [[-13.5, 361.8], [-52.2, 329.8], [-185.6, 489.3], [-137.6, 528.8], [-101.6, 485.8], [-125.7, 465.9], [-50.5, 376], [-35.7, 388.3]]
/** Elixir is not in OpenStreetMap. Elixir's front (corners 3 and 0) is measured on street views, the rest comes from the height raster (+-3 m). Corners east, north, west, south. */
export const AMEN: readonly P[] = [[-49, 527.7], [-87, 489], [-130, 543], [-88, 570.5]]
/** A quad with a slanting left edge; x is metres, u is bays. */
export function trap(m: Mesher, x0: number, x1: number, x2: number, y0: number, y1: number, z: number, bay: number, v0: number, v1: number) {
  const a = m.v(x0, y0, z, 0, 0, 1, x0 / bay, v0), b = m.v(x2, y0, z, 0, 0, 1, x2 / bay, v0), c = m.v(x2, y1, z, 0, 0, 1, x2 / bay, v1), d = m.v(x1, y1, z, 0, 0, 1, x1 / bay, v1); m.tri(a, b, c).tri(a, c, d)
}
/** Shrinks a polygon by d (moves each side inwards). Sides run left to right seen from outside. */
export function inset(p: readonly P[], d: number): P[] {
  const n = p.length, L = p.map((q, i) => { const r = p[(i + 1) % n], x = r[0] - q[0], z = r[1] - q[1], l = Math.hypot(x, z); return [q[0] + z / l * d, q[1] - x / l * d, x / l, z / l] })
  return p.map((_, i) => { const a = L[(i + n - 1) % n], b = L[i], k = a[2] * b[3] - a[3] * b[2], t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / k; return [a[0] + a[2] * t, a[1] + a[3] * t] as P })
}
