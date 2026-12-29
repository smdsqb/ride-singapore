// Light on the ground. three.js lights a standard material with a table for energy between rough facets and two reads of the blurred sky; dry ground shows neither.
// Here: the same sun (GGX, Schlick), the same sky by direction and roughness, but rough surfaces take their faint sky gloss from the light they already read.
// Measured pairs in docs/research/ground-render.md. Same idea as CityLight in core/mats.ts.
import { LightingModel, MeshStandardNodeMaterial } from 'three/webgpu'
import { If, cameraPosition, clamp, dot, exp2, float, isolate, length, max, min, mix, normalize, pmremTexture, pow, reflect, smoothstep, vec2, vec3, vec4 } from 'three/tsl'
type N = any
const T = (n: any): N => n
/** What the light needs, all in world space. `eye` points to the camera. */
export interface GroundSurf { col: N; nor: N; rou: N; ao: N; met: N; eye: N; /** wet ground: how much of what stands behind shows, the map of the city (core/reflect.ts) and the point */ mir?: N; city?: N; at?: N; /** without that map: share of a mirrored ray that ends at trees, cars and houses instead of the sky */ wall?: (at: N, dir: N, rough: N) => N }
class GroundLight extends (LightingModel as any) {
  s: GroundSurf; sunDir: N; sky: (dir: N, rough: N) => N; off: Set<string>
  constructor(s: GroundSurf, sunDir: N, sky: (dir: N, rough: N) => N, off: Set<string>) { super(); this.s = s; this.sunDir = sunDir; this.sky = sky; this.off = off }
  direct({ lightColor, reflectedLight }: N) {
    const s = this.s, L = T(this.sunDir), nl = T(dot(s.nor, L)).toVar(); if (this.off.has('nosun')) return
    // Both sums must exist before the branch: three.js sets a sum to zero where it is first used, and what was first used inside a branch is set to zero again behind it.
    reflectedLight.directDiffuse.addAssign(vec3(0)); reflectedLight.directSpecular.addAssign(vec3(0))
    // What faces away from the sun never asks the shadow maps.
    If(nl.greaterThan(0), () => {
      const E = T(vec3(lightColor)).mul(nl).toVar(), h = T(normalize(L.add(s.eye))), nh = clamp(dot(s.nor, h), 0, 1), lh = T(clamp(dot(L, h), 0, 1)), a = T(max(s.rou.mul(s.rou), 0.002)), a2 = a.mul(a), d = T(nh).mul(nh).mul(a2.sub(1)).add(1), V = T(float(0.25)).div(lh.mul(lh).mul(a.add(0.5)).add(0.0001).max(0.05))
      const f0 = T(mix(vec3(0.04), s.col, s.met)), F = f0.add(f0.oneMinus().mul(pow(lh.oneMinus(), 5)))
      reflectedLight.directDiffuse.addAssign(E.mul(s.col).mul(s.met.oneMinus()).mul(1 / Math.PI)); reflectedLight.directSpecular.addAssign(E.mul(F).mul(min(a2.div(d.mul(d).mul(Math.PI)).mul(V), 24)))
    })
  }
  indirect(b: N) {
    const s = this.s, r = b.context.reflectedLight, irr = T(this.off.has('noirr') ? vec3(0.4) : this.sky(s.nor, float(1))).toVar(), nv = T(clamp(dot(s.nor, s.eye), 0, 1)).toVar()
    // Share of the sky's light that a surface of this roughness throws towards the eye (Lazarov 2013 / Karis 2014, instead of a table).
    const q = T(s.rou).mul(vec4(-1, -0.0275, -0.572, 0.022)).add(vec4(1, 0.0425, 1.04, -0.04)).toVar(), k = T(min)(q.x.mul(q.x), T(exp2)(nv.mul(-9.28))).mul(q.x).add(q.y), ab = T(vec2(-1.04, 1.04)).mul(k).add(q.zw).toVar(), f0 = T(mix(vec3(0.04), s.col, s.met)), share = f0.mul(ab.x).add(max(ab.y, 0)).toVar()
    const rad = T(vec3(irr)).toVar(), sharp = T(smoothstep(0.75, 0.62, s.rou)).toVar()
    if (!this.off.has('norad')) If(sharp.greaterThan(0.001), () => { const R = T(reflect(T(s.eye).negate(), s.nor)), p = T(s.rou).mul(s.rou).mul(s.rou).mul(s.rou), to = T(normalize(T(mix(R, s.nor, p)))); rad.assign(mix(irr, T(this.sky(to, s.rou)), sharp)) })
    // Wet: trees and houses stand in front of the mirrored sky. Without them a wet road is one grey sheet; with them it is dark, and only the gaps shine, drawn out towards the eye.
    if (s.mir) If(s.mir.greaterThan(0.02), () => {
      const R = T(reflect(T(s.eye).negate(), T(normalize(vec3(s.nor.x.mul(0.35), 1, s.nor.z.mul(0.35)))))).toVar(), up = T(normalize(vec3(R.x, max(R.y, 0.02), R.z))).toVar(), sky = T(rad).toVar(), light = T(irr).toVar(), far = T(length(T(cameraPosition).sub(s.at))).toVar()
if (s.city) { const b = T(s.city.trace({ p: s.at, r: up, lift: float(1), dist: far, above: float(0.1), sky, land: sky, irr: light, blur: s.rou.mul(s.rou).mul(0.5), steps: 6, plain: true })).toVar(); rad.assign(mix(sky, b.rgb, b.w.mul(s.city.on).mul(s.mir))) }
      else if (s.wall) rad.assign(mix(sky, light.mul(vec3(0.2, 0.21, 0.17)) /* guess: leaves, walls and cars in shade throw back a fifth */, T(s.wall(s.at, up, s.rou)).mul(s.mir))); void far
    })
    r.indirectDiffuse.addAssign(irr.mul(s.col).mul(s.met.oneMinus()).mul(share.oneMinus()).mul(s.ao)); r.indirectSpecular.addAssign(rad.mul(share).mul(s.ao))
  }
}
/** Standard material with that light. Its colour node must fill the variables of `surf`. */
export class GroundMaterial extends MeshStandardNodeMaterial {
  private surf: GroundSurf; private sunDir: N; private off: Set<string>
  constructor(surf: GroundSurf, sunDir: N, off: Set<string>) { super(); this.surf = surf; this.sunDir = sunDir; this.off = off }
  customProgramCacheKey() { return super.customProgramCacheKey() + 'ground' + (this.surf.mir ? 'mir' : '') + [...this.off].join() }
  setupEnvironment() { return null as N }
  setupVariants() { /* roughness, metalness and gloss live in `surf` */ }
  setupLightingModel(b?: N) {
    let e = b?.environmentNode; if (e?.isTextureNode) e = pmremTexture(e.value)
    const sky = (dir: N, rough: N) => e ? T(isolate(e.context({ getUV: () => dir, getTextureLevel: () => rough }))).rgb : vec3(0)
    return new GroundLight(this.surf, this.sunDir, sky, this.off) as N
  }
}
