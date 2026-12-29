// Bits that fly off a vehicle under the bat: crumbs of toughened glass and flakes of paint. Written once when they are born; the vertex shader throws
// them, lets them land and lie for half a minute. One draw, hidden while there is nothing to show.
import { BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, Sphere, Vector3 } from 'three/webgpu'
import { Fn, abs, attribute, cos, float, fract, max, min, renderGroup, select, sin, smoothstep, uniform, varying, vec3, vec4 } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
const N = 160, LIE = 32
export class Shards {
  private a = new Float32Array(N * 4); private b = new Float32Array(N * 4); private A: InstancedBufferAttribute; private Bb: InstancedBufferAttribute; private at = 0; private time: any = (uniform(0) as any).setGroup(renderGroup); private last = -99; private ctx: Ctx; readonly mesh: Mesh
  constructor(ctx: Ctx) {
    this.ctx = ctx; const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -.6, 0, 1, -.7, 0, .15, 1, 0]), 3)); g.boundingSphere = new Sphere(new Vector3(), 1e9); g.instanceCount = N; this.a.fill(-1e6)
    this.A = new InstancedBufferAttribute(this.a, 4); this.Bb = new InstancedBufferAttribute(this.b, 4); this.A.setUsage(DynamicDrawUsage); this.Bb.setUsage(DynamicDrawUsage); g.setAttribute('born', this.A); g.setAttribute('fly', this.Bb)
    const m = new MeshBasicNodeMaterial(), E = ctx.env.u as any, tone: any = varying(vec4(0), 'v_shard'); m.name = 'bike-shards'; m.side = DoubleSide
    // born: x y z time. fly: velocity x y z; the seconds in the air, plus 8 for a flake of paint
    m.positionNode = Fn(() => {
      const a: any = attribute('born', 'vec4'), f: any = attribute('fly', 'vec4'), paint = f.w.greaterThan(8), land = select(paint, f.w.sub(8), f.w), age = this.time.sub(a.w).toVar(), t: any = min(max(age, 0), land).toVar(), seed: any = fract(a.w.mul(57.3).add(a.x.mul(13.7)).add(f.x.mul(7.1))).toVar(), down = age.greaterThan(land), size: any = select(paint, .011, .013).mul(seed.mul(1.1).add(.5)).mul(smoothstep(LIE, LIE - 3, age)).mul(select(age.lessThan(0), 0, 1))
      const s: any = select(down, seed.mul(6.28), t.mul(seed.mul(26).add(9))).toVar(), l: any = (attribute('position', 'vec3') as any).mul(size), c = cos(s), n = sin(s), q: any = select(down, vec3(l.x.mul(c).sub(l.y.mul(n)), .006, l.x.mul(n).add(l.y.mul(c))), vec3(l.x.mul(c), l.y.mul(c).add(l.x.mul(n).mul(.6)), l.y.mul(n).add(l.x.mul(n))))
      tone.assign(vec4(seed, select(paint, 1, 0), abs(sin(s.add(this.time.mul(.0)).mul(1.7))), 1)); return a.xyz.add(f.xyz.mul(t)).add(vec3(0, t.mul(t).mul(-4.905), 0)).add(q)
    })()
    const light = E.ground.mul(.75).add(vec3(.03, .03, .032).mul(E.night)); m.colorNode = Fn(() => select(tone.y.greaterThan(.5), vec3(.13, .125, .12).mul(light), light.mul(vec3(.62, .74, .71)).mul(tone.z.mul(tone.x).mul(1.5).add(float(.35)))))() as any
    this.mesh = new Mesh(g, m); this.mesh.name = 'bike-shards'; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.layers.set(LAYER.MAIN); this.mesh.visible = false; ctx.scene.add(this.mesh)
  }
  /** n bits from a point, thrown towards (dx, dz); `paint`: flakes, not glass. */
  burst(x: number, y: number, z: number, dx: number, dz: number, n: number, paint = false) {
    for (let k = 0; k < n; k++) { const o = this.at * 4, r = () => Math.random() * 2 - 1, up = .4 + Math.random() * 1.8, vx = dx * (.5 + Math.random() * 1.6) + r() * 1.1, vz = dz * (.5 + Math.random() * 1.6) + r() * 1.1, X = x + r() * .10, Y = y + r() * .10, Z = z + r() * .10; this.at = (this.at + 1) % N
      let t = .5; for (let i = 0; i < 2; i++) { const g = this.ctx.ground.at(X + vx * t, Z + vz * t, y).y, h = Math.max(.02, Y - g); t = (up + Math.sqrt(up * up + 2 * 9.81 * h)) / 9.81 } this.a.set([X, Y, Z, this.ctx.time - Math.random() * .01], o); this.b.set([vx, up, vz, t + (paint ? 8 : 0)], o) }
    this.A.needsUpdate = this.Bb.needsUpdate = true; this.last = this.ctx.time
  }
  update() { const t = this.ctx.time; this.time.value = t; this.mesh.visible = t >= this.last && t - this.last < LIE }
}
