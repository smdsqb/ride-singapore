// Low buildings between the hotel garden and Building 21: two white-roofed sheds, a small house with a tank and a long shed with a blue roof. Outlines and heights: Overture (public/world/buildings/all.json); colours by eye from picture 17. guess: doors and vents.
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import type { P } from './frame'
interface Shed { r: readonly [P, P, P, P]; h: number; roof: number; wall: number; rise: number }
/** Corners run along the long side first. */
export const SHEDS: readonly Shed[] = [
  { r: [[-179.4, -553.8], [-171.1, -551.2], [-173.3, -544.1], [-181.6, -546.7]], h: 5, roof: 0xe2e0d8, wall: 0xc9c2b2, rise: 0.5 },
  { r: [[-164.2, -549.1], [-155.6, -546.4], [-157.8, -539.3], [-166.4, -542]], h: 5.6, roof: 0xdedcd4, wall: 0xc6bfae, rise: 0.6 },
  { r: [[-145.1, -538.9], [-134.8, -535.6], [-136.3, -531.1], [-146.5, -534.4]], h: 6.4, roof: 0xb7b0a4, wall: 0xcdbd9c, rise: 0.15 },
  { r: [[-160.9, -561.9], [-138.4, -556.4], [-141.6, -543.6], [-164.1, -549.1]], h: 7.6, roof: 0x5b86b4, wall: 0xb9b2a4, rise: 1.7 },
]
export function sheds(m: Mesher, ctx: Ctx, near = true) {
  for (const { r: q, h, roof, wall, rise } of SHEDS) {
    const r = [q[1], q[0], q[3], q[2]] as const // sides then run left to right seen from outside
    const gs = r.map(p => ctx.ground.base(p[0], p[1])), lo = Math.min(...gs) - 0.4, e = Math.max(...gs) + h - rise, [a, b, c, d] = r, mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k = near ? 0.35 : 0, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l * k, uz = (b[1] - a[1]) / l * k
    m.look({ tex: TEX.plaster_stained, col: wall, rough: 0.9, age: 0.7 }); m.wall(r, lo, e, true)
    const f = mid(b, c), g = mid(d, a), y = e + rise; for (const [p, q, t] of [[b, c, f], [d, a, g]] as const) { const nx = q[1] - p[1], nz = -(q[0] - p[0]), n = Math.hypot(nx, nz) || 1, i = m.v(p[0], e, p[1], -nx / n, 0, -nz / n, 0, 0), j = m.v(q[0], e, q[1], -nx / n, 0, -nz / n, 4, 0), o = m.v(t[0], y, t[1], -nx / n, 0, -nz / n, 2, 1); m.tri(i, j, o) }
    m.look({ tex: TEX.corrugated, col: roof, rough: 0.6, metal: 0.2, age: 0.6 }); m.quad([a[0] - ux, e, a[1] - uz], [b[0] + ux, e, b[1] + uz], [f[0] + ux, y, f[1] + uz], [g[0] - ux, y, g[1] - uz]).quad([c[0] + ux, e, c[1] + uz], [d[0] - ux, e, d[1] - uz], [g[0] - ux, y, g[1] - uz], [f[0] + ux, y, f[1] + uz])
    if (!near) continue; m.look({ col: 0x6d6a62, rough: 0.7, age: 0.6 }); const s = (t: number, z: number, w: number, y0: number, y1: number) => { const x = a[0] + (b[0] - a[0]) * t, q = a[1] + (b[1] - a[1]) * t, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, wx = (b[0] - a[0]) / l * w / 2, wz = (b[1] - a[1]) / l * w / 2; m.quad([x - wx + nx * z, y0, q - wz + nz * z], [x + wx + nx * z, y0, q + wz + nz * z], [x + wx + nx * z, y1, q + wz + nz * z], [x - wx + nx * z, y1, q - wz + nz * z]) }
    const base = Math.min(gs[0], gs[1]); s(0.25, 0.03, 2.6, base, base + 2.7); m.look({ col: 0x3b3e3f, rough: 0.8 }); s(0.6, 0.03, 1.2, base + 1.4, base + 2.4); s(0.82, 0.03, 1.2, base + 1.4, base + 2.4)
  }
}
