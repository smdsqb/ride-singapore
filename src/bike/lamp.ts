// The head lamp: a real light on the road, walls and people in front, without a shadow map. Off by day it costs one comparison a pixel,
// because the light itself is skipped inside an If. The beam is a formula: wide and flat, brightest a little below the horizon, cut off above.
import { AnalyticLightNode, SpotLight, Vector4 } from 'three/webgpu'
import { If, cameraViewMatrix, dot, float, positionView, renderGroup, smoothstep, uniform, vec3, vec4 } from 'three/tsl'
const G = (v: any): any => (uniform(v) as any).setGroup(renderGroup)
/** place and brightness; direction (level part) and slope; how far the beam reaches */
const at = G(new Vector4(0, 0, 0, 0)), aim = G(new Vector4(0, 0, -1, 0))
class HeadLampNode extends (AnalyticLightNode as any) {
  static get type() { return 'HeadLampNode' }
  setup(builder: any) {
    If(at.w.greaterThan(.001), () => {
      // all in view space: positionView is there in every lit material, positionWorld would cost some of them a 17th varying (the limit is 16)
      const V = (v: any, w: number) => (cameraViewMatrix as any).mul(vec4(v, w)).xyz, d = V(at.xyz, 1).sub(positionView as any).toVar(), r = d.length().toVar(), l = d.div(r).toVar(), f = dot(l, V(aim.xyz, 0)).negate().toVar() // cosine to the axis
      If(f.greaterThan(.55).and(r.lessThan(70)), () => {
        // angles from the axis: across and up, small-angle form
        const right = vec3(aim.z.negate(), 0, aim.x), h = dot(l, V(right, 0)).negate().div(f), v = dot(l, V(vec3(0, 1, 0), 0)).negate().sub(aim.y.mul(f)).div(f), wide = smoothstep(.75, .05, h.abs()), cut = smoothstep(.045, -.02, v), low = smoothstep(-.75, -.05, v), core = smoothstep(.22, 0, h.abs()).mul(smoothstep(-.16, -.03, v))
        const power = wide.mul(cut).mul(low.mul(.55).add(.12)).add(core.mul(cut).mul(4)).mul(at.w).mul(float(150).div(r.mul(r).add(5))).mul(smoothstep(70, 35, r))
        builder.lightsNode.setupDirectLight(builder, this, { lightDirection: l, lightColor: vec3(1, .86, .66).mul(power) })
      })
    })
  }
  update() {}
}
export class HeadLamp extends SpotLight { constructor() { super(0xffffff, 1); this.name = 'bike-headlamp'; this.castShadow = false; this.matrixAutoUpdate = false }
  /** Brightness 0..1, place, direction. */
  set(power: number, x: number, y: number, z: number, dx: number, dy: number, dz: number) { at.value.set(x, y, z, power); aim.value.set(dx, dy, dz, 0) } }
;(HeadLamp.prototype as any)._lightNode = HeadLampNode
