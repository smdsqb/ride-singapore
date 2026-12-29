// Clouds with real depth, cheaply: a slab of 3D noise is ray-marched into a panorama of the sky, one thin strip every few
// frames, and shown with the drift since then taken out. Two panoramas take turns and fade into each other. The same
// density, marched towards the sun, gives a small map of cloud shadows that slides over the city.
// Fair-weather heaps: wide lobes (1.3 km) standing in loose groups (2.6 km), each a low dome on one flat base, its rim eaten by finer noise.
// Cost per pixel of the panorama against the version of 24 December, counted on the CPU at noon: 192 noise reads instead of 414, 59 steps instead of 75.
import { Data3DTexture, HalfFloatType, LinearFilter, NoBlending, NodeMaterial, QuadMesh, RGBAFormat, RGFormat, RedFormat, RenderTarget, RepeatWrapping, ClampToEdgeWrapping, UnsignedByteType, Vector2, Vector3, type WebGPURenderer } from 'three/webgpu'
import { Break, Fn, If, Loop, atan, clamp, cos, dot, exp, float, int, interleavedGradientNoise, max, mix, pow, renderGroup, screenCoordinate, sin, smoothstep, sqrt, texture, texture3D, uniform, uv, vec2, vec3, vec4 } from 'three/tsl'
import type { Env } from '../core/env'
import { clamp as cl, smooth } from '../core/geo'
const U = ((v: any) => (uniform(v) as any).setGroup(renderGroup)) as unknown as typeof uniform
/** The pattern repeats after this many metres. */
export const FIELD = 10400
/** Middle of the lit towers of Knowledge City, Raidurg and Mindspace, in world metres. guess: by eye from the map. */
export const CITY = { x: -450, z: 150 }
/** Lobes: repeats per field; how much the lumps count; how strongly lobes gather in groups; mean loss at the rim, for the shadows. guess: by eye, there is no measured sky. */
const LOBE = 2, LUMP = 0.3, GROUP = 0.8, BITE = 0.16
const N = 64, RE = 6.36e6, STEPS = 130
export class Clouds {
  data: Uint8Array; noise: Data3DTexture; pan: RenderTarget[]; shade: RenderTarget; /** how far the field has blown; it starts where the start of the ride, the bridge, Inorbit and Mindspace stand in the sun from 9 to 17.15 h */ drift = new Vector2(7400, 6200); wind = new Vector2(9, 4)
  u = { cover: U(0.35), thick: U(0.045), base: U(1200), top: U(2050), eat: U(1), /** height counts so much less than width in the big shapes: 0.35 gives heaps on one flat base, 1 round balls */ flat: U(0.35), /** how fast heaps thin out upwards */ fall: U(1), /** share of sky light left at the cloud base */ floor: U(0.38), /** how fast light from below fades upwards: 1 by day, less at night when the city is the lamp */ side: U(1), /** the tower clusters in the drifting field, and how much brighter clouds are over them */ city: U(new Vector3()), /** 1 / how far one sees clouds, negative */ veil: U(-1 / 16000), at: U(new Vector2()), dir: U(new Vector3(0, 1, 0)), sun: U(new Vector3()), up: U(new Vector3()), down: U(new Vector3()), /** what to undo per panorama: viewer minus drift since it was drawn */ off0: U(new Vector2()), off1: U(new Vector2()), blend: U(1), /** sliding of the shadow map */ slide: U(new Vector2()), /** present light over the light each panorama was drawn in */ tone0: U(new Vector3(1, 1, 1)), tone1: U(new Vector3(1, 1, 1)) }
  private quad: QuadMesh; private shadeQuad: QuadMesh; private from = [new Vector2(), new Vector2()]; private strip = 0; private into = 0; private fading = 1; private shadeDue = true; strips: number; private env: Env; private w: number; private h: number; renders = 0; cycles = 0; private key = [0, 0, 0, 0]; private then = [new Vector3(), new Vector3()]; private now = new Vector3()
  constructor(env: Env, bytes: Uint8Array, level: number) {
    this.env = env; this.data = bytes; const t = this.noise = new Data3DTexture(bytes as any, N, N, N); t.format = RGFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = RepeatWrapping; t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true
    const [w, h] = level >= 3 ? [2560, 640] : level === 2 ? [2048, 512] : level === 1 ? [1536, 384] : [1024, 256]; this.w = w; this.h = h; this.strips = 32
    this.pan = [0, 1].map(i => { const r = new RenderTarget(w, h, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false }); r.texture.name = 'clouds ' + i; r.texture.wrapS = RepeatWrapping; r.texture.wrapT = ClampToEdgeWrapping; return r })
    const s = level >= 2 ? 512 : 256; this.shade = new RenderTarget(s, s, { type: UnsignedByteType, format: RedFormat, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false }); this.shade.texture.wrapS = this.shade.texture.wrapT = RepeatWrapping; this.shade.texture.name = 'cloud shadow'
    const m = new NodeMaterial(); m.name = 'clouds'; m.blending = NoBlending; m.depthTest = m.depthWrite = false; m.fragmentNode = this.march(); this.quad = new QuadMesh(m); this.quad.name = 'clouds'
    const k = new NodeMaterial(); k.name = 'cloud shadow'; k.blending = NoBlending; k.depthTest = k.depthWrite = false; k.fragmentNode = this.shadeNode(); this.shadeQuad = new QuadMesh(k); this.shadeQuad.name = 'cloud shadow'
  }
  /**
   * Cloud matter 0..1 at a point: xz in the drifting field, y metres above the ground. `at()` below is the same sum in plain numbers, without the fine part.
   * Two reads; two more only where there is cloud. Call inside Fn().
   */
  private density = (p: any, fine: boolean, more: any = 0): any => {
    const u = this.u, n = (q: any) => (texture3D(this.noise, q) as any).level(0), h = clamp(p.y.sub(u.base).div(u.top.sub(u.base)), 0, 1).toVar(), wide = n(vec3(p.x.div(FIELD).add(0.37), 0.13, p.z.div(FIELD).add(0.71))).r
    // One read gives the lobes (r) and the lumps on them (g). The wide noise gathers them into groups and makes the middle of a group large and its edge small.
    const s = n(p.div(FIELD / LOBE).mul(vec3(1, u.flat, 1)).add(vec3(0, 0.2, 0))).toVar(), d = s.r.add(s.g.sub(0.5).mul(LUMP)).add(wide.sub(0.5).mul(GROUP)).add(u.cover).add(more).sub(1).sub(pow(h, 1.5).mul(u.fall)).toVar()
    const foot = smoothstep(0, 0.05, h).mul(smoothstep(1, 0.85, h))
    if (!fine) return clamp(d.sub(u.eat.mul(BITE)).mul(foot).mul(3.5), 0, 1)
    const out = float(0).toVar()
    If(d.greaterThan(0), () => {
      // Finest lumps 22 m: a pixel of the panorama is 14 m wide at 4 km, smaller ones only made the rims ragged. The base is eaten least, so it stays flat.
      const g = n(p.div(FIELD / 11)).g, g2 = n(p.div(FIELD / 29)).g, bite = float(1).sub(s.g.mul(0.4).add(g.mul(0.4)).add(g2.mul(0.2)))
      out.assign(clamp(d.sub(bite.mul(u.eat).mul(h.mul(0.6).add(0.4)).mul(clamp(float(1).sub(d.mul(1.2)), 0.25, 1))).mul(foot).mul(5), 0, 1))
    })
    return out
  }
  private march() {
    const u = this.u
    return Fn(() => {
      const q = uv() as any, y = max(q.y.mul(q.y), 0.0012).toVar(), a = q.x.sub(0.5).mul(6.2831853), xz = sqrt(max(float(1).sub(y.mul(y)), 0)), d = vec3(cos(a).mul(xz), y, sin(a).mul(xz)).toVar(), hit = (h: any) => { const b = y.mul(RE); return sqrt(b.mul(b).add(h.mul(2 * RE)).add(h.mul(h))).sub(b) }
      const t0 = hit(u.base).toVar(), t1 = hit(u.top).toVar(), L = u.dir as any, c = dot(d, L), hg = (g: number) => { const x = float(1 + g * g).sub(c.mul(2 * g)); return float((1 - g * g) / 12.566).div(x.mul(sqrt(x))) }
      const lobes = [hg(0.8).mul(0.6).add(hg(-0.15).mul(0.4)).toVar(), hg(0.4).mul(0.6).add(hg(-0.1).mul(0.4)).toVar(), float(0.0796)]
      // Long steps through clear air; on touching a cloud go back one and continue in steps a quarter as long.
      const far = t1.sub(t0).min(16000), big = far.div(STEPS * 0.55).toVar(), small = big.mul(0.26).toVar(), t = t0.add(big.mul(interleavedGradientNoise(screenCoordinate.xy))).toVar(), close = float(0).toVar(), T = float(1).toVar(), sum = vec3(0).toVar(), seen = float(0).toVar(), dist = float(0).toVar()
      If(t0.lessThan(75000), () => {
        Loop({ start: int(0), end: int(STEPS), type: 'int', condition: '<' }, () => {
          If(t.greaterThan(t0.add(far)), () => { Break() })
          const p = vec3(d.x.mul(t).add((u.at as any).x), t.mul(y).add(t.mul(t).mul(xz.mul(xz)).div(2 * RE)), d.z.mul(t).add((u.at as any).y)).toVar(), more = float(0).toVar()
          // Seen from afar the pattern would line up in rows, since it repeats. Past 3 km, where no shadow has to match, push it
          // about by the same noise read once at an angle and a size that never fall in step with it, and thin it a little.
          If(t.greaterThan(3000), () => { const far = smoothstep(3000, 9000, t), w = (texture3D(this.noise, vec3(p.x.mul(0.8).add(p.z.mul(0.6)).div(FIELD * 2.618), 0.31, p.z.mul(0.8).sub(p.x.mul(0.6)).div(FIELD * 2.618))) as any).level(0).toVar(); p.x.addAssign(w.r.sub(0.5).mul(far).mul(4000)); p.z.addAssign(w.g.sub(0.5).mul(far).mul(3000)); more.assign(w.r.sub(w.g).mul(0.3).sub(0.05).mul(far)) })
          const r = this.density(p, true, more).toVar()
          If(r.greaterThan(0.004), () => {
            If(close.lessThanEqual(0), () => { t.subAssign(big.sub(small)); close.assign(9) }).Else(() => {
              const od = float(0).toVar(), h = clamp(p.y.sub(u.base).div(u.top.sub(u.base)), 0, 1).toVar()
              for (const [s, w] of [[35, 70], [130, 120], [310, 240], [700, 540]] as const) od.addAssign(this.density(p.add(L.mul(s)), s < 200, more).mul(w))
              od.mulAssign(u.thick)
              // Light bounced many times inside a cloud: three passes, each dimmed less and spread wider (Wrenninge 2013).
              const lit = exp(od.negate()).mul(lobes[0]).add(exp(od.mul(-0.36)).mul(lobes[1]).mul(0.62)).add(exp(od.mul(-0.11)).mul(lobes[2]).mul(0.58)).mul(12.566 * 0.30)
              const S = (u.sun as any).mul(lit).add((u.up as any).mul(mix(u.floor, float(1), h))).add((u.down as any).mul(float(1).sub(h.mul(u.side)).mul(0.6)).mul(exp((dot as any)(p.xz.sub((u.city as any).xy), p.xz.sub((u.city as any).xy)).mul(-1 / 2400 ** 2)).mul((u.city as any).z).add(1))), k = exp(r.mul(u.thick).mul(small).negate()), w = T.mul(float(1).sub(k)).toVar()
              sum.addAssign(S.mul(w)); dist.addAssign(t.mul(w)); seen.addAssign(w); T.mulAssign(k); If(T.lessThan(0.02), () => { Break() }); close.assign(9); t.addAssign(small)
            })
          }).Else(() => { close.subAssign(1); t.addAssign(close.greaterThan(0).select(small, big)) })
        })
      })
      // Far clouds sink into the haze: both their light and their cover thin out, so the sky behind shows its own colour.
      const veil = exp(dist.div(max(seen, 1e-4)).mul(u.veil)); return (vec4 as any)(sum.mul(veil), float(1).sub(T).mul(veil))
    })()
  }
  private shadeNode() {
    const u = this.u
    return Fn(() => {
      const q = uv() as any, L = u.dir as any, od = float(0).toVar(), k = L.xz.div(max(L.y, 0.12)), n = 9
      Loop({ start: int(0), end: int(n), type: 'int', condition: '<' }, ({ i }: any) => { const y = mix(u.base, u.top, float(i).add(0.5).div(n)); od.addAssign(this.density(vec3(q.x.mul(FIELD).add(k.x.mul(y)), y, q.y.mul(FIELD).add(k.y.mul(y))), false)) })
      const len = (u.top as any).sub(u.base).div(n).div(max(L.y, 0.25)); return (vec4 as any)(exp(od.mul(len).mul(u.thick).mul(-0.3)).mul(0.9).add(0.1), 0, 0, 1)
    })()
  }
  private n3(x: number, y: number, z: number, ch = 0) { const D = this.data, f = (v: number) => { v = (v - Math.floor(v)) * N - 0.5; return v < 0 ? v + N : v }; x = f(x); y = f(y); z = f(z); const i = x | 0, j = y | 0, k = z | 0, a = x - i, b = y - j, c = z - k, i1 = (i + 1) % N, j1 = (j + 1) % N, k1 = (k + 1) % N, g = (p: number, q: number, r: number) => D[((r * N + q) * N + p) * 2 + ch]
    return (((g(i, j, k) * (1 - a) + g(i1, j, k) * a) * (1 - b) + (g(i, j1, k) * (1 - a) + g(i1, j1, k) * a) * b) * (1 - c) + ((g(i, j, k1) * (1 - a) + g(i1, j, k1) * a) * (1 - b) + (g(i, j1, k1) * (1 - a) + g(i1, j1, k1) * a) * b) * c) / 255 }
  /** Share of direct light that reaches a place on the ground, the same sum as the shadow map. */
  light(x: number, z: number) {
    const u = this.u, L = u.dir.value, y0 = u.base.value, y1 = u.top.value, n = 9, ky = Math.max(L.y, 0.12); let od = 0; x -= this.drift.x; z -= this.drift.y
    for (let i = 0; i < n; i++) { const h = (i + 0.5) / n, y = y0 + (y1 - y0) * h, X = x + L.x / ky * y, Z = z + L.z / ky * y, need = 1 - (u.cover.value + (this.n3(X / FIELD + 0.37, 0.13, Z / FIELD + 0.71) - 0.5) * GROUP), k = LOBE / FIELD, qx = X * k, qy = y * k * u.flat.value + 0.2, qz = Z * k, d = this.n3(qx, qy, qz) + (this.n3(qx, qy, qz, 1) - 0.5) * LUMP - need - Math.pow(h, 1.5) * u.fall.value; od += cl((d - u.eat.value * BITE) * smooth(0, 0.05, h) * smooth(1, 0.85, h) * 3.5, 0, 1) }
    return Math.exp(-od * (y1 - y0) / n / Math.max(L.y, 0.25) * u.thick.value * 0.3) * 0.9 + 0.1
  }
  /** Reads the panoramas for a view direction (y up, unit length). rgb = light from cloud, a = how much sky it hides. */
  sample(d: any): any {
    const u = this.u, one = (t: any, off: any, tone: any) => {
      // Slide the point on the cloud base by the drift since the picture was taken, then look that way.
      const y = max(d.y, 0.0012), r = float(RE), b = y.mul(r), h = float(1500), s = sqrt(b.mul(b).add(h.mul(2 * RE))).sub(b), p = d.xz.mul(s).add(off), len = sqrt(dot(p, p)), yy = h.sub(len.mul(len).div(2 * RE)), v = yy.div(sqrt(len.mul(len).add(yy.mul(yy)))) // sin of the elevation
      return (texture(t, vec2(atan(p.y, p.x).div(6.2831853).add(0.5), sqrt(max(v, 0)).clamp(0.002, 0.998))) as any).level(0).mul(vec4(tone, 1))
    }
    return mix(one(this.pan[0].texture, u.off0, u.tone0), one(this.pan[1].texture, u.off1, u.tone1), u.blend)
  }
  /** Light left after the clouds, for a point in the world. One texture read. */
  shadow(pos: any): any { const u = this.u, L = u.dir as any; return (texture(this.shade.texture, pos.xz.add(u.slide).sub(L.xz.div(max(L.y, 0.12)).mul(pos.y)).div(FIELD)) as any).level(0).r }
  /** Mean light on a cloud just now, for keeping a panorama in tune between two drawings. */
  private lightNow(out: Vector3) { const e = this.env, h = e.u.high.value, d = e.air.dome, n = 0.32 * (1 - 0.88 * e.night), m = 1.3 * (1 - 0.6 * e.night); return out.set(h.r * n + d[0] * m + 0.002, h.g * n + d[1] * m + 0.002, h.b * n + d[2] * m + 0.002) }
  private weather() {
    const e = this.env, u = this.u, a = e.air, storm = smooth(0.25, 0.9, e.rain), c = cl(e.cloudNow, 0, 1)
    // Up to about 0.5 loose heaps with gaps of blue: 0.35, the game's own value, puts 5 % (noon) to 14 % (17.15 h) of the ground in shade, 0.12 (Clear) 4 %; from there on they close into a deck. guess: amounts
    const deck = smooth(0.5, 0.8, c), L = (a: number, b: number) => a + (b - a) * deck
    u.flat.value = L(0.35, 0.75); u.fall.value = L(1, 0.6); u.cover.value = c < 0.02 ? -1 : L(0.13 + 0.6 * c, 0.11 + 0.63 * c * c + storm * 0.2); u.base.value = 1200 - 400 * storm; u.top.value = L(2050, 2100 + 900 * c + 900 * storm); u.thick.value = L(0.05, 0.034 + 0.03 * storm + 0.012 * c); u.veil.value = -1 / (11000 - 5000 * e.u.mist.value); u.eat.value = L(1, 0.55 - 0.35 * smooth(0.55, 1, c)); u.floor.value = 0.28 - 0.14 * Math.max(storm, smooth(0.7, 1, c)); u.dir.value.copy(e.lightDir)
    const h = e.u.high.value, n = e.night, S = e.u.ground.value, G = 1 / Math.PI; u.sun.value.set(h.r, h.g, h.b).multiplyScalar((1 - 0.25 * storm) * (1 - 0.88 * n)); u.thick.value *= 1 - 0.5 * n; u.side.value = 1 - 0.6 * n; u.city.value.set(CITY.x - this.drift.x, CITY.z - this.drift.y, 0.7 * n)
    const d = 6.2 * G * (1 - 0.35 * storm) * (1 - 0.6 * n); u.up.value.set(a.dome[0] * d, a.dome[1] * d, a.dome[2] * d); u.down.value.set(S.r * 0.2 * G + 0.060 * n, S.g * 0.18 * G + 0.0545 * n, S.b * 0.15 * G + 0.049 * n)
  }
  private paint(r: WebGPURenderer, quad: QuadMesh, t: RenderTarget, x: number, w: number) {
    const was = r.getRenderTarget(), clear = r.autoClear; r.autoClear = false; t.scissorTest = true; t.scissor.set(x, 0, w, t.height); r.setRenderTarget(t); quad.render(r as any); r.setRenderTarget(was); r.autoClear = clear; this.renders++
  }
  /** One small piece of work. `rush` finishes a whole new sky now (after a jump in time or place). */
  step(r: WebGPURenderer, dt: number, x: number, z: number, rush: boolean, every: number, frame: number) {
    const e = this.env, u = this.u; this.wind.set(e.wind.x * 4.5 + 1.5, e.wind.y * 4.5 + 1); this.drift.addScaledVector(this.wind, dt); if (this.drift.lengthSq() > 1e9) this.drift.set(this.drift.x % FIELD, this.drift.y % FIELD)
    const ax = x - this.drift.x, az = z - this.drift.y, k = this.key, moved = !this.cycles || Math.hypot(ax - this.from[this.into ^ 1].x, az - this.from[this.into ^ 1].y) > 900
    if (rush || moved) { this.weather(); this.keep(k); for (const i of [0, 1]) { this.from[i].set(ax, az); this.lightNow(this.then[i]) } u.at.value.set(ax, az); this.paint(r, this.quad, this.pan[0], 0, this.w); this.paint(r, this.quad, this.pan[1], 0, this.w); this.paint(r, this.shadeQuad, this.shade, 0, this.shade.width); this.fading = 1; this.into = 0; this.strip = 0; this.cycles++ }
    else if (this.fading < 1) { this.fading = Math.min(1, this.fading + dt / (e.skipping ? 0.5 : 2.5)); if (this.fading >= 1) this.into ^= 1 }
    else if (frame % every === 0) {
      if (this.strip === 0) { this.weather(); this.keep(k); this.from[this.into].set(ax, az); this.lightNow(this.then[this.into]); u.at.value.set(ax, az); this.shadeDue = true }
      const w = this.w / this.strips, m = Math.min(e.skipping ? 2 : 1, this.strips - this.strip); this.paint(r, this.quad, this.pan[this.into], this.strip * w, w * m); this.strip += m; if (this.strip === this.strips) { this.strip = 0; this.fading = 0; this.cycles++ }
    } else if (this.shadeDue) { this.shadeDue = false; this.paint(r, this.shadeQuad, this.shade, 0, this.shade.width) }
    // `into` is the panorama being drawn; the other one is on show until the new one is whole.
    u.blend.value = this.fading < 1 ? (this.into ? this.fading : 1 - this.fading) : this.into ^ 1
    const l = this.lightNow(this.now); for (const i of [0, 1]) { const a = this.then[i], t = i ? u.tone1.value : u.tone0.value; t.set(l.x / a.x, l.y / a.y, l.z / a.z).clampScalar(0, 3) }
    u.off0.value.set(ax - this.from[0].x, az - this.from[0].y); u.off1.value.set(ax - this.from[1].x, az - this.from[1].y); u.slide.value.set(-this.drift.x, -this.drift.y)
  }
  private keep(k: number[]) { const e = this.env; k[0] = e.sunDir.y; k[1] = e.cloudNow; k[2] = e.rain; k[3] = e.night }
  /** How far the shown clouds are from the present light and weather. */
  stale() { const e = this.env, k = this.key; return Math.abs(e.sunDir.y - k[0]) * 6 + Math.abs(e.cloudNow - k[1]) * 3 + Math.abs(e.rain - k[2]) * 2 + Math.abs(e.night - k[3]) * 3 }
  dispose() { for (const p of this.pan) p.dispose(); this.shade.dispose(); this.noise.dispose() }
}
