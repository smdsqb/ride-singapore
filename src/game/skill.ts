// How one rides: near misses, smoothness, distance, top speed. Pure. Friendly by design: it counts, it never scolds.
import type { Motion, PlayerView } from './motion.ts'
/** The part of core/movers.ts this needs. Records: x y z heading halfLength halfWidth height vx vz kind mass id. */
export interface MoverList { readonly d: Float32Array; readonly stride: number; each(x: number, z: number, r: number, f: (i: number) => void): void }
/** Metres between a point and the side of a turned box; negative inside. `h` in radians from north, clockwise. */
export function clearance(px: number, pz: number, bx: number, bz: number, h: number, hl: number, hw: number) {
  const dx = px - bx, dz = pz - bz, s = Math.sin(h), c = Math.cos(h), f = Math.abs(dx * s - dz * c) - hl, r = Math.abs(dx * c + dz * s) - hw
  return f > 0 && r > 0 ? Math.sqrt(f * f + r * r) : Math.max(f, r)
}
export const NEAR = { /** metres of air between handlebar and paint */ gap: 0.75, /** m/s past each other */ speed: 4.5, /** half a rider */ half: 0.36, /** seconds one must stay upright for it to count */ wait: 0.7 }
export class Skill {
  metres = 0; top = 0; near = 0; /** 0..100 */ smooth = 100; /** metres without a fall */ clean = 0; /** set for one frame when a near miss has counted */ close = false
  private p: PlayerView | null = null; private m: MoverList | null = null; private hold = 0; private ids = new Float64Array(16).fill(-1); private till = new Float64Array(16); private k = 0; private t = 0; private bestGap = 9; private hit = -1; private touch = false
  private look = (i: number) => {
    const d = this.m!.d, o = i * this.m!.stride, p = this.p!; if (Math.abs(d[o + 1] - p.y) > 2.5) return
    const g = clearance(p.x, p.z, d[o], d[o + 2], d[o + 3], d[o + 4], d[o + 5]) - NEAR.half; if (g <= 0) { this.touch = true; return } if (g > NEAR.gap || g >= this.bestGap) return
    const h = p.heading * Math.PI / 180, rv = Math.hypot(Math.sin(h) * p.speed - d[o + 7], -Math.cos(h) * p.speed - d[o + 8]); if (rv < NEAR.speed || Math.abs(p.speed) < 2.5) return
    const id = d[o + 9] * 65536 + d[o + 11]; for (let q = 0; q < 16; q++) if (this.ids[q] === id && this.till[q] > this.t) return
    this.bestGap = g; this.hit = id
  }
  update(dt: number, p: PlayerView, mo: Motion, movers: MoverList | null, riding: boolean) {
    this.close = false; if (dt <= 0) return; this.t += dt
    if (mo.crashed) { this.hold = 0; this.clean = 0; this.smooth = Math.max(0, this.smooth - 18) }
    if (!riding) return
    this.metres += mo.moved; this.clean += mo.moved; const v = Math.abs(p.speed); if (v > this.top && !mo.jumped) this.top = v
    // Smoothness: how much push and flick the ride has, forgotten over about a kilometre.
    if (v > 1) { const rough = Math.min(1, Math.max(0, Math.abs(mo.long) - 0.22) * 2.2 + Math.max(0, Math.abs(mo.roll) - 1.2) * 0.35), k = 1 - Math.exp(-mo.moved / 350); this.smooth += ((rough > 0.02 ? 0 : 100) - this.smooth) * k * (rough > 0.02 ? 1 + rough * 7 : 1) * (rough > 0.02 ? 1 : 1.2); this.smooth = Math.max(0, Math.min(100, this.smooth)) }
    if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) { this.near++; this.close = true } }
    if (movers) { this.p = p; this.m = movers; this.bestGap = 9; this.hit = -1; this.touch = false; movers.each(p.x, p.z, 7, this.look); if (this.touch) this.hold = 0; if (this.hit >= 0) { this.ids[this.k] = this.hit; this.till[this.k] = this.t + 6; this.k = (this.k + 1) & 15; if (this.hold <= 0 && !this.touch) this.hold = NEAR.wait } }
  }
}
