// Light from around as a street gets it. The sky picture (sky/ambient.ts) is that of an open field: its lower half is ground in full sun, so in the shade of a tower faces that look
// up, sideways and down came out nearly alike, and everything there looked flat. Between houses the sky overhead stays, cool and strong, the bright band above the horizon is
// mostly hidden, and the ground below lies in the same shade: little and warm light from there. Only for what gathers light from all around (matt surfaces);
// what a smooth one mirrors stays as it is. guess: the three factors, by eye, so that the picture as a whole keeps its brightness. ?shade=0 switches it off.
import { Node, Vector3, type Scene } from 'three/webgpu'
import * as TSL from 'three/tsl'
import type { Env } from './env'
type N = any
const { float, max, mix, normalWorld, renderGroup, smoothstep, uniform, vec3 } = TSL as N, U = (x: number, y: number, z: number): N => uniform(new Vector3(x, y, z)).setGroup(renderGroup)
class Around extends (Node as any) {
  static get type() { return 'LightAround' }
  sky: N; night: N; up = U(1.15, 1.19, 1.26); side = U(0.96, 0.95, 0.94); down = U(0.58, 0.52, 0.43)
  constructor(sky: N, env: Env) { super('vec3'); this.sky = sky; this.night = env.u.night }
  setup(b: N) {
    const c = b.context, y = (c.getUV ? c.getUV(this, b) : normalWorld).y.toVar(), rough = c.getTextureLevel ? c.getTextureLevel(this) : float(1)
    const f = this.side.add(this.up.sub(this.side).mul(max(y, 0))).add(this.down.sub(this.side).mul(max(y.negate(), 0)))
    // By night the lamps light the ground, and it gives more back: half as strong.
    return this.sky.mul(mix(vec3(1), f, smoothstep(0.5, 1, rough).mul(this.night.mul(-0.5).add(1))))
  }
}
/** Whatever the sky system sets as the scene's light from around passes through this, also for those who read it from the scene. `how`: nine factors for trials. */
export function around(scene: Scene, env: Env, how: string | null) {
  let node: N = (scene as N).environmentNode ?? null; const v = (how ?? '').split(',').map(Number)
  const wrap = (sky: N) => { if (!sky || sky instanceof (Around as N)) return sky; const a = new Around(sky, env) as N; if (v.length === 9) { a.up.value.fromArray(v, 0); a.side.value.fromArray(v, 3); a.down.value.fromArray(v, 6) } return a }
  node = wrap(node); Object.defineProperty(scene, 'environmentNode', { configurable: true, enumerable: true, get: () => node, set: (n: N) => { node = wrap(n) } })
}
