// Drops that fly from a nose or a lip, fall and lie on the road as small dark spots. Written once when they are born, thrown by the vertex shader, one
// draw, hidden while there is nothing to show (the same idea as src/bike/shards.ts). guess: how many and how large.
import { BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, Sphere, Vector3 } from 'three/webgpu'
import { Fn, attribute, cos, float, fract, length, max, min, mix, renderGroup, select, sin, smoothstep, uniform, varying, vec2, vec3 } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
const N = 192, /** seconds a spot stays */ LIE = 45
export class Blood {
  private a = new Float32Array(N * 4); private b = new Float32Array(N * 4); private A: InstancedBufferAttribute; private F: InstancedBufferAttribute; private at = 0; private last = -99; private time: any = (uniform(0) as any).setGroup(renderGroup); private ctx: Ctx; readonly mesh: Mesh
  constructor(ctx: Ctx) {
    this.ctx = ctx; const g = new InstancedBufferGeometry(), p: number[] = [], ix: number[] = []; for (let k = 0; k < 8; k++) { p.push(Math.sin(k * Math.PI / 4), Math.cos(k * Math.PI / 4), 0); if (k > 1) ix.push(0, k - 1, k) }
    g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); g.boundingSphere = new Sphere(new Vector3(), 1e9); g.instanceCount = N; this.a.fill(-1e6)
    this.A = new InstancedBufferAttribute(this.a, 4); this.F = new InstancedBufferAttribute(this.b, 4); this.A.setUsage(DynamicDrawUsage); this.F.setUsage(DynamicDrawUsage); g.setAttribute('born', this.A); g.setAttribute('fly', this.F)
    const m = new MeshBasicNodeMaterial(), E = ctx.env.u as any, dry: any = varying(float(0), 'v_blood'); m.name = 'people-blood'; m.side = DoubleSide; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2
    m.positionNode = Fn(() => {
      const a: any = attribute('born', 'vec4'), f: any = attribute('fly', 'vec4'), age: any = this.time.sub(a.w).toVar(), t: any = min(max(age, 0), f.w).toVar(), seed: any = fract(a.w.mul(57.3).add(a.x.mul(13.7)).add(f.x.mul(7.1))).toVar(), down = age.greaterThan(f.w), l: any = attribute('position', 'vec3')
      // in the air a drop is long in its direction; on the road a spot, longer the flatter it came in
      const flat: any = length(vec2(f.x, f.z)).toVar(), dir: any = vec2(f.x, f.z).div(flat.max(.01)), spread: any = smoothstep(0, .12, age.sub(f.w)), R: any = mix(.006, .021, seed.mul(seed)).mul(mix(.6, 1, spread)), uneven: any = sin(l.x.mul(5).add(seed.mul(30))).mul(.18).add(1), u: any = l.x.mul(R).mul(uneven), v: any = l.y.mul(R).mul(flat.mul(.35).add(1).min(2.1)).mul(uneven)
      const lying: any = vec3(dir.y.mul(u).add(dir.x.mul(v)), .007, dir.x.negate().mul(u).add(dir.y.mul(v))), s: any = seed.mul(6.28), r: any = mix(.002, .0045, seed), air: any = vec3(l.x.mul(r).mul(cos(s)), l.y.mul(r).mul(1.7), l.x.mul(r).mul(sin(s))).add(vec3(f.x, 0, f.z).mul(l.y).mul(.004)), on: any = select(age.lessThan(0), 0, 1).mul(smoothstep(LIE, LIE - 5, age))
      dry.assign(smoothstep(1, 22, age)); return a.xyz.add(f.xyz.mul(t)).add(vec3(0, t.mul(t).mul(-4.905), 0)).add(select(down, lying, air).mul(on))
    })()
    m.colorNode = mix(vec3(.20, .006, .006), vec3(.060, .007, .007), dry).mul(E.ground.mul(.2).add(vec3(.03, .03, .034).mul(E.night))) as any
    this.mesh = new Mesh(g, m); this.mesh.name = 'people-blood'; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.layers.set(LAYER.MAIN); this.mesh.visible = false; ctx.scene.add(this.mesh)
  }
  /** n drops from a point, thrown towards (dx, dz) with about `v` m/s. */
  burst(x: number, y: number, z: number, dx: number, dz: number, n: number, v = 1.6) {
    for (let k = 0; k < n; k++) {
      const o = this.at * 4, r = () => Math.random() * 2 - 1, s = v * (.25 + Math.random()), up = v * (.1 + Math.random() * .75), vx = dx * s + r() * .4 * v, vz = dz * s + r() * .4 * v; this.at = (this.at + 1) % N
      let t = .5; for (let i = 0; i < 2; i++) { const g = this.ctx.ground.at(x + vx * t, z + vz * t, y).y, h = Math.max(.02, y - g); t = (up + Math.sqrt(up * up + 2 * 9.81 * h)) / 9.81 } this.a.set([x + r() * .03, y + r() * .03, z + r() * .03, this.ctx.time - Math.random() * .01], o); this.b.set([vx, up, vz, t], o)
    }
    this.A.needsUpdate = this.F.needsUpdate = true; this.last = this.ctx.time
  }
  update() { const t = this.ctx.time; this.time.value = t; this.mesh.visible = t >= this.last && t - this.last < LIE }
}
