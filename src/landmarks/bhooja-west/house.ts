import type { Look, Mesher } from '../../core/mesh'
import { fine, on, type P, slab } from './frame'
import { roofs, shops, top, wall, type Win } from './kit'
/** What stands around Lumbini Avenue: a plastered block with rows of windows, some with shops below. */
export interface House { r: readonly P[]; /** street, foot of the plinth, height of the roof slab above the street */ y: number; lo: number; h: number; f: number; c: Look; par?: number; /** one entry a side, null is a blank wall */ w: (Partial<Win> & { n: number } | null)[]; /** sides with shops, and their height */ shop?: number[]; gf?: number; seed: number; side?: (Look | undefined)[]; deck?: number; plain?: boolean; band?: number }
export function house(m: Mesher, b: House, roof: Parameters<typeof roofs>[5] = {}) {
  const gf = b.gf ?? 3.4, fh = (b.h - (b.shop ? gf : 0)) / (b.shop ? b.f - 1 : b.f), Y = b.y + b.h, P1 = b.par ?? 1.1
  b.r.forEach((A, i) => {
    const B = b.r[(i + 1) % b.r.length], s = b.shop?.includes(i), w = b.w[i], c = b.side?.[i] ?? b.c, base = b.y + (b.shop ? gf : 0)
    wall(m, A, B, s ? b.y + gf : b.lo, Y + P1, c, w ? { f: b.shop ? b.f - 1 : b.f, y: base, fh, w: 1.5, s: 0.95, h: 1.35, seed: b.seed + i, ...w } : undefined, L => {
      if (s) shops(m, L, b.y, gf, b.seed + i * 11, c); if (b.band !== undefined && fine()) { m.look({ col: b.band, rough: 0.75, age: 0.5 }); for (let k = 0; k <= b.f - (b.shop ? 1 : 0); k++) slab(m, 0, L, base + k * fh - 0.16, base + k * fh + 0.1, 0, 0.07, 'new') }
    })
  })
  top(m, b.r, Y, P1, b.c.col ?? 0xdddddd, b.deck); if (!b.plain) roofs(m, b.r, Y, b.seed, b.c, roof)
}
/** A strip of a four-cornered plan, from share a to share b along its first side. */
export const strip = (r: readonly P[], a: number, b: number, t0 = 0, t1 = 1): P[] => { const l = (p: P, q: P, k: number): P => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], at = (s: number, t: number) => l(l(r[0], r[1], s), l(r[3], r[2], s), t); return [at(a, t0), at(b, t0), at(b, t1), at(a, t1)] }
export { on }
