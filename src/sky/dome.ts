// The look of the sky for any direction, as shader nodes: air, sun, clouds, moon, stars, rainbow. The visible dome, the
// ambient light and the haze all read these, so they always agree.
import { ClampToEdgeWrapping, Color, DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat, Vector3 } from 'three/webgpu'
import { Fn, If, atan, clamp, cross, dot, exp, float, floor, fract, max, mix, normalize, output, positionWorld, cameraPosition, pow, renderGroup, sin, smoothstep, sqrt, texture, texture3D, time, uniform, vec2, vec3, vec4 } from 'three/tsl'
import type { Env } from '../core/env'
import { LIGHT } from '../core/env'
import { smooth } from '../core/geo'
import { AZ, DUSK, EL } from './atmo'
import type { Clouds } from './clouds'
const lobe = (c: any, g: number): any => { const x = float(1 + g * g).sub(c.mul(2 * g)).max(1e-4); return float((1 - g * g) / 12.566371).div(x.mul(sqrt(x))) }
export const dustPhase = (c: any): any => lobe(c, 0.8).mul(0.62).add(lobe(c, 0.2).mul(0.38))
export class Air {
  /** left half: air and many bounces; right half: dust, to be multiplied by its phase function */ tex: DataTexture; private half: Uint16Array; private env: Env; rainbow = uniform(0).setGroup(renderGroup); /** which way the tower clusters lie (x, z) and how much brighter the night sky is there */ city = (uniform(new Vector3()) as any).setGroup(renderGroup); /** strength of the high thin cloud */ thin = uniform(0.4).setGroup(renderGroup); /** how much bluer the sky is overhead than the air tables have it */ blue = uniform(0).setGroup(renderGroup); /** share of the sky's colour in street light, see `tint` */ warm = uniform(0.46).setGroup(renderGroup)
  constructor(env: Env) { this.env = env; this.half = new Uint16Array(AZ * 2 * EL * 4); const t = this.tex = new DataTexture(this.half, AZ * 2, EL, RGBAFormat, HalfFloatType); t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.generateMipmaps = false; t.name = 'air' }
  /** Copies the present air into the texture; about 0.1 ms, only when the light has changed. */
  upload() {
    // Night sky over the city, from five open photos among and above these towers (docs/research/look.md): dark violet grey, never orange,
    // sRGB 36/36/42 high up, 53/52/59 at 9 degrees, 78/77/84 at 2 degrees. It takes over from the air model as the sun goes down.
    const e = this.env, U = e.u, alt = Math.asin(e.sunDir.y) * 57.2958, dark = smooth(-3, -10, alt), on = e.dusk ? Math.max(dark, smooth(DUSK.city[0]!, DUSK.city[1]!, alt)) : dark, low = 0.8 + 0.6 * U.mist.value, glow = (y: number, c: number) => (NIGHT.high[c]! + NIGHT.low[c]! * Math.exp(-NIGHT.fall * y) * low) / LIGHT
    if (on > 0) { const w = C.setRGB(glow(0.02, 0), glow(0.02, 1), glow(0.02, 2)).multiplyScalar(LIGHT); for (const c of [U.hazeAway.value, U.hazeSun.value, e.hazeColor]) c.lerp(w, dark).add(D.copy(w).multiplyScalar(on - dark)); U.hazeGlow.value.multiplyScalar(1 - dark) }
    const s = this.env.air.sky, h = this.half, f = DataUtils.toHalfFloat, over = Math.min(1, Math.max(0, (this.env.cloud - 0.62) / 0.36)) * 0.96
    for (let i = 0, q = 0; i < EL; i++) for (let j = 0; j < AZ; j++, q += 6) {
      const a = (i * AZ * 2 + j) * 4, b = a + AZ * 4, g = (s[q] + s[q + 1] + s[q + 2]) / 3 * 0.9 * over, k = 1 - over, y = (i / (EL - 1)) ** 2, m = (v: number, c: number) => v * (1 - dark) + glow(y, c) * on, kd = k * (1 - dark)
      h[a] = f(m(s[q] * k + g * 0.98, 0) * LIGHT); h[a + 1] = f(m(s[q + 1] * k + g, 1) * LIGHT); h[a + 2] = f(m(s[q + 2] * k + g * 1.02, 2) * LIGHT); h[a + 3] = 15360; h[b] = f(s[q + 3] * kd * LIGHT); h[b + 1] = f(s[q + 4] * kd * LIGHT); h[b + 2] = f(s[q + 5] * kd * LIGHT); h[b + 3] = 15360
    }
    this.tex.needsUpdate = true
  }
  /** Colour of endless haze in a direction: what far things fade into, and the lowest part of the sky. */
  haze(d: any): any {
    const u = this.env.u, s = u.sunDir as any, h = sqrt(max(d.x.mul(d.x).add(d.z.mul(d.z)), 1e-5)), k = sqrt(max(s.x.mul(s.x).add(s.z.mul(s.z)), 1e-4)), c = d.x.mul(s.x).add(d.z.mul(s.z)).div(h.mul(k)), x = c.mul(0.5).add(0.5)
    return mix(u.hazeAway as any, u.hazeSun as any, x.mul(x)).add((u.hazeGlow as any).mul(dustPhase(dot(d, s))))
  }
  /** Air without clouds. */
  clear(d: any): any {
    const s = this.env.u.sunDir as any, h = sqrt(max(d.x.mul(d.x).add(d.z.mul(d.z)), 1e-5)), k = sqrt(max(s.x.mul(s.x).add(s.z.mul(s.z)), 1e-4)), c = clamp(d.x.mul(s.x).add(d.z.mul(s.z)).div(h.mul(k)), -1, 1)
    const u = float(0.5).sub(c.mul(0.5)).mul(AZ - 1).add(0.5).div(AZ * 2), v = sqrt(max(d.y, 0)).mul(EL - 1).add(0.5).div(EL)
    const a = (texture(this.tex, vec2(u, v)) as any).level(0).rgb, b = (texture(this.tex, vec2(u.add(0.5), v)) as any).level(0).rgb
    return mix(this.haze(d), (a as any).add((b as any).mul(dustPhase(dot(d, s)))), smoothstep(0.004, 0.075, d.y))
  }
  /** Everything above the horizon. `eye` adds what should not light the city: the sun's own disc, stars. */
  dome(dir: any, clouds: Clouds | null): any { return Fn(() => this.sky(dir.toVar(), clouds, true))() }
  /** Call inside Fn(). */
  sky(d: any, clouds: Clouds | null, eye: boolean): any {
    const u = this.env.u, s = u.sunDir as any, cs = dot(d, s), col = this.clear(d).toVar(), left = float(1).toVar(), cover = vec4(0).toVar()
    if (clouds) { cover.assign(clouds.sample(d)); left.assign(cover.a.oneMinus()) }
    // The tables are fitted to the sky up to some 25 degrees, which is what photos show. Above that it goes on getting bluer; seen by the eye only, so the light on the street stays as measured. guess: amounts
    if (eye) col.mulAssign(vec3(1).sub(vec3(0.42, 0.24, 0.06).mul(smoothstep(0.3, 0.95, d.y).mul(this.blue as any))))
    const c = this.city, to = max(d.x.mul(c.x).add(d.z.mul(c.y)), 0); col.mulAssign(to.mul(to).mul(c.z).mul(exp(max(d.y, 0).mul(-5))).add(1)); const plain = col.toVar()
    if (eye) {
      If(u.night.greaterThan(0.02), () => {
        // One star per cell of a grid laid on the six sides of a cube; the city's own light drowns all but some sixty in the whole sky, none of them low.
        const a = d.abs(), top = max(a.x, max(a.y, a.z)), side = a.y.greaterThanEqual(top).select(vec3(d.x, d.z, 1), a.x.greaterThanEqual(top).select(vec3(d.z, d.y, 2), vec3(d.x, d.y, 3))), g = side.xy.div(top).mul(34), cell = floor(g), f = fract(g), r = (k: number) => fract(sin(dot(vec3(cell, side.z.add(d.y.sign().mul(7))), vec3(127.1, 311.7, 74.7)).add(k)).mul(43758.5453))
        const at = vec2(r(1), r(2)).mul(0.86).add(0.07), q = f.sub(at), size = smoothstep(0.9935, 0.99351, r(3)).mul(smoothstep(0.9935, 1, r(3)).mul(0.65).add(0.35)), tw = sin(time.mul(r(4).mul(5).add(2)).add(r(5).mul(40))).mul(0.25).add(0.85)
        col.addAssign(mix(vec3(1, 0.86, 0.7), vec3(0.75, 0.86, 1), r(6)).mul(exp(dot(q, q).mul(-950))).mul(size.mul(1.15)).mul(tw).mul(smoothstep(0.42, 0.75, d.y)).mul(smoothstep(0.55, 1, u.night)).mul(smoothstep(0.9, 0.55, u.cloud)))
        // The moon, one day past full: grey seas, a soft edge, a small glow.
        const m = u.moonDir as any, cm = dot(d, m), R = 0.0062, tx = normalize(cross(vec3(0, 1, 0), m)), ty = cross(m, tx), p = vec2(dot(d, tx), dot(d, ty)).div(R), rr = dot(p, p), seas = clouds ? (texture3D(clouds.noise, vec3(p.mul(0.11).add(0.3), 0.4)) as any).level(0).r : float(0.5), face = smoothstep(1, 0.93, rr).mul(cm.greaterThan(0).select(1, 0)).mul(smoothstep(-1.5, -0.6, p.x.add(rr.mul(0.1))))
        const veil = exp(float(-0.10).div(max(m.y, 0.02))), tint = mix(vec3(1, 0.55, 0.28), vec3(1, 0.97, 0.9), smoothstep(0.03, 0.35, m.y)); col.addAssign(tint.mul(veil).mul(u.night).mul(face.mul(seas.mul(-0.5).add(1.15)).mul(1.5).add(pow(max(cm, 0), float(1800)).mul(0.10)).add(pow(max(cm, 0), float(90)).mul(0.016))))
      })
      const edge = cs.oneMinus().mul(1e5); col.addAssign((u.disc as any).mul(smoothstep(1.75, 1.05, edge)).mul(26).mul(smoothstep(-0.006, 0.004, d.y)))
      // Rainbow: a bright red-to-blue ring 42 degrees round the point opposite the sun, a faint reversed one at 51.
      If(this.rainbow.greaterThan(0.01), () => { const w = clamp(cs.negate(), -1, 1), x = w.sub(0.7431).div(0.0235), y = float(0.629).sub(w).div(0.044), band = (t: any) => vec3(exp(t.sub(0.12).mul(4).pow(2).negate()), exp(t.sub(0.5).mul(4).pow(2).negate()), exp(t.sub(0.85).mul(4).pow(2).negate())); col.addAssign(band(x).add(band(y).mul(0.3)).add(smoothstep(0.766, 0.80, w).mul(0.10)).mul(this.rainbow).mul(0.16).mul(smoothstep(0, 0.1, d.y))) })
    }
    if (clouds) {
      // High thin cloud, 2 reads: one says where the patches are and bends the threads, one draws the threads, long and narrow, drifting along their length.
      const p = d.xz.div(d.y.add(0.12)), n2 = (texture3D(clouds.noise, vec3(p.mul(0.13).add(vec2(0.2, 0.55)), 0.8)) as any).level(0).toVar(), along = p.x.mul(0.86).add(p.y.mul(0.5)), across = p.y.mul(0.86).sub(p.x.mul(0.5)).add(n2.r.sub(0.5).mul(0.5)), n = (texture3D(clouds.noise, vec3(along.mul(0.09).add(time.mul(0.00022)), across.mul(0.55).add(along.mul(0.05)), 0.37)) as any).level(0).toVar()
      const w = smoothstep(0.42, 0.85, n2.r.mul(0.7).add(n2.g.mul(0.3))).mul(smoothstep(0.2, 1, n.g.mul(0.6).add(n.r.mul(0.4)))).mul(this.thin).mul(smoothstep(0.03, 0.3, d.y)).mul((u.night as any).mul(-0.5).add(1)).toVar()
      const lit = (u.high as any).mul(dustPhase(cs).mul(0.9).add(0.13)).mul((u.night as any).mul(-0.85).add(1)); col.assign(mix(col, lit.add(col.mul((u.night as any).mul(0.9).add(0.25))), w))
      const spark = u.flash as any; // At night the city lights clouds from below: a little brighter than the glow behind them, never a dark patch. Beside the moon they keep their own light.
      // Until the sun is some 7 degrees down the west still glows behind them and they stand dark against it.
      const own = mix(cover.rgb, plain.mul(cover.a).mul(n2.r.mul(0.35).add(0.18).mul(cover.a).add(1)).add((cover.rgb as any).mul(pow(max(dot(d, u.moonDir as any), 0), float(60)))), smoothstep(-0.182, -0.113, s.y).oneMinus()); col.assign(col.mul(left).add(own))
      // Full overcast is one lit sheet, not a torn one: pale at first, slate under heavy rain.
      const ov = smoothstep(0.62, 0.96, u.cloud).mul(0.8), sheet = (u.hazeAway as any).mul(n2.r.mul(0.5).add(n.r.mul(0.2)).add(0.9)).mul(float(1).sub((u.rain as any).mul(0.35).mul(smoothstep(0, 0.5, d.y)))); col.assign(mix(col, sheet, ov)); col.addAssign(vec3(0.62, 0.70, 1).mul(spark).mul(cover.a.mul(0.7).add(0.1)).mul(exp(d.y.mul(-2))))
    }
    return col
  }
  /** What the ambient light sees: the sky above, sunlit ground below. */
  world(dir: any, clouds: Clouds | null): any { return Fn(() => { const d = dir.toVar(), u = this.env.u, g = (u.ground as any).mul(vec3(0.235, 0.205, 0.165)).div(3.14159).add(vec3(0.074, 0.054, 0.037).mul(u.night)); const c = this.sky(d, clouds, false), l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return mix(g, mix(vec3(l), c, this.warm as any), smoothstep(-0.05, 0.02, d.y)) })() }
  /** Fog for every lit material: blue is dimmed most, and what replaces it is the colour of the haze in that direction. `grey` (trial, ?near=1): near haze keeps no sunset red. */
  fog(grey = false) {
    const u = this.env.u
    return Fn(() => {
      const v = positionWorld.sub(cameraPosition) as any, len = v.length().toVar(), d = v.div(max(len, 0.01)), mid = max(positionWorld.y.add(cameraPosition.y).mul(0.5), 0), thick = exp(mid.div(-90)).mul(0.62).add(0.68)
      // The veil begins to show beyond some 150 m, as in the photos: closer by, a camera's black swallows it (half of it at 60 m). guess: 60
      const seen = this.env.pale ? len.div(len.add(60)) : float(1), od = (u.dim as any).mul(len.mul(thick).mul(seen)).toVar()
      // Dawn mist: a layer a few metres deep over the lake and the low ground beside it, summed exactly along the line of sight, in slow drifting patches.
      If((u.low as any).greaterThan(1e-5), () => {
        const H = 3.2, at = (y: any) => exp(max(y.add(1.6), 0).div(-H)), a = at(cameraPosition.y).toVar(), b = at(positionWorld.y).toVar(), dy = (positionWorld.y as any).sub(cameraPosition.y).toVar(), q = positionWorld.xz as any
        const mean = dy.abs().lessThan(0.4).select(a.add(b).mul(0.5), a.sub(b).mul(H).div(dy).abs()), wisps = sin(q.x.mul(0.013).add(q.y.mul(0.009)).add(time.mul(0.03))).mul(sin(q.y.mul(0.021).sub(q.x.mul(0.006)).sub(time.mul(0.02)))).mul(0.4).add(0.6)
        od.addAssign(vec3(1, 1, 1).mul((u.low as any).mul(mean).mul(len).mul(wisps)))
      })
      const T = exp(od.negate()).toVar(), veil = this.haze(d).toVar()
      // At sunset the horizon is red because its light came through a hundred kilometres of dust. The air in front of a tower is lit by the whole sky and
      // stays grey: in "Sunset at Durgam Cheruvu" the block beside the sun is 84/82/81 where the sky next to it is 144/122/105.
      if (grey) { const far = (T as any).g.oneMinus(), low = smoothstep(0.02, 0.09, (u.sunDir as any).y).oneMinus().mul(0.75); veil.assign(mix(veil, vec3(dot(veil, vec3(0.2126, 0.7152, 0.0722))), low.mul(far.mul(far).oneMinus()))) }
      return vec4((output as any).rgb.mul(T).add(veil.mul(T.oneMinus())), (output as any).a)
    })()
  }
}
/** Glow of the city: far up, added at the horizon, how fast that falls with the sine of the height, and how much brighter it is over the tower clusters. */
export const NIGHT = { high: [0.0195, 0.0184, 0.0207], low: [0.049, 0.0475, 0.054], fall: 8, city: 0.25 }
const C = new Color(), D = new Color()
void atan
