// Shade under people and vehicles at night. Lamps are no real lights here (see props/lightgrid.ts), so nothing standing in their light throws a shadow. Lamps hang 9 m up on
// both sides, which leaves a soft dark patch under each body and hardly any drawn-out shadow: that patch is painted here from above, into one small map the ground shader reads.
import { DataTexture, LinearFilter, NoColorSpace, RGFormat, UnsignedByteType, Vector4 } from 'three/webgpu'
import { abs, smoothstep, texture, uniform } from 'three/tsl'
import type { Ctx } from '../core/types'
import { MOVER } from '../core/movers'
const N = 192, STEP = 0.36, AHEAD = 22, REACH = 160 /* metres of height the second channel spans */, SOFT = 0.55
type Any = any
export class Shade {
  private px = new Uint8Array(N * N * 2); private tex = new DataTexture(this.px, N, N, RGFormat, UnsignedByteType); /** x, z of the corner, 1 / size, on */ private box = uniform(new Vector4(0, 0, 1 / (N * STEP), 0)); private base = uniform(0); private node: Any; private clean = true; /** for tests */ count = 0; ms = 0
  constructor() { const t = this.tex; t.minFilter = t.magFilter = LinearFilter; t.colorSpace = NoColorSpace; t.name = 'shade under people and cars'; t.needsUpdate = true; this.node = texture(t) }
  /** Share of the lamp light that gets to the ground at a world position. */
  light(p: Any): Any {
    const b = this.box as Any, uv = p.xz.sub(b.xy).mul(b.z), t = this.node.sample(uv).level(0), e = (abs as Any)(uv.sub(0.5)), y = t.y.mul(REACH).add(this.base)
    return t.x.mul(smoothstep(0.5, 0.44, e.x.max(e.y))).mul(smoothstep(1.5, 0.9, (abs as Any)(p.y.sub(y)))).mul(b.w).oneMinus() // a car on the flyover does not darken the road below it
  }
  update(dt: number, ctx: Ctx) {
    const on = ctx.env.night > 0.25; (this.box.value as Vector4).w = on ? 1 : 0; if (!on || ctx.frame & 1) return
    const t0 = performance.now(), p = ctx.player, a = p.heading * Math.PI / 180, x0 = Math.floor((p.x + Math.sin(a) * AHEAD) / STEP) * STEP - N * STEP / 2, z0 = Math.floor((p.z - Math.cos(a) * AHEAD) / STEP) * STEP - N * STEP / 2, y0 = Math.floor(p.y) - REACH / 2
    const ahead = Math.min(dt, 0.1) * 1.5 /* the list is one frame old and the map lasts two */, px = this.px, M = ctx.movers, d = M.d, F = M.stride; if (!this.clean) px.fill(0); this.clean = true; this.count = 0
    const put = (x: number, y: number, z: number, h: number, hl: number, hw: number, dark: number, soft: number) => {
      const s = Math.sin(h), c = -Math.cos(h), R = Math.sqrt(hl * hl + hw * hw) + soft, i0 = Math.max(0, Math.ceil((x - R - x0) / STEP - 0.5)), i1 = Math.min(N - 1, Math.floor((x + R - x0) / STEP - 0.5)), j0 = Math.max(0, Math.ceil((z - R - z0) / STEP - 0.5)), j1 = Math.min(N - 1, Math.floor((z + R - z0) / STEP - 0.5)); if (i0 > i1 || j0 > j1) return
      const hy = Math.max(0, Math.min(255, Math.round((y - y0) / REACH * 255))); this.count++; this.clean = false
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const dx = x0 + (i + 0.5) * STEP - x, dz = z0 + (j + 0.5) * STEP - z, u = Math.abs(dx * s + dz * c) - hl, v = Math.abs(dx * -c + dz * s) - hw, o = u > 0 ? v > 0 ? Math.sqrt(u * u + v * v) : u : v > u ? v : u; if (o >= soft + STEP * 2) continue; const k = Math.max(0, Math.min(1, 0.5 - o / (2 * soft))), w = Math.round(k * k * (3 - 2 * k) * dark * 255), q = (j * N + i) * 2
        if (w > px[q] || !px[q]) { px[q] = Math.max(w, px[q]); px[q + 1] = hy } }
    }
    for (let i = 0; i < M.n; i++) { const o = i * F, k = d[o + 9], car = k === MOVER.VEHICLE && d[o + 5] > 0.55; put(d[o] + d[o + 7] * ahead, d[o + 1], d[o + 2] + d[o + 8] * ahead, d[o + 3], car ? d[o + 4] * 0.94 : Math.max(0.16, d[o + 4] * 0.8), car ? d[o + 5] * 0.9 : k === MOVER.VEHICLE ? 0.16 : 0.2, car ? 0.86 : k === MOVER.VEHICLE ? 0.75 : 0.6, car ? SOFT : 0.42) }
    ;(this.box.value as Vector4).set(x0, z0, 1 / (N * STEP), 1); this.base.value = y0; this.tex.needsUpdate = true; this.ms = performance.now() - t0
  }
}
