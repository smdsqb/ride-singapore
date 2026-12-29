// What a beating leaves on a person: a nosebleed, a split lip, a cut brow, a black eye, bruises on cheek, arms and neck, drops on the shirt. Painted
// by the pixel shader from the place on the body at rest, so that one number for each person (how badly hurt, 0..1) is all that is stored.
// guess: sizes and colours; it is meant to be seen from a few steps away, not to disgust.
import { Fn, If, abs, dot, float, floor, fract, length, max, mix, select, sin, smoothstep, vec2, vec3 } from 'three/tsl'
import type { MeshInfo, PackData } from './pack'

/** Tip of the nose of a body at rest: height and depth (metres, looking along -z). Worked out once from the skin on the head. */
export function noses(p: PackData): Float32Array {
  const out = new Float32Array(p.meshes.length * 2); p.meshes.forEach((m: MeshInfo, k) => {
    const l = m.lods[0]; let z = 1e9, y = m.height * .92
    for (let v = l.v0; v < l.v0 + l.nv; v++) { const o = v * 6, zone = p.verts[o + 1] >>> 16 & 255, j = p.verts[o + 4] & 255, w = p.verts[o + 5] & 255; if (zone !== 0 || j !== 5 || w < 200) continue; const Z = (p.verts[o + 1] & 0xffff) / 65535 * m.bsize[2] + m.bmin[2], Y = (p.verts[o] >>> 16) / 65535 * m.bsize[1] + m.bmin[1], X = (p.verts[o] & 0xffff) / 65535 * m.bsize[0] + m.bmin[0]; if (Math.abs(X) < .012 && Z < z) { z = Z; y = Y } }
    out[k * 2] = y; out[k * 2 + 1] = z < 1e8 ? z : -.12 }); return out
}
/** less than this shows nothing */
export const HURT = .02
const FRESH = vec3(.21, .006, .006), DRY = vec3(.085, .006, .008)
/** `alb`: colour so far (linear). `w`: x, height over and depth behind the tip of the nose in metres; w.w: how badly hurt. `seed` 0..1: which side, which spots. */
export const wound = (alb: any, w: any, seed: any, skin: any, cloth: any): any => Fn(() => {
  const c: any = alb.toVar(), h: any = w.w
  If(h.greaterThan(HURT), () => {
    const side: any = select(seed.greaterThan(.5), 1, -1), x: any = w.x.toVar(), y: any = w.y.toVar(), z: any = w.z, wob: any = sin(y.mul(310).add(seed.mul(40))).mul(.0014).add(sin(y.mul(120).add(seed.mul(9))).mul(.0018)).toVar(), S = (a: number, b: number): any => smoothstep(a, b, h)
    const hash = (p: any): any => fract(sin(dot(p, vec2(127.1, 311.7)).add(seed.mul(74.7))).mul(43758.5453)), blob = (cx: any, cy: number, rx: number, ry: number): any => smoothstep(1, .15, length(vec2(x.sub(cx).div(rx), y.sub(cy).div(ry))))
    /** a run of blood from y0 down to y1 (y1 < y0), thinner towards its end, with a drop on it */
    const run = (cx: any, y0: number, y1: any, r: number): any => { const u: any = y.sub(y0).div((y1 as any).sub(y0)), d: any = abs(x.sub(cx).sub(wob)), wide: any = mix(r, r * .55, u.clamp(0, 1)); return smoothstep(wide, wide.mul(.55), d).mul(smoothstep(-.04, .02, u)).mul(smoothstep(1.02, .96, u)).max(smoothstep(r * 1.25, r * .6, length(vec2(x.sub(cx).sub(wob), y.sub(y1))))) }
    If(skin, () => {
      const front: any = smoothstep(.10, .07, z).mul(smoothstep(-.02, -.004, z)), face: any = smoothstep(.115, .10, abs(y)).mul(front).toVar()
      // under the skin: swollen red first, then blue and purple
      const mott: any = sin(x.mul(190).add(seed.mul(30))).mul(sin(y.mul(160).add(seed.mul(12)))).mul(.22).add(.72).toVar(), eye: any = blob(side.mul(.032), .030, .032, .023).mul(S(.16, .4)).mul(mott.mul(.4).add(.6)), cheek: any = blob(side.mul(-.044).add(wob.mul(2)), -.008, .036, .029).mul(S(.3, .7)).mul(mott), jaw: any = blob(side.mul(.036), -.052, .026, .02).mul(S(.5, .85)), marks: any = eye.max(cheek.mul(.8)).max(jaw.mul(.7)).mul(face).toVar()
      // arms, neck, legs: patches
      const n: any = sin(x.mul(31).add(seed.mul(50))).mul(sin(y.mul(24).add(seed.mul(31)))).mul(sin(z.mul(35).add(seed.mul(17)))), patch: any = smoothstep(mix(.75, .3, h), mix(.95, .62, h), n).mul(smoothstep(-.11, -.15, y)).mul(.75)
      marks.assign(max(marks, patch)); const tone: any = mix(vec3(.62, .22, .24), vec3(.30, .16, .33), marks); c.assign(mix(c, c.mul(tone), marks.mul(.92)))
      const nose: any = run(side.mul(.0065), -.006, mix(float(-.017), float(-.074), S(.08, .55)), .0042).mul(S(.05, .1)).max(run(side.mul(-.006), -.006, mix(float(-.012), float(-.040), S(.45, .8)), .0034).mul(S(.4, .46)))
      const lip: any = blob(side.mul(-.013), -.029, .010, .0065).max(run(side.mul(-.014), -.031, mix(float(-.036), float(-.066), S(.4, .75)), .003)).mul(S(.26, .34)), brow: any = blob(side.mul(.034), .050, .014, .0034).max(run(side.mul(.043), .049, mix(float(.03), float(-.045), S(.5, .9)), .0034)).mul(S(.46, .54))
      const wet: any = nose.max(lip).max(brow).mul(face); c.assign(mix(c, mix(DRY, FRESH, wet), smoothstep(.15, .5, wet).mul(.94)))
    }).ElseIf(cloth, () => {
      // drops that fell on the chest, more and larger with every blow, nearest to the collar first
      const low: any = smoothstep(mix(-.17, -.52, h), -.10, y).mul(smoothstep(.10, .03, abs(x.sub(side.mul(.012))))).mul(smoothstep(.12, .06, z)).toVar()
      const drops = (size: number, k: number, much: number): any => { const p: any = vec2(x, y).div(size).add(k), i: any = floor(p), f: any = fract(p).sub(.5), r: any = hash(i), at: any = vec2(hash(i.add(17.3)), hash(i.add(41.9))).sub(.5).mul(.3); return smoothstep(0, .05, r.mul(r).mul(.18).add(.035).sub(length(f.sub(at).mul(vec2(1, r.mul(-.35).add(.95)))))).mul(select(hash(i.add(7.7)).lessThan(low.mul(h).mul(much)), 1, 0)) }
      const soak: any = smoothstep(.35, .75, low.mul(S(.55, 1)).mul(sin(x.mul(70).add(seed.mul(20))).mul(sin(y.mul(46).add(seed.mul(8)))).mul(.35).add(.75))), b: any = drops(.037, 0, .6).max(drops(.017, 5.5, .55)).max(soak.mul(.9)).toVar(); c.assign(mix(c, DRY.mul(1.25), b.mul(.9)))
    })
  })
  return c
})()
