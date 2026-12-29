// Rings where raindrops hit standing water, for the ground, the lake and wet roofs. No textures; about 20 operations a layer.
//   import { ripples } from '../sky/wet'
//   const n = ripples(positionWorld.xz, env.u.rain)          // vec2, the slope along x and z, 0 when it is dry
//   normalWorld = normalize(vec3(n.x.negate(), 1, n.y.negate()))   then mix it in by how deep the puddle is
import { Fn, dot, exp, float, floor, fract, sin, step, time, vec2, vec3 } from 'three/tsl'
const layer = (p: any, size: number, speed: number, seed: number, rain: any): any => {
  const q = p.div(size).add(seed * 7.31), cell = floor(q), beat = time.mul(speed).add((fract as any)((sin as any)((dot as any)(cell, vec2(41.3, 289.1)).add(seed)).mul(9127.3))).toVar(), k = floor(beat)
  // Every beat a drop lands somewhere else in its cell; harder rain fills more cells.
  const h = (fract as any)((sin as any)((vec3 as any)((dot as any)(cell, vec2(127.1, 311.7)), (dot as any)(cell, vec2(269.5, 183.3)), (dot as any)(cell, vec2(419.2, 371.9))).add(k.mul(17.17)).add(seed)).mul(43758.5453)).toVar()
  const age = fract(beat).toVar(), at = fract(q).sub(h.xy.mul(0.44).add(0.28)).toVar(), d = at.length().max(1e-3).toVar(), x = d.sub(age.mul(0.27)).mul(size).toVar()
  // A ring 2 cm wide that runs outwards at about 25 cm/s and dies away before it reaches the edge of its cell.
  const ring = (sin as any)(x.mul(300)).mul((exp as any)(x.mul(x).mul(-2600))).mul(age.oneMinus().mul(age.oneMinus())); return at.div(d).mul(ring).mul((step as any)(h.z, rain.mul(0.9).add(0.05)))
}
/** Slope of a puddle's surface at a world position in metres (x, z); `rain` 0..1. */
export const ripples: any = Fn(([p, rain]: any) => layer(p, 0.34, 0.75, 1, rain).add(layer(p, 0.23, 1.05, 2, rain)).mul(0.35).mul((float as any)(rain).mul(8).min(1)))
