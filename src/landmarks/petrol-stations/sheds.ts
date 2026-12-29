// The roofs at the corner of Durgam Cheruvu Road and Inorbit Mall Road, w761604462 (building=roof): NOT a petrol station. The map has no fuel tag there and no fuel node within 400 m,
// and the owner's aerial pictures 03 and 04 show a ring of low lean-to roofs of green-blue sheet round an open yard, next to the white building w356428658. Colour by eye;
// guess: height over the ground (about 3 m), posts, what the yard is used for.
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import type { Solids } from '../../core/solids'
import { TEX } from '../../core/texindex'
import type { P } from './stations'
export const ID = 'w761604462', AT: P = [331, 557]
const RING: readonly P[] = [[330.9, 542.1], [315.6, 546.2], [307.5, 556.3], [334.1, 573.4], [341.1, 564.1], [344.7, 566], [346.5, 562.8], [344.4, 561.4], [354.5, 546.9], [352.1, 545.5], [345.3, 553.7], [341.9, 553.1], [337.3, 558.2], [339.8, 562.6], [327.3, 554.8], [323.5, 560.3], [316.9, 555.4], [317.7, 553.5], [350.4, 545.3], [352.5, 541.9]]
/** Posts along the outer and the inner edge, a hand's breadth inside the roof. */
export const POSTS: readonly P[] = [[316, 547], [308.6, 556.2], [317, 561.7], [325.5, 567.2], [333.8, 572.4], [340.2, 563.9], [324, 545], [331.2, 543.2], [341, 543.2], [351.6, 543], [323.4, 559.6], [331, 557.8], [338.6, 562.4], [345.4, 554.6], [352.4, 547.4], [349, 553.4]]
/** Level of the sheet: a plane laid over the ground of the yard, so that the roofs step down with the land without a gap. */
function plane(ctx: Pick<Ctx, 'ground'>) {
  let n = 0, X = 0, Z = 0, Y = 0, xx = 0, zz = 0, xz = 0, xy = 0, zy = 0; const q = POSTS.map(p => [p[0] - AT[0], p[1] - AT[1], ctx.ground.base(p[0], p[1])]); for (const [x, z, y] of q) { n++; X += x; Z += z; Y += y } X /= n; Z /= n; Y /= n
  for (const [x, z, y] of q) { xx += (x - X) ** 2; zz += (z - Z) ** 2; xz += (x - X) * (z - Z); xy += (x - X) * (y - Y); zy += (z - Z) * (y - Y) } const D = xx * zz - xz * xz, a = (xy * zz - zy * xz) / D, b = (zy * xx - xy * xz) / D
  return (x: number, z: number) => Y + a * (x - AT[0] - X) + b * (z - AT[1] - Z)
}
export function sheds(m: Mesher, ctx: Ctx, near: boolean) {
  const f = plane(ctx), up = 3, from = m.b[0].nv; m.look({ tex: near ? TEX.corrugated : 0, col: 0x2a8f8a, rough: 0.6, metal: 0.1, age: 0.75 }).cap(RING, up); const mid = m.b[0].nv; m.look({ col: 0x5d7a78, rough: 0.7, age: 0.7 }).cap(RING, up - 0.05, false)
  // The sheet is laid flat first and then lifted onto the sloping plane.
  const lift = (a: number, b: number) => { const F = (m as unknown as { m: number[] }).m, P = m.b[0].pos; for (let i = a; i < b; i++) P[i * 3 + 1] += f(P[i * 3] - F[9], P[i * 3 + 2] - F[11]) }; lift(from, mid); lift(mid, m.b[0].nv)
  if (!near) return
  m.look({ col: 0x246e6b, rough: 0.6, age: 0.7 }); for (let i = 0; i < RING.length; i++) { const a = RING[i], b = RING[(i + 1) % RING.length], ya = f(...a as [number, number]) + up, yb = f(...b as [number, number]) + up; m.quad([b[0], yb - 0.16, b[1]], [a[0], ya - 0.16, a[1]], [a[0], ya, a[1]], [b[0], yb, b[1]]) }
  m.look({ col: 0x7f8486, rough: 0.5, metal: 0.4, age: 0.6 }); for (const p of POSTS) m.bar([p[0], ctx.ground.base(...p as [number, number]) - 0.2, p[1]], [p[0], f(...p as [number, number]) + up - 0.05, p[1]], 0.05, 0.05, 3)
}
export const shedWalls = (s: Solids, ctx: Ctx) => { for (const p of POSTS) { const y = ctx.ground.base(...p as [number, number]); s.addCircle(p[0], p[1], 0.06, y - 0.5, y + 2.9) } }
