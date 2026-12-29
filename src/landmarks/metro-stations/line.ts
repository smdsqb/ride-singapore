import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Where the four Blue Line stations stand and how they hang on the track. Facts: docs/research/landmarks/metro-stations.json.
 * Everything is modelled in the station's own frame: `s` metres along the line from the middle of the station (first end negative), `v` metres to the
 * right of that way, `h` metres above the platform floor. In the Mesher that is x = v, y = h, z = -s.
 * The track is the one in decks.json. While it lies lower or beside the measured one, station and platforms follow it, so that trains keep to the edge.
 */
export interface Site { id: string; name: string; /** the two ends of the box, x and z, along the middle of the road */ a: [number, number]; b: [number, number]; /** measured height of the platform floor, m above 560 */ platform: number }
export const SITES: Record<'raidurg' | 'hitec' | 'durgam' | 'madhapur', Site> = {
  raidurg: { id: 'metro-raidurg', name: 'Raidurg metro station', a: [-619.1, -536.1], b: [-616.7, -397.1], platform: 50.0 },
  hitec: { id: 'metro-hitec', name: 'HITEC City metro station', a: [-20.9, -1265.5], b: [65.4, -1157.6], platform: 37.4 },
  durgam: { id: 'metro-durgam', name: 'Durgam Cheruvu metro station', a: [464.9, -603.4], b: [517.2, -474.3], platform: 27.0 },
  madhapur: { id: 'metro-madhapur', name: 'Madhapur metro station', a: [1809.9, 8.8], b: [1879.8, 127.7], platform: 32.3 },
}
/** Platform floor over the line of decks.json: top of the rail 0.34 (src/ground/deck.ts, PLAN.rail in src/traffic/metro.ts) and door sill 0.95 above it, 3 cm to spare. */
const OVER = 1.32
/** Levels in metres from the platform floor. */
export const LV = { floor: -7.3, box: -7.5, spine: -10.3, eave: 3.8, crown: 7.3, soffit: -0.55, half: 10, edge: 3.55 }
/** Lowest clear height under the spine in the middle of the road; the box itself stays higher. */
const CLEAR = 5.1

export class Frame {
  readonly L: number; readonly x: number; readonly z: number; readonly ux: number; readonly uz: number; readonly h: number; readonly site: Site; /** where the line ends behind the last end, metres from the middle; 0 where it runs on */ tail = 0; private ground: Ctx['ground']
  /** per metre from s = -LIM: sideways shift, platform height, and how far the part below the platform is pressed together (1 = as measured) */
  private off: Float32Array; private py: Float32Array; private k: Float32Array; private static LIM = 110
  constructor(site: Site, ground: Ctx['ground'], measured: boolean) {
    this.site = site; this.ground = ground
    const [a, b] = [site.a, site.b], N = Frame.LIM * 2 + 1; this.L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.x = (a[0] + b[0]) / 2; this.z = (a[1] + b[1]) / 2; this.ux = (b[0] - a[0]) / this.L; this.uz = (b[1] - a[1]) / this.L; this.h = Math.atan2(this.ux, -this.uz) * 180 / Math.PI
    this.off = new Float32Array(N); this.py = new Float32Array(N).fill(site.platform); this.k = new Float32Array(N).fill(1)
    const line = measured ? undefined : ground.decks?.find(d => d.kind === 'metro')?.pts, seg: number[][] = []; if (!line) return
    for (let i = 0; i + 1 < line.length; i++) { const p = line[i], q = line[i + 1], s0 = this.s(p[0], p[2]), s1 = this.s(q[0], q[2]), v0 = this.v(p[0], p[2]); if (Math.abs(v0) < 25 && Math.max(s0, s1) > -Frame.LIM - 20 && Math.min(s0, s1) < Frame.LIM + 20 && s1 !== s0) seg.push([s0, s1, v0, this.v(q[0], q[2]), p[1], q[1]]) }
    const H = this.L / 2; let lo = 1e9; if (!seg.length) return
    for (const p of [line[0], line[line.length - 1]]) { const s = this.s(p[0], p[2]); if (Math.abs(this.v(p[0], p[2])) < 12 && s > H && s < H + 80) this.tail = s }
    for (let i = 0; i < N; i++) { const s = i - Frame.LIM; let best = seg[0], bd = 1e9; for (const g of seg) { const d = Math.max(Math.min(g[0], g[1]) - s, s - Math.max(g[0], g[1]), 0); if (d < bd) { bd = d; best = g } } const t = Math.max(0, Math.min(1, (s - best[0]) / (best[1] - best[0]))); this.off[i] = best[2] + (best[3] - best[2]) * t; this.py[i] = best[4] + (best[5] - best[4]) * t + OVER }
    // Beyond the ends the station keeps the level it has there: bridges and stairs start level.
    const i0 = Math.ceil(Frame.LIM - H), i1 = Math.floor(Frame.LIM + H); for (let i = 0; i < N; i++) if (i < i0 || i > i1) { const e = i < i0 ? i0 : i1; this.py[i] = this.py[e]; this.off[i] = this.off[e] }
    for (let i = i0; i <= i1; i++) { const p = this.at(i - Frame.LIM, 0); lo = Math.min(lo, (this.py[i] - ground.base(p[0], p[1]) - CLEAR) / -LV.spine) } this.k.fill(Math.max(0.5, Math.min(1, lo)))
  }
  s(x: number, z: number) { return (x - this.x) * this.ux + (z - this.z) * this.uz }
  v(x: number, z: number) { return -(x - this.x) * this.uz + (z - this.z) * this.ux }
  private tab(t: Float32Array, s: number) { const q = Math.max(0, Math.min(t.length - 1.001, s + Frame.LIM)), i = q | 0; return t[i] + (t[i + 1] - t[i]) * (q - i) }
  /** World x and z of a point of the station. */
  at(s: number, v: number): [number, number] { const o = v + this.tab(this.off, s); return [this.x + this.ux * s - this.uz * o, this.z + this.uz * s + this.ux * o] }
  /** World height of level h at s. */
  y(s: number, h: number) { return this.tab(this.py, s) + (h < 0 ? h * this.tab(this.k, s) : h) }
  /** Level that has world height y at s. */
  lev(s: number, y: number) { const d = y - this.tab(this.py, s); return d < 0 ? d / this.tab(this.k, s) : d }
  /** Ground under a point, world height and as a level. */
  ground0(s: number, v: number) { const p = this.at(s, v); return this.ground.base(p[0], p[1]) } low(s: number, v: number) { return this.lev(s, this.ground0(s, v)) }
  /** Compass heading of a direction given in the station's frame: 0 = along the line, 90 = to its right. */
  head(d: number) { return ((this.h + d) % 360 + 360) % 360 }
  /** Runs `f` in the station's frame (x = v, y = level, z = -s) and then lays the new corners on the real line. */
  draw(m: Mesher, at: readonly [number, number], y0: number, f: () => void) {
    const n0 = m.b.map(b => b.nv), box = m.b.map(b => b.box); for (const b of m.b) b.box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
    m.push().move(this.x - at[0], 0, this.z - at[1]).turn(this.h); f(); m.pop(); const ox = this.x - at[0], oz = this.z - at[1], { ux, uz } = this
    m.b.forEach((b, i) => { const P = b.pos, B = box[i]; for (let j = n0[i] * 3, e = b.nv * 3; j < e; j += 3) { const s = (P[j] - ox) * ux + (P[j + 2] - oz) * uz, o = this.tab(this.off, s), X = P[j] -= uz * o, Y = P[j + 1] = this.y(s, P[j + 1]) - y0, Z = P[j + 2] += ux * o
      if (X < B[0]) B[0] = X; if (Y < B[1]) B[1] = Y; if (Z < B[2]) B[2] = Z; if (X > B[3]) B[3] = X; if (Y > B[4]) B[4] = Y; if (Z > B[5]) B[5] = Z } b.box = B })
  }
}
const made = new WeakMap<object, Map<string, Frame>>()
/** One frame per station and world, made once. `?metro=measured` shows the stations at their measured heights whatever the line does (for pictures beside photos). */
export const frame = (site: Site, ctx: Ctx) => { let m = made.get(ctx.ground); if (!m) made.set(ctx.ground, m = new Map()); let f = m.get(site.id); if (!f) m.set(site.id, f = new Frame(site, ctx.ground, ctx.params?.get('metro') === 'measured')); return f }
