// Where water stands on the road. The shader and the wheels ask the same rule, so a splash comes out of a puddle one can see.
// Heights that count: hollows of the ground, blotches of noise, wheel ruts, and most of all the strip along the kerb, where blocked drains leave it.
// The weights come from counting the rule over the real roads: water covers 5.5 % of the surface at wet 0.5 and 10 % at 1; three quarters of it lie
// within 1.2 m of the road's edge (light-weather.md: "left edge by the kerb, first 1 to 2 m") and a quarter in the ruts.
import type { Ctx } from '../core/types'
import { lanesOf } from './build'
export const PUD = { hollow: 0.75, blotch: 0.42, slow: 0.25, rut: 0.45, edge: 0.26, /** level at which water shows, at wet 0.5 and at 1 */ half: 0.864, full: 0.78, /** thick paint stands 3 mm proud of the road */ proud: 0.2, /** water runs off where the ground falls more than 2 in 100 */ level: 0.02, steep: 0.032 }
const c01 = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v, bell = (v: number) => Math.exp(-v * v)
export class Puddles {
  private ctx: Ctx; private noise: Uint8Array
  /** none on slopes; goes with the shader's trial ?gx=rain */ private level: boolean
  constructor(ctx: Ctx, noise: Uint8Array) { this.ctx = ctx; this.noise = noise; this.level = (ctx.params.get('gx') ?? '').split('-').includes('rain') }
  private n(u: number, v: number, c: number) { const N = this.noise, x = (u - Math.floor(u)) * 256, y = (v - Math.floor(v)) * 256, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, q = (a: number, b: number) => N[((b & 255) * 256 + (a & 255)) * 4 + c] / 255; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g }
  /** Does water stand here? About 3 microseconds: ask for wheels, not for every point of a road. */
  at(x: number, y: number, z: number, wet: number) {
    if (wet < 0.4) return false; const G = this.ctx.ground, R = this.ctx.roads, o = R.nearest(x, z, 12, y); if (!o) return false; const e = R.edges[o.edge] as any, off = Math.abs(o.side); if (off > e.w / 2) return false
    const edge = e.w / 2 - off, qy = -z, n1y = this.n(x / 9.7, qy / 9.7, 1), n1z = this.n(x / 9.7, qy / 9.7, 2), n0y = (this.n(x / 67 + 0.13, qy / 67 + 0.4, 1) + this.n((x * 0.829 + qy * 0.559) / 283, (qy * 0.829 - x * 0.559) / 283, 1) - 1) * 0.675 + 0.5
    if (this.level) { const g = (a: number, b: number) => e.bridge ? G.at(x + a, z + b, y + 1).y : G.base(x + a, z + b), sx = (g(1.5, 0) - g(-1.5, 0)) / 3, sz = (g(0, 1.5) - g(0, -1.5)) / 3; if (Math.hypot(sx, sz) > (PUD.level + PUD.steep) / 2) return false }
    let hol = 0; if (!e.bridge) { const h = (a: number, b: number) => G.base(x + a, z + b), c = h(0, 0), s = h(8, 0) + h(-8, 0) + h(0, 8) + h(0, -8), t = h(20, 0) + h(-20, 0) + h(0, 20) + h(0, -20) + h(14, 14) + h(-14, 14) + h(14, -14) + h(-14, -14); hol = Math.max(-0.3, Math.min(0.3, (s / 4 - c) * 1.6 + (t / 8 - c) * 0.35)) * 3.2 + Math.max(0, 1 - edge / 1.3) * 0.45 }
    const f = ((o.side / e.w + 0.5) * lanesOf(e.w)) % 1, wob = (n1y - 0.5) * 0.07, rut = (bell((f - 0.25 + wob) / 0.11) + bell((f - 0.75 + wob) / 0.11)) * c01(edge - 0.4) * (0.55 + 0.45 * n0y) * 0.75
    const low = Math.max(-0.35, Math.min(0.5, hol)) * PUD.hollow + n1z * PUD.blotch + n0y * PUD.slow + rut * PUD.rut + c01(1.2 - edge) * PUD.edge; return low > PUD.half + (PUD.full - PUD.half) * c01((wet - 0.5) * 2) + 0.02
  }
}
